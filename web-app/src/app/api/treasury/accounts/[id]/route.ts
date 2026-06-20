import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { BankAccountSchema } from "@/lib/validations/treasury";
import { requireAuth, rbacUnauthorized } from "@/lib/rbac";
import { writeAuditEvent } from "@/lib/audit";

export const runtime = "nodejs";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const user = await requireAuth(req);
    if (!user) return rbacUnauthorized();

    try {
        const body = await req.json();
        const validatedData = BankAccountSchema.partial().parse(body);
        const supabase = getSupabaseAdmin();

        const { data: existing, error: errExist } = await supabase
            .from("bank_accounts")
            .select("*")
            .eq("id", id)
            .single();

        if (errExist || !existing) throw new Error("Not found");

        // Validate company access
        if (user.security_level < 9 && !user.allowedCompanyIds.includes(existing.company_id)) {
            throw new Error("Forbidden");
        }

        const { data: updated, error: errUpdate } = await supabase
            .from("bank_accounts")
            .update(validatedData)
            .eq("id", id)
            .select()
            .single();

        if (errUpdate) throw errUpdate;

        await writeAuditEvent({
            event_type: "ACTIVITY",
            severity: "UPDATE_SETTINGS" as any,
            actor_user_id: user.id,
            company_id: existing.company_id,
            action: "UPDATE",
            entity_type: "bank_accounts",
            entity_id: id,
            module: "banks",
            before_state: existing,
            after_state: updated
        });

        return NextResponse.json(updated);
    } catch (error: any) {
        console.error("[PATCH /api/treasury/accounts/[id]]", error);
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
            .from("bank_accounts")
            .select("*")
            .eq("id", id)
            .single();

        if (errExist || !existing) throw new Error("Not found");

        // Validate company access
        if (user.security_level < 9 && !user.allowedCompanyIds.includes(existing.company_id)) {
            throw new Error("Forbidden");
        }

        const { error: errUpdate } = await supabase
            .from("bank_accounts")
            .update({ deleted_at: new Date().toISOString(), is_active: false })
            .eq("id", id);

        if (errUpdate) throw errUpdate;

        await writeAuditEvent({
            event_type: "ACTIVITY",
            severity: "CRITICAL",
            actor_user_id: user.id,
            company_id: existing.company_id,
            action: "DELETE",
            entity_type: "bank_accounts",
            entity_id: id,
            module: "banks",
            before_state: existing
        });

        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error("[DELETE /api/treasury/accounts/[id]]", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
