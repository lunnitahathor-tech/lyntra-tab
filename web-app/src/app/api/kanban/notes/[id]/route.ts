export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { requireAuth } from "@/lib/rbac";

function jsonOk(data: unknown) {
    return NextResponse.json({ success: true, data });
}

function jsonFail(error: string, status = 400) {
    return NextResponse.json({ success: false, error }, { status });
}

function getSupabaseAdmin() {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) throw new Error("Missing Supabase Env Vars");
    return createClient(url, key, { auth: { persistSession: false } });
}

/**
 * DELETE /api/kanban/notes/[id]
 */
export async function DELETE(
    req: NextRequest,
    context: { params: Promise<{ id: string }> }
) {
    const { id } = await context.params;
    const user = await requireAuth(req);

    try {
        const supabase = getSupabaseAdmin();

        // 1) Obtener la nota para verificar dueño
        const { data: note, error: fetchErr } = await supabase
            .from("eth_user_notes")
            .select("user_id")
            .eq("id", id)
            .single();

        if (fetchErr || !note) {
            return jsonFail("Nota no encontrada", 404);
        }

        // 2) Verificar permisos
        if (note.user_id !== user.id && user.security_level < 9) {
            return jsonFail("No tienes permiso para eliminar esta nota", 403);
        }

        // 3) Eliminar
        const { error: deleteErr } = await supabase
            .from("eth_user_notes")
            .delete()
            .eq("id", id);

        if (deleteErr) throw deleteErr;

        return jsonOk({ deleted_id: id });
    } catch (error: any) {
        console.error("[KANBAN][NOTES][DELETE] ❌", error);
        return jsonFail(error?.message || "Internal Server Error", 500);
    }
}
