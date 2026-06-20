import { NextRequest, NextResponse } from "next/server";
import { getTreasurySession } from "@/lib/treasury/session";
import { BankPoolService } from "@/lib/treasury/services/bank-pool.service";
import { ApiResponse } from "@/lib/treasury/contracts/api";
import { BankPoolStrategicSummary } from "@/lib/treasury/contracts/bank-pool";
import { GNumber, GDate, GMath, GArray, GJSON } from "@/lib/globals";

export async function GET(request: NextRequest) {
    try {
        const session = await getTreasurySession(request);
        if (!session?.user) {
            return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
        }

        const searchParams = request.nextUrl.searchParams;
        const companyId = searchParams.get('company_id');

        const summary = await BankPoolService.getStrategicSummary(
            companyId ? { company_id: companyId } : undefined
        );

        const response: ApiResponse<BankPoolStrategicSummary> = {
            success: true,
            data: summary
        };

        return NextResponse.json(response);
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
