/**
 * LYNTRA OS — BYOD Legacy Data Purge Script
 * Cleans up legacy business data from the Master DB to finalize BYOD isolation.
 * DANGER: This is a destructive operation. Use --confirm to execute.
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

async function purge() {
    console.log('--- BYOD LEGACY DATA PURGE START ---');

    const args = process.argv.slice(2);
    const isDryRun = !args.includes('--confirm');

    if (isDryRun) {
        console.warn('⚠️  DRY RUN MODE ACTIVE ⚠️');
        console.warn('Run with --confirm to actually delete data from the Master Database.');
    } else {
        console.warn('🚨 DANGER: PURGING LEGACY BUSINESS DATA FROM MASTER DB 🚨');
    }

    const masterUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_LYNTRA_SUPABASE_URL;
    const masterKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!masterUrl || !masterKey) {
        throw new Error('Missing Master DB credentials');
    }

    const masterClient = createClient(masterUrl, masterKey, { auth: { persistSession: false } });

    // Ordered list of tables to purge, handling potential foreign key constraints (children first)
    // Format: { table: string, pk: string }
    const tablesToPurge = [
        // Budgets
        { table: 'eth_budget_allocations', pk: 'id' },
        { table: 'eth_budget_lines', pk: 'id' },
        { table: 'eth_budget_periods', pk: 'id' },
        { table: 'eth_budget_scenarios', pk: 'id' },
        
        // AI
        { table: 'eth_ai_logs', pk: 'id' },
        { table: 'eth_ai_suggestions', pk: 'id' },
        { table: 'brain_messages', pk: 'id' },
        { table: 'brain_threads', pk: 'id' },
        
        // Treasury & AP/AR
        { table: 'eth_invoices', pk: 'id' },
        { table: 'eth_treasury_movements', pk: 'id' },
        { table: 'eth_reconciliations', pk: 'id' },
        { table: 'eth_bank_transactions', pk: 'id' },
        { table: 'eth_bank_accounts', pk: 'id' },
        { table: 'eth_bank_products', pk: 'id' },
        
        // Identity
        { table: 'eth_user_companies', pk: 'id' }, // Assuming it has 'id', else we can try user_id
        { table: 'eth_roles', pk: 'id' },
        { table: 'eth_users', pk: 'id' }
    ];

    let totalErrors = 0;

    for (const { table, pk } of tablesToPurge) {
        try {
            // Count rows first
            const { count, error: countError } = await masterClient
                .from(table)
                .select('*', { count: 'exact', head: true });

            if (countError) {
                console.warn(`[SKIP] Table ${table} might not exist or lacks permissions. (${countError.message})`);
                continue;
            }

            if (count === 0 || count === null) {
                console.log(`[OK] ${table} is already empty.`);
                continue;
            }

            if (isDryRun) {
                console.log(`[DRY RUN] Would delete ${count} rows from ${table}.`);
            } else {
                // Delete all rows in the table using the specified primary key column
                // By providing a filter that matches everything, we bypass Supabase's restriction on empty filters
                const { error: deleteError } = await masterClient
                    .from(table)
                    .delete()
                    .not(pk, 'is', null);

                if (deleteError) {
                    // If pk was wrong, try fallback
                    if (deleteError.message.includes(pk)) {
                        console.warn(`[WARN] Column ${pk} not found in ${table}, trying created_at...`);
                        const { error: fallbackError } = await masterClient
                            .from(table)
                            .delete()
                            .not('created_at', 'is', null);
                        
                        if (fallbackError) throw fallbackError;
                    } else {
                        throw deleteError;
                    }
                }

                console.log(`[PURGED] Deleted ${count} rows from ${table}.`);
            }

        } catch (error: any) {
            console.error(`[ERROR] Failed to purge ${table}: ${error.message}`);
            totalErrors++;
        }
    }

    console.log('--- BYOD LEGACY DATA PURGE COMPLETE ---');
    if (totalErrors > 0) {
        console.warn(`Completed with ${totalErrors} errors. You might need to adjust table order due to constraints.`);
    }
}

purge().catch(console.error);
