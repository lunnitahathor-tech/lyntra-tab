/**
 * LYNTRA OS — BYOD Identity Migration Script
 * Migrates eth_users, eth_user_companies, and eth_roles from Master to Tenant DBs.
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import path from 'path';
import { decrypt } from '../src/lib/crypto'; // Make sure script is run with ts-node/register to resolve paths if needed, or we use relative.

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

async function migrate() {
    console.log('--- BYOD IDENTITY MIGRATION START ---');

    const masterUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_LYNTRA_SUPABASE_URL;
    const masterKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!masterUrl || !masterKey) {
        throw new Error('Missing Master DB credentials');
    }

    const masterClient = createClient(masterUrl, masterKey, { auth: { persistSession: false } });

    // 1. Get all roles from Master
    const { data: roles, error: rolesError } = await masterClient.from('eth_roles').select('*');
    if (rolesError) throw rolesError;

    console.log(`Loaded ${roles?.length} roles from Master.`);

    // 2. Get active tenants
    const { data: tenants, error: tenantsError } = await masterClient
        .from('lyntra_tenants')
        .select('*')
        .eq('is_active', true);

    if (tenantsError) throw tenantsError;
    console.log(`Found ${tenants?.length} active tenants.`);

    // 3. Get global admins
    const { data: superAdmins, error: saError } = await masterClient
        .from('eth_users')
        .select('*')
        .gte('security_level', 9);
        
    if (saError) throw saError;
    console.log(`Loaded ${superAdmins?.length} super admins to be synced globally.`);

    for (const tenant of tenants || []) {
        console.log(`\nMigrating tenant: ${tenant.slug}`);
        try {
            const tenantUrl = await decrypt(tenant.supabase_url);
            const tenantKey = tenant.supabase_service_key 
                ? await decrypt(tenant.supabase_service_key) 
                : await decrypt(tenant.supabase_anon_key);

            const tenantClient = createClient(tenantUrl, tenantKey, { auth: { persistSession: false } });

            // 1. Sync Roles
            if (roles && roles.length > 0) {
                const { error: rErr } = await tenantClient.from('eth_roles').upsert(roles, { onConflict: 'id' });
                if (rErr) console.error(`Error syncing roles for ${tenant.slug}:`, rErr.message);
                else console.log(`  - Synced roles.`);
            }

            // 2. Determine which companies belong to this tenant.
            const { data: tenantCompanies, error: cErr } = await tenantClient.from('eth_companies').select('id');
            if (cErr) {
                console.error(`Error fetching companies for ${tenant.slug}:`, cErr.message);
                // We still continue to sync super admins
            }

            const companyIds = tenantCompanies?.map(c => c.id) || [];
            let userIdsToSync = new Set(superAdmins?.map(a => a.id) || []);
            let userCompaniesToSync: any[] = [];

            if (companyIds.length > 0) {
                // 3. Get user_companies from master for these companies
                const { data: userCompanies, error: ucErr } = await masterClient
                    .from('eth_user_companies')
                    .select('*')
                    .in('company_id', companyIds);

                if (ucErr) {
                    console.error(`Error fetching user_companies from master:`, ucErr.message);
                } else {
                    userCompaniesToSync = userCompanies || [];
                    userCompaniesToSync.forEach(uc => userIdsToSync.add(uc.user_id));
                }
            }

            const userIdsArray = Array.from(userIdsToSync);
            console.log(`  - Found ${userIdsArray.length} users to migrate (including SuperAdmins).`);

            if (userIdsArray.length > 0) {
                // 4. Get users from master
                const { data: users, error: uErr } = await masterClient
                    .from('eth_users')
                    .select('*')
                    .in('id', userIdsArray);

                if (uErr) {
                    console.error(`Error fetching users from master:`, uErr.message);
                } else if (users && users.length > 0) {
                    // 5. Insert users to tenant
                    const { error: iuErr } = await tenantClient.from('eth_users').upsert(users, { onConflict: 'id' });
                    if (iuErr) console.error(`Error inserting users for ${tenant.slug}:`, iuErr.message);
                    else console.log(`  - Migrated ${users.length} users.`);
                }
            }

            // 6. Insert user_companies to tenant
            if (userCompaniesToSync.length > 0) {
                const { error: iucErr } = await tenantClient.from('eth_user_companies').upsert(userCompaniesToSync, { onConflict: 'user_id,company_id' });
                if (iucErr) console.error(`Error inserting user_companies for ${tenant.slug}:`, iucErr.message);
                else console.log(`  - Migrated ${userCompaniesToSync.length} user_companies relations.`);
            }

        } catch (err: any) {
            console.error(`Failed to migrate tenant ${tenant.slug}:`, err.message);
        }
    }

    console.log('\n--- BYOD IDENTITY MIGRATION COMPLETE ---');
}

migrate().catch(console.error);
