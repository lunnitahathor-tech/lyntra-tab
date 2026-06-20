import { NextRequest, NextResponse } from "next/server";
import { prisma, prismaAdmin } from "@/lib/db";

function getSession(req: NextRequest) {
    const email = req.cookies.get("session_email")?.value;
    const scope_mode = req.cookies.get("scope_mode")?.value || "GROUP";
    const company_id = req.cookies.get("company_id")?.value;
    return { email, scope_mode, company_id };
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const { email, scope_mode, company_id } = getSession(req);

    if (!email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    try {
        const body = await req.json();
        const { name, bank_name, iban, currency, type, is_active } = body;

        // We need to fetch the account first to know the company_id (for audit and RLS check if needed)
        // But with RLS, we can just try to update.
        // However, for Audit Log "before_state", we need to fetch it.

        // Logic:
        // 1. Fetch current state (using appropriate client).
        // 2. Perform Update + Audit Log in transaction.

        let account;
        let client = prisma; // Default to RLS client
        let useAdmin = false;

        if (scope_mode === "COMPANY") {
            if (!company_id) return NextResponse.json({ error: "Context missing" }, { status: 400 });
            // We will set RLS in transaction, but to fetch "before" we need to set it too.
        } else {
            // GROUP mode - verify admin
            useAdmin = true;
            client = prismaAdmin;
            // Verify admin access?
            // Verify admin access?
            const user = await (prismaAdmin as any).eth_users.findUnique({
                where: { email },
                include: { eth_user_companies: true },
            });
            const isAdmin = (user?.eth_user_companies ?? []).some((m: any) => m.role_in_co === "admin" || m.role_in_co === "propietario" || m.role_in_co === "owner");
            if (!isAdmin) {
                return NextResponse.json({ error: "Forbidden" }, { status: 403 });
            }
        }

        // Execute Transaction
        const result = await client.$transaction(async (tx: any) => {
            // Setup RLS if COMPANY mode
            if (scope_mode === "COMPANY") {
                await tx.$executeRaw`SELECT set_config('app.company_id', ${company_id}, true)`;
            }

            // 1. Fetch before state
            const existing = await tx.bankAccount.findUnique({ where: { id } });
            if (!existing) {
                throw new Error("Account not found");
            }

            // If GROUP admin, we might need to check if we can edit this specific company (if strict).
            // For now assume Admin matches company via RLS or is globally admin.

            // 2. Update
            const updated = await tx.bankAccount.update({
                where: { id },
                data: {
                    name,
                    bank_name,
                    iban,
                    currency,
                    type,
                    is_active,
                },
            });

            // 3. Audit Log
            const userObj = await (tx as any).eth_users.findUnique({ where: { email } });
            if (userObj) {
                await (tx as any).eth_activity_log.create({
                    data: {
                        company_id: existing.company_id,
                        user_id: userObj.id,
                        title: "Cuenta Bancaria Actualizada",
                        message: `Se ha modificado la cuenta ${updated.name}`,
                        type: "info",
                        meta: {
                            action: "UPDATE",
                            entity: "bank_accounts",
                            entity_id: id,
                            before_state: existing,
                            after_state: updated,
                        }
                    }
                });
            }

            return updated;
        });

        return NextResponse.json(result);

    } catch (error: any) {
        if (error.message === "Account not found") return NextResponse.json({ error: "Not found" }, { status: 404 });
        console.error("PATCH account error", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
