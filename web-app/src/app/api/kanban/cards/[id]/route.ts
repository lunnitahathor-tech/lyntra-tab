export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin, requireAuth } from "@/lib/rbac";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { logAudit } from "@/lib/audit";

type RouteParams = { id: string };

function jsonOk(data: unknown, status = 200) {
    return NextResponse.json({ success: true, data }, { status });
}

function jsonFail(error: string, status = 400) {
    return NextResponse.json({ success: false, error }, { status });
}


/**
 * PATCH /api/kanban/cards/[id]
 */
export async function PATCH(req: NextRequest, context: { params: Promise<RouteParams> }) {
    const { id } = await context.params;
    const user = await requireAuth(req);
    if (!user) return jsonFail("Unauthorized", 401);

    const { searchParams } = new URL(req.url);
    const companyIdRaw = searchParams.get("companyId") || req.cookies.get("company_id")?.value;
    let companyId = (companyIdRaw && companyIdRaw !== "all") ? companyIdRaw : null;

    try {
        const body = await req.json().catch(() => ({}));

        // Si companyId es null (porque era "all" o no venía), intentamos resolverlo del card directamente
        if (!companyId) {
            const { data: cardRecord } = await supabaseAdmin
                .from("eth_kanban_tasks")
                .select("company_id")
                .eq("id", id)
                .maybeSingle();
            
            if (cardRecord) {
                companyId = cardRecord.company_id;
            }
        }

        if (!companyId) return jsonFail("companyId is required and could not be resolved from record", 400);

        // 1) Verificar permisos
        const { data: membership, error: memErr } = await supabaseAdmin
            .from("eth_user_companies")
            .select("role_in_co")
            .eq("user_id", user.id)
            .eq("company_id", companyId)
            .maybeSingle();

        if (memErr) throw memErr;
        const ALLOWED_ROLES = ["ADMIN", "PROPIETARIO", "OWNER", "USUARIO"];
        const isAuthorized = ALLOWED_ROLES.includes(membership?.role_in_co?.toUpperCase() || "");
        if (!isAuthorized && user.security_level < 7) {
            return jsonFail("Unauthorized", 403);
        }

        // 2) Preparar campos permitidos
        const data: any = {};
        if (body.column_id !== undefined) data.column_id = body.column_id;
        if (body.position !== undefined) data.position = Number(body.position);
        if (body.title !== undefined) data.title = String(body.title);
        if (body.description !== undefined) data.description = body.description;
        if (body.priority !== undefined) data.priority = body.priority;
        if (body.start_date !== undefined) data.start_date = body.start_date || null;
        if (body.due_date !== undefined) data.due_date = body.due_date || null;
        if (body.completed_at !== undefined) data.completed_at = body.completed_at;
        if (body.is_private !== undefined) data.is_private = Boolean(body.is_private);
        if (body.is_waiting !== undefined) data.is_waiting = Boolean(body.is_waiting);
        if (body.progress !== undefined) data.progress = Math.min(100, Math.max(0, Number(body.progress)));
        if (body.assignee_id !== undefined) data.assignee_id = body.assignee_id || null;
        if (body.board_id !== undefined) data.board_id = body.board_id || null;
        if (body.ai_metadata !== undefined) data.ai_metadata = body.ai_metadata;

        // 3) Actualizar
        const { data: updated, error: updateErr } = await supabaseAdmin
            .from("eth_kanban_tasks")
            .update(data)
            .eq("id", id)
            .eq("company_id", companyId)
            .select()
            .single();

        if (updateErr) throw updateErr;

        // 4) Audit Log
        await logAudit({
            user_id: user.id,
            company_id: companyId,
            action: "UPDATE_TASK",
            entity: "eth_kanban_tasks",
            entity_id: id,
            details: `Tarea actualizada: ${updated.title}`,
            result: "SUCCESS"
        });

        return jsonOk(updated);
    } catch (error: any) {
        console.error("[KANBAN][TASK][PATCH] ❌", error);
        return jsonFail(error?.message || "Internal Server Error", 500);
    }
}

/**
 * DELETE /api/kanban/cards/[id]
 */
export async function DELETE(req: NextRequest, context: { params: Promise<RouteParams> }) {
    const { id } = await context.params;
    const user = await requireAuth(req);
    if (!user) return jsonFail("Unauthorized", 401);

    const { searchParams } = new URL(req.url);
    const companyIdRaw = searchParams.get("companyId") || req.cookies.get("company_id")?.value;
    let companyId = (companyIdRaw && companyIdRaw !== "all") ? companyIdRaw : null;

    try {
        const supabase = getSupabaseAdmin();

        // Resolución de empresa si no viene
        if (!companyId) {
            const { data: rec } = await supabase.from("eth_kanban_tasks").select("company_id").eq("id", id).maybeSingle();
            if (rec) companyId = rec.company_id;
        }

        if (!companyId) return jsonFail("companyId is required", 400);

        // Verificar permisos
        const { data: membership } = await supabaseAdmin
            .from("eth_user_companies")
            .select("role_in_co")
            .eq("user_id", user.id)
            .eq("company_id", companyId)
            .maybeSingle();

        const ALLOWED_ROLES = ["ADMIN", "PROPIETARIO", "OWNER", "USUARIO"];
        if (!ALLOWED_ROLES.includes(membership?.role_in_co?.toUpperCase() || "") && user.security_level < 7) {
            return jsonFail("Unauthorized", 403);
        }

        const { error } = await supabaseAdmin
            .from("eth_kanban_tasks")
            .delete()
            .eq("id", id)
            .eq("company_id", companyId);

        if (error) throw error;

        // Audit Log
        await logAudit({
            user_id: user.id,
            company_id: companyId,
            action: "DELETE_TASK",
            entity: "eth_kanban_tasks",
            entity_id: id,
            details: `Tarea eliminada`,
            result: "SUCCESS"
        });

        return jsonOk({ deleted: id });
    } catch (error: any) {
        console.error("[KANBAN][TASK][DELETE] ❌", error);
        return jsonFail(error?.message || "Internal Server Error", 500);
    }
}
