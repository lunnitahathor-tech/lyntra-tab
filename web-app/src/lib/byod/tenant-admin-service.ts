import { lyntraSupabase } from '../supabase';
import { getTenantClient } from '../supabase-tenant';
import { safeLog } from '../safe-logger';
import { cryptoService } from '../crypto';

/**
 * TenantAdminService
 * Centralizes administrative operations for all tenants.
 * ONLY for use by Lyntra SuperAdmins.
 */
export class TenantAdminService {

    static async listTenants() {
        const { data, error } = await lyntraSupabase
            .from('lyntra_tenants')
            .select('id, slug, company_name, plan, is_active, created_at, updated_at')
            .order('company_name');

        if (error) {
            safeLog.error('Failed to list tenants', error);
            throw error;
        }
        return data;
    }

    static async getTenantById(tenantId: string) {
        const { data, error } = await lyntraSupabase
            .from('lyntra_tenants')
            .select('*')
            .eq('id', tenantId)
            .single();

        if (error) {
            safeLog.error(`Failed to get tenant ${tenantId}`, error);
            throw error;
        }

        // Remove secrets before returning
        const { supabase_anon_key, supabase_service_key, ...safeData } = data;
        return safeData;
    }

    static async verifyTenantConnection(tenantId: string) {
        const { data: tenant, error: fetchErr } = await lyntraSupabase
            .from('lyntra_tenants')
            .select('*')
            .eq('id', tenantId)
            .single();

        if (fetchErr || !tenant) throw new Error('Tenant not found');

        try {
            const client = await getTenantClient({
                tenantId: tenant.id,
                slug: tenant.slug,
                supabaseUrl: tenant.supabase_url,
                supabaseAnonKey: await cryptoService.decrypt(tenant.supabase_anon_key)
            });

            // Simple ping to check connection
            const { error: pingErr } = await client.from('eth_users').select('count', { count: 'exact', head: true }).limit(1);
            
            if (pingErr) throw pingErr;

            await this.writeTenantAdminAudit({
                tenant_id: tenantId,
                action: 'connection_verified',
                status: 'success'
            });

            return { ok: true };
        } catch (err: any) {
            safeLog.error(`Connection verification failed for tenant ${tenantId}`, err);
            await this.writeTenantAdminAudit({
                tenant_id: tenantId,
                action: 'connection_verified',
                status: 'failed',
                error_message: err.message
            });
            return { ok: false, error: err.message };
        }
    }

    static async rotateTenantCredentials(tenantId: string, payload: { anonKey: string, serviceKey?: string }) {
        const encryptedAnon = await cryptoService.encrypt(payload.anonKey);
        const encryptedService = payload.serviceKey ? await cryptoService.encrypt(payload.serviceKey) : null;

        const updateData: any = {
            supabase_anon_key: encryptedAnon,
            updated_at: new Date().toISOString()
        };

        if (encryptedService) {
            updateData.supabase_service_key = encryptedService;
        }

        const { error } = await lyntraSupabase
            .from('lyntra_tenants')
            .update(updateData)
            .eq('id', tenantId);

        if (error) throw error;

        await this.writeTenantAdminAudit({
            tenant_id: tenantId,
            action: 'credentials_rotated',
            status: 'success'
        });

        return { ok: true };
    }

    static async writeTenantAdminAudit(params: {
        tenant_id?: string;
        actor_user_id?: string;
        action: string;
        status: 'success' | 'failed';
        metadata?: any;
        error_message?: string;
    }) {
        const { error } = await lyntraSupabase
            .from('lyntra_tenant_admin_audit')
            .insert({
                tenant_id: params.tenant_id,
                actor_user_id: params.actor_user_id,
                action: params.action,
                status: params.status,
                metadata: params.metadata || {},
                error_message: params.error_message
            });

        if (error) {
            console.error('[TenantAdminService] Failed to write audit log:', error);
        }
    }
}
