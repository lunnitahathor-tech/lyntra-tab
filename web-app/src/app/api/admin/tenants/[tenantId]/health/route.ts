import { NextRequest, NextResponse } from 'next/server';
import { TenantAdminService } from '@/lib/byod/tenant-admin-service';
import { okResponse, serverErrorResponse } from '@/lib/api-response';
import { lyntraSupabase } from '@/lib/supabase';
import { cryptoService } from '@/lib/crypto';
import { getTenantClient } from '@/lib/supabase-tenant';

export const dynamic = 'force-dynamic';

/**
 * GET /api/admin/tenants/[tenantId]/health
 * Deep health check for a specific tenant.
 */
export async function GET(request: NextRequest, context: { params: Promise<{ tenantId: string }> }) {
    const params = await context.params;
    try {
        const { data: tenant, error: fetchErr } = await lyntraSupabase
            .from('lyntra_tenants')
            .select('*')
            .eq('id', params.tenantId)
            .single();

        if (fetchErr || !tenant) throw new Error('Tenant not found');

        const modules: any = {};
        const missingTables: string[] = [];
        const warnings: string[] = [];

        // 1. Connection Check
        const anonKey = await cryptoService.decrypt(tenant.supabase_anon_key);
        const client = await getTenantClient({
            tenantId: tenant.id,
            slug: tenant.slug,
            supabaseUrl: tenant.supabase_url,
            supabaseAnonKey: anonKey
        });

        // 2. Module/Table Checks
        const checks = [
            { module: 'governance', table: 'brain_policy_registry' },
            { module: 'ai', table: 'eth_ai_logs' },
            { module: 'treasury', table: 'eth_bank_accounts' },
            { module: 'matching', table: 'eth_matching_runs' },
            { module: 'budgets', table: 'eth_budget_plans' }
        ];

        for (const check of checks) {
            const { error } = await client.from(check.table).select('count', { count: 'exact', head: true }).limit(1);
            if (error) {
                if (error.code === '42P01') missingTables.push(check.table);
                else warnings.push(`${check.table}: ${error.message}`);
                modules[check.module] = 'degraded';
            } else {
                modules[check.module] = 'healthy';
            }
        }

        const status = missingTables.length === 0 ? 'healthy' : 'degraded';

        // 3. Persist Health Check
        await lyntraSupabase.from('lyntra_tenant_health_checks').insert({
            tenant_id: params.tenantId,
            status,
            modules,
            missing_tables: missingTables,
            warnings,
            checked_at: new Date().toISOString()
        });

        await TenantAdminService.writeTenantAdminAudit({
            tenant_id: params.tenantId,
            action: 'healthcheck_run',
            status: 'success',
            metadata: { status, modules }
        });

        return okResponse({
            ok: true,
            status,
            modules,
            missingTables,
            warnings
        });

    } catch (err: any) {
        return serverErrorResponse(err.message);
    }
}
