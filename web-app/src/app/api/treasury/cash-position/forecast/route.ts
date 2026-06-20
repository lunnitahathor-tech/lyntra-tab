import { NextRequest, NextResponse } from "next/server";
import { requireAuth, rbacUnauthorized } from "@/lib/rbac";
import { CashPositionService } from "@/lib/treasury/services/cash-position.service";
import { ForecastScenario } from "@/lib/treasury/contracts/banking";

export const runtime = "nodejs";

/**
 * GET /api/treasury/cash-position/forecast
 * Provides a 30-day projection of daily balances.
 */
export async function GET(req: NextRequest) {
    const user = await requireAuth(req);
    if (!user) return rbacUnauthorized();

    const { searchParams } = new URL(req.url);
    const company_id = searchParams.get("company_id");
    const currency = searchParams.get("currency") || "EUR";
    const scenario = (searchParams.get("scenario") || "BASE") as ForecastScenario;

    if (!company_id) {
        return NextResponse.json({ error: "company_id is required" }, { status: 400 });
    }

    try {
        const result = await CashPositionService.getForecast({ 
            company_id,
            currency,
            scenario
        });

        return NextResponse.json({
            ...result,
            as_of: new Date().toISOString()
        });
    } catch (error: any) {
        console.error("[GET /api/treasury/cash-position/forecast]", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
