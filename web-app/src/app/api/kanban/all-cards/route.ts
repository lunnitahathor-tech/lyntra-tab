
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/rbac";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
    try {
        const user = await requireAuth(req);
        if (!user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

        const { searchParams } = new URL(req.url);
        const companyId = searchParams.get("companyId");
        
        let query = supabaseAdmin
            .from("eth_kanban_tasks")
            .select("*, eth_kanban_boards(name)")
            .is("deleted_at", null);

        if (companyId && companyId !== "all") {
            query = query.eq("company_id", companyId);
        } else if (!user.isSuperAdmin) {
            const companyIds = user.allowedCompanyIds || [];
            if (companyIds.length > 0) {
                query = query.in("company_id", companyIds);
            } else {
                return NextResponse.json({ success: true, data: [] });
            }
        }

        const { data, error } = await query.order("created_at", { ascending: false });

        if (error) throw error;

        return NextResponse.json({ success: true, data });
    } catch (error: any) {
        console.error("[KANBAN][ALL_CARDS] ❌", error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
