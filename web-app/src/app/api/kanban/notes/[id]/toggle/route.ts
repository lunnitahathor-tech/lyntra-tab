export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { requireAuth } from "@/lib/rbac";

type RouteParams = { id: string };

function jsonFail(error: string, status = 400) {
    return NextResponse.json({ success: false, error }, { status });
}

function getSupabaseAdmin() {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) throw new Error("Missing Supabase Env Vars");
    return createClient(url, key, { auth: { persistSession: false } });
}

export async function PATCH(req: NextRequest, context: { params: Promise<RouteParams> }) {
    const { id: noteId } = await context.params;
    const user = await requireAuth(req);
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    if (!noteId) return jsonFail("Missing id", 400);

    const companyId = req.cookies.get("company_id")?.value || null;

    try {
        const supabase = getSupabaseAdmin();

        console.log("[KANBAN][NOTES][TOGGLE] user.id:", user.id, "noteId:", noteId);
        // 1) Leer nota (aseguramos que pertenece al user y/o empresa si aplica)
        const { data: existing, error: findErr } = await supabase
            .from("eth_user_notes")
            .select("id, is_done, user_id")
            .eq("id", noteId)
            .maybeSingle();

        if (findErr) throw findErr;
        if (!existing) return jsonFail("Note not found or access denied", 404);

        // 2) Toggle
        const { data: updated, error: updateErr } = await supabase
            .from("eth_user_notes")
            .update({
                is_done: !existing.is_done,
                done_at: !existing.is_done ? new Date().toISOString() : null,
            })
            .eq("id", existing.id)
            .select()
            .single();

        if (updateErr) throw updateErr;

        return NextResponse.json({ success: true, data: updated });
    } catch (error: any) {
        console.error("[KANBAN][NOTES][TOGGLE] ❌", error);
        return jsonFail(error?.message || "Internal Server Error", 500);
    }
}