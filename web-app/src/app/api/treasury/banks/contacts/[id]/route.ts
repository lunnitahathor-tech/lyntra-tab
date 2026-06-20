import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { requireAuth, rbacUnauthorized } from "@/lib/rbac";

export const runtime = "nodejs";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const user = await requireAuth(req);
    if (!user) return rbacUnauthorized();

    try {
        const body = await req.json();
        const supabase = getSupabaseAdmin();

        const { data: existing, error: errExist } = await supabase
            .from("bank_contacts")
            .select("*, bank_entity:bank_entities(company_id)")
            .eq("id", id)
            .single();

        if (errExist || !existing) throw new Error("Not found");

        const company_id = existing.bank_entity?.company_id || existing.bank_entity?.[0]?.company_id;

        // Validate company access
        if (user.security_level < 9 && !user.allowedCompanyIds.includes(company_id)) {
            throw new Error("Forbidden");
        }

        const { data: updated, error: errUpdate } = await supabase
            .from("bank_contacts")
            .update(body)
            .eq("id", id)
            .select()
            .single();

        if (errUpdate) throw errUpdate;

        return NextResponse.json(updated);
    } catch (error: any) {
        console.error("[PATCH /api/treasury/banks/contacts/[id]]", error);
        return NextResponse.json({ error: error.message }, { status: error.message === "Forbidden" ? 403 : 500 });
    }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const user = await requireAuth(req);
    if (!user) return rbacUnauthorized();

    try {
        const supabase = getSupabaseAdmin();

        const { data: existing, error: errExist } = await supabase
            .from("bank_contacts")
            .select("*, bank_entity:bank_entities(company_id)")
            .eq("id", id)
            .single();

        if (errExist || !existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

        const company_id = existing.bank_entity?.company_id || existing.bank_entity?.[0]?.company_id;

        if (user.security_level < 9 && !user.allowedCompanyIds.includes(company_id)) {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }

        const { error: errDelete } = await supabase
            .from("bank_contacts")
            .delete()
            .eq("id", id);

        if (errDelete) throw errDelete;

        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error("[DELETE /api/treasury/banks/contacts/[id]]", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
