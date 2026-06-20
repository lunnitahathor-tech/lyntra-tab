import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { requireAuth, guardCompanyAccess, rbacUnauthorized } from "@/lib/rbac";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
    // ── Auth + Company scope validation ──
    const user = await requireAuth(req);
    if (!user) return rbacUnauthorized();

    const company_id = req.cookies.get("company_id")?.value || null;
    const scopeErr = guardCompanyAccess(user, company_id);
    if (scopeErr) return scopeErr;

    try {
        const supabase = getSupabaseAdmin();

        // 1. Get an active account for simulate
        const { data: account, error: accErr } = await supabase
            .from("eth_bank_products")
            .select("id, current_balance")
            .eq("company_id", company_id)
            .eq("is_active", true)
            .limit(1)
            .single();

        if (accErr || !account) throw new Error("No active account found for simulation");

        const types = [
            { desc: "PAGO SEGUROS SOCIALES", amount: -4500, bucket: "IMPUESTOS" },
            { desc: "INGRESO LIQUIDACIÓN VISA", amount: 2800.50, bucket: "VENTAS" },
            { desc: "PAGO ALQUILER OFICINA", amount: -1500, bucket: "ALQUILER", recur: true },
            { desc: "REMESA CLIENTES NACIONAL", amount: 15400, bucket: "CLIENTES" },
            { desc: "TRASPASO INTERCOMPANY", amount: -5000, bucket: "OTROS" }
        ];

        const pick = types[Math.floor(Math.random() * types.length)];

        // 2. Insert movement
        const { data: movement, error: movErr } = await supabase
            .from("eth_bank_transactions")
            .insert({
                company_id,
                product_id: account.id,
                posted_at: new Date().toISOString(),
                description: pick.desc,
                amount: pick.amount
            })
            .select()
            .single();

        if (movErr) throw movErr;

        // 3. Update account balance
        const newBalance = Number(account.current_balance || 0) + pick.amount;
        const { error: updErr } = await supabase
            .from("eth_bank_products")
            .update({ current_balance: newBalance })
            .eq("id", account.id);

        return NextResponse.json(movement);
    } catch (error: any) {
        console.error("[POST /api/treasury/simulate]", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
