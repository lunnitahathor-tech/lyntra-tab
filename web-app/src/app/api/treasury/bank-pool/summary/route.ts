import { NextRequest, NextResponse } from "next/server";
import { getTreasurySession } from "@/lib/treasury/session";
import { BankPoolService } from "@/lib/treasury/services/bank-pool.service";
import { LiquidityEngineService } from "@/lib/treasury/services/liquidity-engine.service";
import { ApiResponse } from "@/lib/treasury/contracts/api";
import { BankPoolSummary } from "@/lib/treasury/contracts/bank-pool";
import { LiquidityHorizon, LiquidityScenario } from "@/lib/treasury/enums";

export async function GET(request: NextRequest) {
    try {
        const session = await getTreasurySession(request);
        if (!session?.user) {
            return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
        }

        const searchParams = request.nextUrl.searchParams;
        const companyId = searchParams.get('company_id');

        // Retrieve summary
        const summary = await BankPoolService.getPoolSummary(
            companyId ? { company_id: companyId } : undefined
        );

        // If no specific company, we would calculate for the whole group in a real scenario
        // For now we get liquidity if company_id is provided
        if (companyId) {
            const liq = await LiquidityEngineService.calculateCompanyPosition(companyId, {
                horizon: LiquidityHorizon.DAYS_30,
                scenario: LiquidityScenario.BASE
            });
            summary.mobilizable_liquidity_total = liq.mobilizable_liquidity;
        }

        const response: ApiResponse<BankPoolSummary> = {
            success: true,
            data: summary
        };

        return NextResponse.json(response);
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
