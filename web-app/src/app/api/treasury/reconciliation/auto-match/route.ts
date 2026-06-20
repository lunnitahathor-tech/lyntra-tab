import { NextRequest, NextResponse } from "next/server";
import { requireAuth, rbacUnauthorized } from "@/lib/rbac";
import { matchingService } from "@/lib/treasury/services/matching.service";
import { getTenantClientFromRequest } from "@/lib/server-tenant-client";
import { tenantRequiredResponse } from "@/lib/api-response";

export const runtime = "nodejs";

/**
 * POST /api/treasury/reconciliation/auto-match
 * Triggers bulk matching for high-confidence candidates in a company.
 */
export async function POST(req: NextRequest) {
    const user = await requireAuth(req);
    if (!user) return rbacUnauthorized();

    try {
        const { tenantId, supabase: supabaseTenant } = await getTenantClientFromRequest(req);
        if (!tenantId || !supabaseTenant) return tenantRequiredResponse();

        const body = await req.json();
        const { company_id } = body;

        if (!company_id) {
            return NextResponse.json({ error: "company_id is required" }, { status: 400 });
        }

        const result = await matchingService.executeAutoMatch(supabaseTenant, company_id, user.id);

        if (result.error) {
            return NextResponse.json({ error: result.error.message }, { status: 500 });
        }

        return NextResponse.json({
            success: true,
            matched_count: result.data.count,
            as_of: new Date().toISOString()
        });
    } catch (error: any) {
        console.error("[POST /api/treasury/reconciliation/auto-match]", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
