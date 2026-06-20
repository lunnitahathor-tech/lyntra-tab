import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, rbacUnauthorized } from '@/lib/rbac';
import { matchingService } from '@/lib/treasury/services/matching.service';
import { getTenantClientFromRequest } from '@/lib/server-tenant-client';
import { tenantRequiredResponse } from '@/lib/api-response';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
    const user = await requireAuth(request);
    if (!user) return rbacUnauthorized();

    const { tenantId, supabase: supabaseTenant } = await getTenantClientFromRequest(request);
    if (!tenantId || !supabaseTenant) return tenantRequiredResponse();

    const searchParams = request.nextUrl.searchParams;
    const companyId = searchParams.get('company_id');

    if (!companyId) {
        return NextResponse.json({ error: 'Company ID required' }, { status: 400 });
    }

    try {
        const result = await matchingService.getSuggestions(supabaseTenant, [companyId]);
        
        if (result.error) {
            return NextResponse.json({ error: result.error.message }, { status: 500 });
        }

        return NextResponse.json({ success: true, data: result.data });
    } catch (error: any) {
        console.error("[API][Reconciliation] GET suggestions failed:", error.message);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
