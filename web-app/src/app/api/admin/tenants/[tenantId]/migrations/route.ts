import { NextRequest, NextResponse } from 'next/server';
import { TenantMigrationManager } from '@/lib/byod/tenant-migration-manager';
import { TenantAdminService } from '@/lib/byod/tenant-admin-service';
import { okResponse, serverErrorResponse, badRequestResponse } from '@/lib/api-response';

export const dynamic = 'force-dynamic';

/**
 * GET /api/admin/tenants/[tenantId]/migrations
 * Lists available, applied and pending migrations.
 */
export async function GET(request: NextRequest, context: { params: Promise<{ tenantId: string }> }) {
    const params = await context.params;
    try {
        const available = TenantMigrationManager.listAvailableTenantMigrations();
        const applied = await TenantMigrationManager.getTenantMigrationState(params.tenantId);

        const appliedKeys = applied.filter(a => a.status === 'applied').map(a => a.migration_key);
        const pending = available.filter(a => !appliedKeys.includes(a.key));

        return okResponse({
            available,
            applied,
            pending
        });
    } catch (err: any) {
        return serverErrorResponse(err.message);
    }
}

/**
 * POST /api/admin/tenants/[tenantId]/migrations
 * Executes a specific migration or all pending ones.
 */
export async function POST(request: NextRequest, context: { params: Promise<{ tenantId: string }> }) {
    const params = await context.params;
    try {
        const body = await request.json();
        const { migrationKey, applyAll } = body;

        if (applyAll) {
            const available = TenantMigrationManager.listAvailableTenantMigrations();
            const applied = await TenantMigrationManager.getTenantMigrationState(params.tenantId);
            const appliedKeys = applied.filter(a => a.status === 'applied').map(a => a.migration_key);
            const pending = available.filter(a => !appliedKeys.includes(a.key));

            const results = [];
            for (const m of pending) {
                const res = await TenantMigrationManager.applyTenantMigration(params.tenantId, m.key);
                results.push({ key: m.key, ...res });
            }

            await TenantAdminService.writeTenantAdminAudit({
                tenant_id: params.tenantId,
                action: 'migration_applied',
                status: 'success',
                metadata: { count: pending.length, results }
            });

            return okResponse({ results });
        } 
        
        if (migrationKey) {
            const res = await TenantMigrationManager.applyTenantMigration(params.tenantId, migrationKey);
            
            await TenantAdminService.writeTenantAdminAudit({
                tenant_id: params.tenantId,
                action: 'migration_applied',
                status: 'success',
                metadata: { migrationKey, ...res }
            });

            return okResponse(res);
        }

        return badRequestResponse('Provide migrationKey or applyAll: true');
    } catch (err: any) {
        return serverErrorResponse(err.message);
    }
}
