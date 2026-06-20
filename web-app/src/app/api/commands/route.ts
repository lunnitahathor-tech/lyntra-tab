/**
 * LYNTRA OS — API: /commands unified search
 * Calls eth_cmd_search RPC on Supabase (company-scoped, RLS-enforced)
 */
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function GET(req: Request) {
    const { searchParams } = new URL(req.url);
    const q = (searchParams.get("q") ?? "").trim();
    const companyId = (searchParams.get("companyId") ?? "").trim();
    const limit = Math.min(parseInt(searchParams.get("limit") || "20", 10), 50);

    if (!q || q.length < 2) {
        return NextResponse.json({ data: [] });
    }
    if (!companyId) {
        return NextResponse.json({ error: "companyId required" }, { status: 400 });
    }

    try {
        const { data, error } = await supabaseAdmin.rpc("eth_cmd_search", {
            p_company_id: companyId,
            p_q: q,
            p_limit: limit,
        });

        if (error) {
            console.error("[/api/commands] RPC error:", error.message);
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json({ data: data || [] });
    } catch (err: any) {
        console.error("[/api/commands] Exception:", err);
        return NextResponse.json({ error: "Internal error" }, { status: 500 });
    }
}
