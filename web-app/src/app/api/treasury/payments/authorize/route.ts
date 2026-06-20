import { NextRequest, NextResponse } from "next/server";
import { requireAuth, rbacUnauthorized } from "@/lib/rbac";
import { PaymentService } from "@/lib/treasury/services/payment.service";

export const runtime = "nodejs";

/**
 * POST /api/treasury/payments/authorize
 * Authorize or reject a payment batch.
 */
export async function POST(req: NextRequest) {
    const user = await requireAuth(req);
    if (!user) return rbacUnauthorized();

    try {
        const body = await req.json();
        const { batch_id, action, comment } = body;

        if (!batch_id || !action) {
            return NextResponse.json({ error: "batch_id and action are required" }, { status: 400 });
        }

        await PaymentService.authorizeBatch({
            batch_id,
            user_id: user.id,
            action,
            comment
        });

        return NextResponse.json({ success: true, action });
    } catch (error: any) {
        console.error("[POST /api/treasury/payments/authorize]", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
