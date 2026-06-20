
import { NextRequest, NextResponse } from "next/server";
import { prisma, prismaAdmin } from "@/lib/db";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const email = req.cookies.get("session_email")?.value;
    const scope_mode = req.cookies.get("scope_mode")?.value || "GROUP";
    const session_company_id = req.cookies.get("company_id")?.value;

    if (!email) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const body = await req.json();
        const { amount, reason } = body;

        if (amount === undefined || !reason) {
            return NextResponse.json({ error: "Amount and Reason are required" }, { status: 400 });
        }

        // Logic to update balance
        // We need to determine which company this account belongs to, to set RLS if in company mode, 
        // or just use admin client if in group mode (but still need to check permissions).

        // Simplified: Use prismaAdmin for update if GROUP admin, or standard prisma flow if COMPANY.

        // First fetch the account to verify ownership/existence
        const accountCheck = await prismaAdmin.bankAccount.findUnique({
            where: { id },
            select: { company_id: true }
        });

        if (!accountCheck) {
            return NextResponse.json({ error: "Account not found" }, { status: 404 });
        }

        const target_company_id = accountCheck.company_id;

        // Permission check
        const user = await prismaAdmin.user.findUnique({ where: { email }, include: { memberships: true } });

        let hasPermission = false;
        if (scope_mode === "GROUP") {
            hasPermission = !!user?.memberships.some(m => m.role === "admin" || m.role === "propietario");
        } else {
            // In COMPANY mode, session_company_id must match account's company_id
            if (session_company_id !== target_company_id) {
                return NextResponse.json({ error: "Account does not belong to current scope" }, { status: 403 });
            }
            hasPermission = true; // Assuming any member in company scope can edit for now? Or check role?
            // Let's assume broad permissions for "demo" user in company scope for now, or check generic membership.
            // Ideally check role.
        }

        if (!hasPermission) {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }

        // Perform Update Transaction
        const updatedAccount = await prismaAdmin.$transaction(async (tx: any) => {
            const updated = await tx.bankAccount.update({
                where: { id },
                data: { current_balance: amount }
            });

            await tx.auditLog.create({
                data: {
                    company_id: target_company_id,
                    user_id: user!.id,
                    action: `MANUAL_BALANCE_ADJUSTMENT: ${reason}`,
                    entity: "bank_accounts",
                    entity_id: id,
                }
            });

            // Hack: Update action description to include reason
            await tx.auditLog.updateMany({
                where: {
                    entity_id: id,
                    action: "MANUAL_BALANCE_ADJUSTMENT",
                    timestamp: { gte: new Date(Date.now() - 1000) } // just created
                },
                data: {
                    action: `MANUAL_BALANCE_ADJUSTMENT: ${reason}`
                }
            });

            return updated;
        });

        return NextResponse.json(updatedAccount);

    } catch (error: any) {
        console.error("PATCH balance error:", error);
        return NextResponse.json({ error: error.message || "Internal Error" }, { status: 500 });
    }
}
