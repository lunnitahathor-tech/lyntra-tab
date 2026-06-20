
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/rbac";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET: Lista de actividades operativas de la empresa
 */
export async function GET(req: NextRequest) {
    try {
        const user = await requireAuth(req);
        if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const { searchParams } = new URL(req.url);
        const companyId = searchParams.get("companyId");
        const limit = Math.min(parseInt(searchParams.get("limit") || "10"), 50);

        let query = supabaseAdmin
            .from("eth_activity_log")
            .select(`
                *,
                actor:eth_users!user_id(full_name, email)
            `)
            .order("created_at", { ascending: false })
            .limit(limit);

        if (companyId && companyId !== "all") {
            query = query.eq("company_id", companyId);
        } else if (!user.isSuperAdmin) {
            const allowedIds = user.allowedCompanyIds || [];
            if (allowedIds.length > 0) {
                query = query.in("company_id", allowedIds);
            } else {
                return NextResponse.json({ success: true, data: [] });
            }
        }

        const { data, error } = await query;
        if (error) throw error;

        return NextResponse.json({ success: true, data });
    } catch (error: any) {
        console.error("[OPERATIVA][ACTIVITY_LOG] ❌", error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
