import { NextRequest, NextResponse } from "next/server";
import { getTreasurySession } from "@/lib/treasury/session";
import { TreasuryApprovalService } from "@/lib/treasury/services/treasury-approval.service";
import { ApiResponse } from "@/lib/treasury/contracts/api";
import { TreasuryApprovalRequest } from "@/lib/treasury/contracts/governance";
import { approvalCreateSchema } from "@/lib/treasury/schemas/governance";

export async function POST(request: NextRequest) {
    try {
        const session = await getTreasurySession(request);
        if (!session?.user) {
            return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
        }

        const rawBody = await request.json();
        const result = approvalCreateSchema.safeParse(rawBody);

        if (!result.success) {
            return NextResponse.json({ success: false, error: "Invalid payload: " + result.error.message }, { status: 400 });
        }

        const approvalRequest = await TreasuryApprovalService.requestApproval(result.data, session);

        const response: ApiResponse<TreasuryApprovalRequest> = {
            success: true,
            data: approvalRequest
        };

        return NextResponse.json(response);
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
