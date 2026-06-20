import { NextRequest, NextResponse } from 'next/server';
import { TenantAdminService } from '@/lib/byod/tenant-admin-service';
import { okResponse, serverErrorResponse, forbiddenResponse } from '@/lib/api-response';

export const dynamic = 'force-dynamic';

/**
 * GET /api/admin/tenants
 * Returns a list of all tenants for SuperAdmin auditing.
 */
export async function GET(request: NextRequest) {
    // TODO: Verify SuperAdmin role here (e.g. from session/JWT)
    
    try {
        const tenants = await TenantAdminService.listTenants();
        return okResponse(tenants);
    } catch (err: any) {
        return serverErrorResponse(err.message);
    }
}
