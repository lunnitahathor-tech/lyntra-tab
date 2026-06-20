import { NextRequest, NextResponse } from 'next/server';
import { TenantAdminService } from '@/lib/byod/tenant-admin-service';
import { okResponse, serverErrorResponse, badRequestResponse } from '@/lib/api-response';

export const dynamic = 'force-dynamic';

/**
 * POST /api/admin/tenants/[tenantId]/rotate-keys
 * Rotates Supabase credentials for a tenant securely.
 */
export async function POST(request: NextRequest, context: { params: Promise<{ tenantId: string }> }) {
    const params = await context.params;
    try {
        const body = await request.json();
        const { supabaseAnonKey, supabaseServiceKey } = body;

        if (!supabaseAnonKey) {
            return badRequestResponse('supabaseAnonKey is required');
        }

        // The service performs verification, encryption and audit
        const res = await TenantAdminService.rotateTenantCredentials(params.tenantId, {
            anonKey: supabaseAnonKey,
            serviceKey: supabaseServiceKey
        });

        return okResponse(res);
    } catch (err: any) {
        return serverErrorResponse(err.message);
    }
}
