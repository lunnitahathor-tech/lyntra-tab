import { NextRequest, NextResponse } from "next/server";
import { getTreasurySession } from "@/lib/treasury/session";
import { TreasuryApprovalService } from "@/lib/treasury/services/treasury-approval.service";
import { ApiResponse } from "@/lib/treasury/contracts/api";
import { TreasuryApprovalRequest } from "@/lib/treasury/contracts/governance";

export async function GET(request: NextRequest) {
    try {
        const session = await getTreasurySession(request);
        if (!session?.user) {
            return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
        }

        const searchParams = request.nextUrl.searchParams;
        const companyId = searchParams.get('company_id');

        if (!companyId) {
            return NextResponse.json({ success: false, error: "Missing company_id" }, { status: 400 });
        }

        const requests = await TreasuryApprovalService.getPendingRequests(companyId);

        const response: ApiResponse<TreasuryApprovalRequest[]> = {
            success: true,
            data: requests
        };

        return NextResponse.json(response);
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
