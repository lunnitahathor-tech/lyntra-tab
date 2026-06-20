import { NextRequest, NextResponse } from "next/server";
import { requireAuth, rbacUnauthorized } from "@/lib/rbac";
import { PaymentService } from "@/lib/treasury/services/payment.service";

export const runtime = "nodejs";

/**
 * GET /api/treasury/payments/batches
 * List payment batches for a company.
 * 
 * POST /api/treasury/payments/batches
 * Create a new payment batch.
 */
export async function GET(req: NextRequest) {
    const user = await requireAuth(req);
    if (!user) return rbacUnauthorized();

    const { searchParams } = new URL(req.url);
    const company_id = searchParams.get("company_id");

    if (!company_id) {
        return NextResponse.json({ error: "company_id is required" }, { status: 400 });
    }

    // In a real implementation, we'd fetch from DB here. 
    // For the foundation phase, we ensure the service handles the logic.
    return NextResponse.json({ message: "Endpoint foundation ready", company_id });
}

export async function POST(req: NextRequest) {
    const user = await requireAuth(req);
    if (!user) return rbacUnauthorized();

    try {
        const body = await req.json();
        const { company_id, name, description, instructions } = body;

        if (!company_id || !instructions) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        const batch = await PaymentService.createBatch({
            company_id,
            name,
            description,
            instructions,
            created_by: user.id
        });

        return NextResponse.json(batch);
    } catch (error: any) {
        console.error("[POST /api/treasury/payments/batches]", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
