import { NextRequest, NextResponse } from "next/server";
import { getTreasurySession } from "@/lib/treasury/session";
import { BankPoolService } from "@/lib/treasury/services/bank-pool.service";
import { ApiResponse } from "@/lib/treasury/contracts/api";
import { BankMaturitySummary } from "@/lib/treasury/contracts/bank-pool";

export async function GET(request: NextRequest) {
    try {
        const session = await getTreasurySession(request);
        if (!session?.user) {
            return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
        }

        const searchParams = request.nextUrl.searchParams;
        const companyId = searchParams.get('company_id');
        const bankName = searchParams.get('bank_name');

        const filters: any = {};
        if (companyId) filters.company_id = companyId;
        if (bankName) filters.bank_name = bankName;

        const summary = await BankPoolService.getMaturitySummary(filters);

        const response: ApiResponse<BankMaturitySummary> = {
            success: true,
            data: summary
        };

        return NextResponse.json(response);
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
