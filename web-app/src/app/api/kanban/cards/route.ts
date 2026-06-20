export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/rbac";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { logAudit } from "@/lib/audit";

function jsonOk(data: unknown, status = 200) {
    return NextResponse.json({ success: true, data }, { status });
}

function jsonFail(error: string, status = 400, details?: unknown) {
    return NextResponse.json({ success: false, error, details }, { status });
}


/**
 * POST /api/kanban/cards
 * Nota: “card” en UI = eth_kanban_tasks en DB (Kanban v2).
 */
export async function POST(req: NextRequest) {
    const user = await requireAuth(req);
    if (!user) return jsonFail("Unauthorized", 401);

    // Get company_id from URL or cookie fallback (optional at this stage)
    const { searchParams } = new URL(req.url);
    const companyId = searchParams.get("companyId") || req.cookies.get("company_id")?.value;

    try {
        const body = await req.json().catch(() => ({}));

        const title = (body?.title ?? "").toString().trim();
        const description = body?.description ?? null;
        const priority = body?.priority; 
        const column_id = body?.column_id ?? null;

        if (!title) return jsonFail("Missing title", 400);
        if (!column_id) return jsonFail("Missing column_id", 400);


        // 1) Resolver columna -> board_id
        const { data: cols, error: colErr } = await supabaseAdmin
            .from("eth_kanban_columns")
            .select("id, board_id")
            .eq("id", column_id)
            .maybeSingle();

        if (colErr || !cols) return jsonFail("Columna no encontrada", 404);

        // 2) Resolver board y validar company_id
        const { data: board, error: boardErr } = await supabaseAdmin
            .from("eth_kanban_boards")
            .select("id, company_id")
            .eq("id", cols.board_id)
            .maybeSingle();

        if (boardErr || !board) return jsonFail("Tablero no encontrado", 404);

        let resolvedCompanyId = (companyId && companyId !== "all" && companyId !== "undefined") ? companyId : board.company_id;
        
        if (!resolvedCompanyId || resolvedCompanyId === "all") {
            const allowedIds = user.allowedCompanyIds || [];
            if (allowedIds.length > 0) {
                resolvedCompanyId = allowedIds[0];
            } else if (process.env.NODE_ENV !== "production") {
                resolvedCompanyId = "4d50e78a-2719-45d1-b595-fe0b3031f818"; // DEV Fallback
            } else {
                return jsonFail("No se pudo determinar la empresa asociada para esta tarea.", 400);
            }
        }

        // 3) Verificar permisos
        if (user.security_level < 8) {
            const { data: membership } = await supabaseAdmin
                .from("eth_user_companies")
                .select("role_in_co")
                .eq("user_id", user.id)
                .eq("company_id", resolvedCompanyId)
                .maybeSingle();

            const ALLOWED_ROLES = ["ADMIN", "PROPIETARIO", "OWNER", "USUARIO", "DIRECTOR"];
            const isAuthorized = ALLOWED_ROLES.includes(membership?.role_in_co?.toUpperCase() || "");
            
            if (!isAuthorized && user.security_level < 7) {
                return jsonFail("No tienes permisos suficientes en esta empresa.", 403);
            }
        }

        // 4) Calcular position
        const { data: last } = await supabaseAdmin
            .from("eth_kanban_tasks")
            .select("position")
            .eq("column_id", column_id)
            .order("position", { ascending: false })
            .limit(1)
            .maybeSingle();

        const nextPos = (last?.position ?? -1) + 1;

        // 5) Crear task
        const insertData: any = {
            company_id: resolvedCompanyId,
            board_id: board.id,
            column_id,
            title,
            description,
            priority: priority || "MEDIUM",
            position: nextPos,
            created_by: user.id,
            assignee_id: body.assignee_id || null,
            start_date: body.start_date || null,
            due_date: body.due_date || null,
            progress: Number(body.progress || 0),
            is_private: Boolean(body.is_private),
            ai_metadata: {
                ...(body.ai_metadata || {}),
                assignee_ids: Array.isArray(body?.ai_metadata?.assignee_ids) ? body.ai_metadata.assignee_ids : body.assignee_ids || [],
                private_notes: Array.isArray(body?.ai_metadata?.private_notes) ? body.ai_metadata.private_notes : [],
                is_intercompany: body.is_intercompany || false,
                intercompany_markup: body.intercompany_markup || 0
            }
        };

        const { data: created, error: createErr } = await supabaseAdmin
            .from("eth_kanban_tasks")
            .insert(insertData)
            .select()
            .single();

        if (createErr) {
            console.error("[KANBAN][TASK][CREATE] DB Error:", createErr);
            throw createErr;
        }

        // 6) Audit Log
        await logAudit({
            user_id: user.id,
            company_id: resolvedCompanyId,
            action: "CREATE_TASK",
            entity: "eth_kanban_tasks",
            entity_id: created.id,
            details: `Tarea creada: ${created.title}`,
            result: "SUCCESS"
        });

        return jsonOk(created, 201);
    } catch (error: any) {
        console.error("[KANBAN][TASK][CREATE] ❌", error);
        return jsonFail("Error interno al crear tarea", 500, error?.message || error);
    }
}
