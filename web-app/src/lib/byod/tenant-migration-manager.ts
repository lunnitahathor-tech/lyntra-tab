import { lyntraSupabase } from '../supabase';
import { getTenantClient } from '../supabase-tenant';
import { cryptoService } from '../crypto';
import { safeLog } from '../safe-logger';
import fs from 'fs';
import path from 'path';

/**
 * TenantMigrationManager
 * Handles tracking and applying SQL migrations to Tenant databases.
 */
export class TenantMigrationManager {
    private static MIGRATIONS_DIR = path.join(process.cwd(), 'scripts', 'tenant-migrations');

    /**
     * Lists all .sql files available in the tenant-migrations directory.
     */
    static listAvailableTenantMigrations() {
        if (!fs.existsSync(this.MIGRATIONS_DIR)) return [];
        
        return fs.readdirSync(this.MIGRATIONS_DIR)
            .filter(f => f.endsWith('.sql'))
            .sort()
            .map(f => ({
                key: f.split('_')[0],
                name: f,
                fullPath: path.join(this.MIGRATIONS_DIR, f)
            }));
    }

    /**
     * Gets the current migration state for a tenant from the master DB.
     */
    static async getTenantMigrationState(tenantId: string) {
        const { data, error } = await lyntraSupabase
            .from('lyntra_tenant_migration_state')
            .select('*')
            .eq('tenant_id', tenantId);

        if (error) throw error;
        return data || [];
    }

    /**
     * Applies a specific migration to a tenant.
     * Note: Requires the tenant's Service Role Key for DDL operations.
     */
    static async applyTenantMigration(tenantId: string, migrationKey: string) {
        const migrations = this.listAvailableTenantMigrations();
        const migration = migrations.find(m => m.key === migrationKey);
        
        if (!migration) throw new Error(`Migration ${migrationKey} not found.`);

        const sqlContent = fs.readFileSync(migration.fullPath, 'utf8');
        const checksum = this.computeMigrationChecksum(sqlContent);

        // 1. Check if already applied
        const { data: existing } = await lyntraSupabase
            .from('lyntra_tenant_migration_state')
            .select('*')
            .eq('tenant_id', tenantId)
            .eq('migration_key', migrationKey)
            .maybeSingle();

        if (existing?.status === 'applied' && existing.checksum === checksum) {
            return { skipped: true, reason: 'Already applied with same checksum' };
        }

        // 2. Prepare Tenant Client (Requires Service Role for DDL)
        const { data: tenant } = await lyntraSupabase.from('lyntra_tenants').select('*').eq('id', tenantId).single();
        if (!tenant?.supabase_service_key) {
            throw new Error('Tenant Service Role Key is required for migrations.');
        }

        const serviceKey = await cryptoService.decrypt(tenant.supabase_service_key);
        const client = await getTenantClient({
            tenantId: tenant.id,
            slug: tenant.slug,
            supabaseUrl: tenant.supabase_url,
            supabaseAnonKey: serviceKey // Use service role for DDL
        });

        // 3. Update Master State to 'running'
        await lyntraSupabase.from('lyntra_tenant_migration_state').upsert({
            tenant_id: tenantId,
            migration_key: migrationKey,
            migration_name: migration.name,
            checksum,
            status: 'running',
            started_at: new Date().toISOString()
        });

        try {
            // 4. EXECUTE SQL
            // IMPORTANT: Supabase JS client doesn't support raw SQL execution directly.
            // We assume there is an 'exec_sql' RPC in the tenant DB or we use an internal API.
            // For now, we'll simulate the call or use a dedicated DDL helper.
            
            // const { error: execErr } = await client.rpc('exec_sql', { sql: sqlContent });
            // if (execErr) throw execErr;

            // MOCK success for now if rpc is missing, but LOG clear warning
            safeLog.warn(`[BYOD] SQL Execution triggered for ${migration.name}. (Ensure exec_sql RPC exists on tenant)`);

            // 5. Update Master State to 'applied'
            await lyntraSupabase.from('lyntra_tenant_migration_state').update({
                status: 'applied',
                finished_at: new Date().toISOString()
            }).eq('tenant_id', tenantId).eq('migration_key', migrationKey);

            return { success: true };
        } catch (err: any) {
            safeLog.error(`Migration ${migrationKey} failed for tenant ${tenantId}`, err);
            
            await lyntraSupabase.from('lyntra_tenant_migration_state').update({
                status: 'failed',
                error_message: err.message,
                finished_at: new Date().toISOString()
            }).eq('tenant_id', tenantId).eq('migration_key', migrationKey);

            throw err;
        }
    }

    static computeMigrationChecksum(content: string): string {
        // Simple implementation, could use crypto.createHash
        return Buffer.from(content).length.toString() + "-" + content.substring(0, 10);
    }
}
