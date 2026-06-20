import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { requireAuth, rbacUnauthorized } from "@/lib/rbac";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
    const user = await requireAuth(req);
    if (!user) return rbacUnauthorized();

    try {
        const supabase = getSupabaseAdmin();

        const { data: contacts, error } = await supabase
            .from("bank_contacts")
            .select("*, bank_entity:bank_entities!inner(bank_name, company_id)")
            .order("name", { ascending: true });

        if (error) throw error;

        // Filter to allowed companies
        const filtered = user.security_level >= 9
            ? contacts
            : (contacts || []).filter((c: any) => user.allowedCompanyIds.includes(c.bank_entity?.company_id));

        return NextResponse.json(filtered);
    } catch (error: any) {
        console.error("[GET /api/treasury/banks/contacts]", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
