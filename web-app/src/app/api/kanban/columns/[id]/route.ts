export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { requireAuth } from "@/lib/rbac";

type RouteParams = { id: string };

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
 * PATCH /api/kanban/columns/[id]
 * Update column properties (name, wip_limit)
 */
export async function PATCH(
    req: NextRequest,
    context: { params: Promise<RouteParams> }
) {
    const { id } = await context.params;
    const user = await requireAuth(req);
    if (!user) return jsonFail("Unauthorized", 401);

    const { searchParams } = new URL(req.url);
    const companyIdRaw = searchParams.get("companyId") || req.cookies.get("company_id")?.value;
    const companyId = (companyIdRaw && companyIdRaw !== "all") ? companyIdRaw : null;
    const isPersonal = searchParams.get("mode") === "personal";
    if (!companyId && !isPersonal) return jsonFail("companyId is required", 400);

    try {
        const body = await req.json().catch(() => ({}));

        // Si es un ID de prueba (dev-bypass), simulamos el éxito
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        if (!uuidRegex.test(id)) {
            console.log(`[KANBAN][COLUMN][PATCH] DEV BYPASS: Ignoring update for mock id: ${id}`);
            return jsonOk({ id, ...body });
        }

        const supabase = getSupabaseAdmin();

        // Solo admins pueden cambiar configuración de columnas
        if (user.security_level < 7) return jsonFail("Insufficient permissions", 403);

        // Whitelist de campos editables de columna
        const data: Record<string, unknown> = {};
        if (body.name !== undefined) data.name = String(body.name).trim();
        if (body.color !== undefined) data.color = body.color ? String(body.color).trim() : null;
        if (body.wip_limit !== undefined) {
            data.wip_limit = body.wip_limit === null
                ? null
                : Math.max(1, parseInt(String(body.wip_limit), 10));
        }

        if (Object.keys(data).length === 0) return jsonFail("No valid fields to update", 400);

        const { data: updated, error } = await supabase
            .from("eth_kanban_columns")
            .update(data)
            .eq("id", id)
            .select()
            .single();

        if (error) throw error;
        return jsonOk(updated);
    } catch (error: any) {
        console.error("[KANBAN][COLUMN][PATCH] ❌", error);
        return jsonFail(error?.message || "Internal Server Error", 500);
    }
}

/**
 * DELETE /api/kanban/columns/[id]
 * Delete a column and all its tasks (Admin only, security_level >= 9)
 */
export async function DELETE(
    req: NextRequest,
    context: { params: Promise<RouteParams> }
) {
    const { id } = await context.params;
    const user = await requireAuth(req);
    if (!user) return jsonFail("Unauthorized", 401);

    const { searchParams } = new URL(req.url);
    const companyIdRaw = searchParams.get("companyId") || req.cookies.get("company_id")?.value;
    const companyId = (companyIdRaw && companyIdRaw !== "all") ? companyIdRaw : null;
    if (!companyId) return jsonFail("companyId is required", 400);

    try {
        // Si es un ID de prueba (dev-bypass), simulamos el éxito
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        if (!uuidRegex.test(id)) {
            console.log(`[KANBAN][COLUMN][DELETE] DEV BYPASS: Ignoring delete for mock id: ${id}`);
            return jsonOk({ id });
        }

        const supabase = getSupabaseAdmin();

        // Only admins (level 9+) can delete columns
        if (user.security_level < 9) return jsonFail("Se requiere nivel de seguridad 9 para eliminar columnas", 403);

        // 1) Delete all tasks in this column first
        const { error: tasksErr } = await supabase
            .from("eth_kanban_tasks")
            .delete()
            .eq("column_id", id)
            .eq("company_id", companyId);

        if (tasksErr) {
            console.error("[KANBAN][COLUMN][DELETE] Error deleting tasks:", tasksErr);
            throw tasksErr;
        }

        // 2) Delete the column
        const { error: colErr } = await supabase
            .from("eth_kanban_columns")
            .delete()
            .eq("id", id);

        if (colErr) throw colErr;

        return jsonOk({ deleted: id });
    } catch (error: any) {
        console.error("[KANBAN][COLUMN][DELETE] ❌", error);
        return jsonFail(error?.message || "Internal Server Error", 500);
    }
}
