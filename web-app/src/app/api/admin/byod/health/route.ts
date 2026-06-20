import { NextRequest, NextResponse } from 'next/server';
import { getTenantClientFromRequest } from '@/lib/server-tenant-client';

export const dynamic = 'force-dynamic';

/**
 * GET /api/admin/byod/health
 * Checks the connectivity and schema integrity of the current tenant's database.
 */
export async function GET(request: NextRequest) {
    try {
        const { supabase, tenantId, slug } = await getTenantClientFromRequest(request);

        const modules = {
            governance: 'missing',
            ai: 'missing',
            treasury: 'missing',
            matching: 'missing',
            budgets: 'missing'
        };

        const missingTables: string[] = [];
        const warnings: string[] = [];

        // Check tables for each module
        const checks = [
            { module: 'governance', table: 'brain_policy_registry' },
            { module: 'governance', table: 'brain_policy_versions' },
            { module: 'ai', table: 'eth_ai_logs' },
            { module: 'ai', table: 'eth_ai_extractions' },
            { module: 'treasury', table: 'eth_bank_accounts' },
            { module: 'treasury', table: 'eth_bank_transactions' },
            { module: 'matching', table: 'eth_matching_runs' },
            { module: 'budgets', table: 'eth_budget_plans' }
        ];

        await Promise.all(checks.map(async (check) => {
            const { error } = await supabase.from(check.table).select('count', { count: 'exact', head: true }).limit(1);
            
            if (error) {
                if (error.code === '42P01') { // Table does not exist
                    missingTables.push(check.table);
                } else {
                    warnings.push(`Error checking ${check.table}: ${error.message}`);
                }
            } else {
                (modules as any)[check.module] = 'healthy';
            }
        }));

        // Final status
        const ok = missingTables.length === 0;

        return NextResponse.json({
            ok,
            tenant: { id: tenantId, slug },
            modules,
            missingTables,
            warnings
        });

    } catch (err: any) {
        return NextResponse.json({
            ok: false,
            error: err.message
        }, { status: 500 });
    }
}
