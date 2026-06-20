import { NextRequest, NextResponse } from 'next/server';
import { TenantAdminService } from '@/lib/byod/tenant-admin-service';
import { okResponse, serverErrorResponse, badRequestResponse } from '@/lib/api-response';
import { lyntraSupabase } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

/**
 * GET /api/admin/tenants/[tenantId]
 */
export async function GET(request: NextRequest, context: { params: Promise<{ tenantId: string }> }) {
    const params = await context.params;
    try {
        const tenant = await TenantAdminService.getTenantById(params.tenantId);
        return okResponse(tenant);
    } catch (err: any) {
        return serverErrorResponse(err.message);
    }
}

/**
 * PATCH /api/admin/tenants/[tenantId]
 */
export async function PATCH(request: NextRequest, context: { params: Promise<{ tenantId: string }> }) {
    const params = await context.params;
    try {
        const body = await request.json();
        const { company_name, plan, is_active } = body;

        const updateData: any = {};
        if (company_name !== undefined) updateData.company_name = company_name;
        if (plan !== undefined) updateData.plan = plan;
        if (is_active !== undefined) updateData.is_active = is_active;
        updateData.updated_at = new Date().toISOString();

        const { data, error } = await lyntraSupabase
            .from('lyntra_tenants')
            .update(updateData)
            .eq('id', params.tenantId)
            .select()
            .single();

        if (error) throw error;

        await TenantAdminService.writeTenantAdminAudit({
            tenant_id: params.tenantId,
            action: 'tenant_config_updated',
            status: 'success',
            metadata: updateData
        });

        return okResponse(data);
    } catch (err: any) {
        return serverErrorResponse(err.message);
    }
}
