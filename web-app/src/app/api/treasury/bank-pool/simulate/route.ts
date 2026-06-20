import { NextRequest, NextResponse } from "next/server";
import { getTreasurySession } from "@/lib/treasury/session";
import { BankPoolService } from "@/lib/treasury/services/bank-pool.service";
import { ApiResponse } from "@/lib/treasury/contracts/api";
import { BankPoolScenarioResult } from "@/lib/treasury/contracts/bank-pool";
import { GJSON } from "@/lib/globals";

export async function POST(request: NextRequest) {
    try {
        const session = await getTreasurySession(request);
        if (!session?.user) {
            return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { scenario, company_id } = body;

        if (!scenario) {
            return NextResponse.json({ success: false, error: "Missing scenario input" }, { status: 400 });
        }

        const result = await BankPoolService.simulateScenario(
            scenario,
            company_id ? { company_id } : undefined
        );

        const response: ApiResponse<BankPoolScenarioResult> = {
            success: true,
            data: result
        };

        return NextResponse.json(response);
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
