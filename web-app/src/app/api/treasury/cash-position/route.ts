import { NextRequest, NextResponse } from "next/server";
import { requireAuth, rbacUnauthorized } from "@/lib/rbac";
import { CashPositionService } from "@/lib/treasury/services/cash-position.service";

export const runtime = "nodejs";

/**
 * GET /api/treasury/cash-position
 * Retrieves real-time balance aggregations and summaries.
 */
export async function GET(req: NextRequest) {
    const user = await requireAuth(req);
    if (!user) return rbacUnauthorized();

    const { searchParams } = new URL(req.url);
    const company_id = searchParams.get("company_id") || req.cookies.get("company_id")?.value;
    const currency = searchParams.get("currency");

    try {
        // 1. Resolve Position Data
        const positions = await CashPositionService.getPosition({ 
            company_id: company_id || undefined,
            currency: currency || undefined
        });

        // 2. Resolve Summary
        const summary = await CashPositionService.getSummary({
            company_id: company_id || undefined,
            currency: currency || undefined
        });

        return NextResponse.json({
            positions,
            summary,
            as_of: new Date().toISOString()
        });
    } catch (error: any) {
        console.error("[GET /api/treasury/cash-position]", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
