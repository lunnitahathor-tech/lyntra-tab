export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/rbac";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { logAudit } from "@/lib/audit";

function jsonOk(data: unknown, status = 200) {
    return NextResponse.json({ success: true, data }, { status });
}

function jsonFail(error: string, status = 400) {
    return NextResponse.json({ success: false, error }, { status });
}


/**
 * GET: Lista de tableros accesibles para el usuario (HUB Consolidado)
 */
export async function GET(req: NextRequest) {
    /* ---------------- AUTH ---------------- */
    const user = await requireAuth(req);

    if (!user) return jsonFail("Unauthorized", 401);

    const { searchParams } = new URL(req.url);
    const mode = searchParams.get("mode");
    const companyIdFromQuery = searchParams.get("companyId") || searchParams.get("company_id");

    try {
        let boardsQuery = supabaseAdmin
            .from("eth_kanban_boards")
            .select("*, eth_kanban_columns(*)")
            .eq("is_active", true)
            .order("created_at", { ascending: false });

        if (mode === "personal") {
            boardsQuery = boardsQuery.eq("created_by", user.id).ilike("name", "%PERSONAL%");
        } else if (companyIdFromQuery && companyIdFromQuery !== "all") {
            boardsQuery = boardsQuery.eq("company_id", companyIdFromQuery);
        } else {
            // Default: Boards for all user's companies (unless SuperAdmin)
            if (user.isSuperAdmin) {
                // SuperAdmin sees all
            } else {
                const companyIds = user.allowedCompanyIds || [];
                if (!companyIds.length) {
                    boardsQuery = boardsQuery.eq("created_by", user.id);
                } else {
                    boardsQuery = boardsQuery.in("company_id", companyIds);
                }
            }
        }

        const { data: boards, error: boardsErr } = await boardsQuery;

        if (boardsErr) {
            console.error("[KANBAN][BOARDS] Error fetching boards:", boardsErr);
            throw boardsErr;
        }

        const dto = (boards ?? []).map((b: any) => ({
            id: b.id,
            name: b.name,
            company_id: b.company_id,
            is_active: b.is_active,
            created_at: b.created_at,
            updated_at: b.updated_at ?? null,
            columns: Array.isArray(b.eth_kanban_columns) ? b.eth_kanban_columns.sort((x: any, y: any) => x.position - y.position) : [],
        }));

        return jsonOk(dto);
    } catch (error: any) {
        console.error("[KANBAN][BOARDS][GET] ❌", error);
        return jsonFail(error?.message || "Internal Server Error", 500);
    }
}

/**
 * POST: Crea un tablero y sus columnas base para la empresa activa
 */
export async function POST(req: NextRequest) {
    const user = await requireAuth(req);
    if (!user) return jsonFail("Unauthorized", 401);

    const { searchParams } = new URL(req.url);
    const mode = searchParams.get("mode");
    let companyId = searchParams.get("companyId") || req.cookies.get("company_id")?.value;

    const body = await req.json().catch(() => null);
    const name = body?.name?.trim();
    if (!name) return jsonFail("Name is required", 400);

    try {
        // 1) Determinar la empresa host
        if (!companyId || companyId === "all") {
            companyId = user.allowedCompanyIds[0] || null;
            if (!companyId) {
                const { data: globalCo } = await supabaseAdmin.from("eth_companies").select("id").limit(1).maybeSingle();
                if (globalCo) companyId = globalCo.id;
            }
        }

        if (!companyId) {
            return jsonFail("No se pudo determinar un contexto de empresa para el tablero.", 400);
        }

        // 2) Verificar permisos (Solo SuperAdmin)
        if (!user.isSuperAdmin) {
            return jsonFail("Forbidden: Solo un Super Administrador puede inicializar tableros corporativos.", 403);
        }

        // 3) Crear tablero
        const { data: board, error: boardErr } = await supabaseAdmin
            .from("eth_kanban_boards")
            .insert({
                company_id: companyId,
                name,
                is_active: true,
                description: body?.description || null,
                security_level: 3,
                created_by: user.id
            })
            .select()
            .single();

        if (boardErr) throw boardErr;

        // 4) Crear columnas por defecto
        const defaultCols = [
            { board_id: board.id, name: "Pendiente", position: 0 },
            { board_id: board.id, name: "En Proceso", position: 1 },
            { board_id: board.id, name: "Revisión", position: 2 },
            { board_id: board.id, name: "Finalizado", position: 3 },
        ];

        const { data: columns, error: colErr } = await supabaseAdmin
            .from("eth_kanban_columns")
            .insert(defaultCols)
            .select();

        if (colErr) throw colErr;

        // 5) Audit Log
        await logAudit({
            user_id: user.id,
            company_id: companyId,
            action: "CREATE_BOARD",
            entity: "eth_kanban_boards",
            entity_id: board.id,
            details: `Tablero creado: ${board.name}`,
            result: "SUCCESS"
        });

        return jsonOk({
            ...board,
            columns: columns || []
        }, 201);
    } catch (error: any) {
        console.error("[KANBAN][BOARDS][POST] ❌", error);
        return jsonFail(error?.message || "Internal Server Error", 500);
    }
}
