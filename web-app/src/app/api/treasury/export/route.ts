import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { requireAuth, guardCompanyAccess, rbacUnauthorized } from "@/lib/rbac";
import { writeAuditEvent } from "@/lib/audit";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
    // ── Auth + Company scope validation ──
    const user = await requireAuth(req);
    if (!user) return rbacUnauthorized();

    const company_id = req.cookies.get("company_id")?.value || null;
    const scopeErr = guardCompanyAccess(user, company_id);
    if (scopeErr) return scopeErr;

    try {
        const supabase = getSupabaseAdmin();

        const { data: movements, error } = await supabase
            .from("eth_bank_transactions")
            .select("*, bank_account:eth_bank_products(name, iban)")
            .eq("company_id", company_id)
            .order("posted_at", { ascending: false });

        if (error) throw error;

        // CSV Generation
        const headers = ["Fecha", "Cuenta", "IBAN", "Descripción", "Importe", "Moneda"];
        const csvRows = (movements || []).map((m: any) => [
            new Date(m.posted_at).toISOString().split("T")[0],
            m.bank_account?.name || "",
            m.bank_account?.iban || "",
            m.description || "",
            (m.amount || 0).toString(),
            m.currency || "EUR"
        ].join(","));

        const csvContent = [headers.join(","), ...csvRows].join("\n");

        // Audit Log for Export
        await writeAuditEvent({
            event_type: "ACTIVITY",
            severity: "INFO",
            actor_user_id: user.id,
            company_id: company_id as string,
            action: "EXPORT",
            entity_type: "eth_bank_transactions",
            entity_id: "batch",
            module: "treasury",
            after_state: { count: (movements || []).length }
        });

        return new Response(csvContent, {
            headers: {
                "Content-Type": "text/csv",
                "Content-Disposition": `attachment; filename="movimientos_tesoreria_${new Date().toISOString().split("T")[0]}.csv"`
            }
        });
    } catch (error: any) {
        console.error("[GET /api/treasury/export]", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
