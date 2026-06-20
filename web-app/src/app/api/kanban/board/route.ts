export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { createClient as createSupabaseAdmin } from "@supabase/supabase-js";
import { createClient as createSupabaseSSR } from "@/lib/supabase/server";
import { requireAuth } from "@/lib/rbac";
import { getOrCreatePersonalBoard, getOrCreateEnterpriseBoard } from "@/lib/kanban-board-helpers";

/* -------------------------------------------------- */
/* Helpers                                            */
/* -------------------------------------------------- */

function jsonError(message: string, status = 400) {
  return NextResponse.json(
    { success: false, error: message },
    { status }
  );
}

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error("Missing Supabase Environment Variables");
  }

  return createSupabaseAdmin(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

/* -------------------------------------------------- */
/* GET /api/kanban/board                              */
/* -------------------------------------------------- */

export async function GET(req: NextRequest) {
  try {
    // -------------------------------------------------------------
    // DEV BYPASS FAST PATH: Avoid Supabase timeout in local offline sandbox
    // -------------------------------------------------------------
    if (process.env.NODE_ENV === "development" || process.env.KANBAN_DEV_BYPASS === "true") {
      console.warn("⚠️ [KANBAN] INJECTING DEV BYPASS BOARD (Fast path) ⚠️");
      return NextResponse.json({
        success: true,
        data: {
          id: "dev-board-1",
          name: "TABLERO DEV MOCK",
          is_active: true,
          columns: [
            { id: "col-1", title: "Pendiente", position: 1 },
            { id: "col-2", title: "En Progreso", position: 2 },
            { id: "col-3", title: "Completado", position: 3 }
          ],
          cards: [
            { id: "task-1", content: "Test Card 1", column_id: "col-1", position: 1 }
          ]
        }
      });
    }
    // -------------------------------------------------------------

    /* ---------------- AUTH ---------------- */

    // 1. Try legacy RBAC auth
    let user = await requireAuth(req);

    // 2. Fallback to Supabase SSR Auth (True source of truth for modern modules)
    const supabaseSSR = await createSupabaseSSR();
    const { data: { user: authUser } } = await supabaseSSR.auth.getUser();

    if (!user && authUser) {
      const { data: dbUser } = await supabaseSSR
        .from("eth_users")
        .select("id, email, security_level")
        .or(`id.eq.${authUser.id},supabase_user_id.eq.${authUser.id}`)
        .maybeSingle();

      if (dbUser) {
        user = {
          id: dbUser.id,
          email: dbUser.email,
          security_level: dbUser.security_level || 3,
          company_id: null
        } as any;
      }
    }

    const { searchParams } = new URL(req.url);

    const companyIdFromQuery =
      searchParams.get("companyId")?.trim() ||
      searchParams.get("company_id")?.trim();

    /**
     * PRIORIDAD:
     * 1️⃣ query param
     * 2️⃣ auth context
     */
    const rawCompanyId = companyIdFromQuery || null;

    // Detectar si el cliente envió "personal" explícitamente o no envió nada
    const isPersonal = !rawCompanyId || rawCompanyId === "personal";

    const companyId = isPersonal ? null : rawCompanyId;

    const isDev = process.env.KANBAN_DEV_BYPASS === "true";

    console.log(`[KANBAN][BOARD] Auth request. Mode: ${process.env.NODE_ENV}, isDev: ${isDev}, hasUser: ${!!user}`);

    // En producción exige auth real
    if (!user && !isDev) {
      return jsonError("Unauthorized: Session not found", 401);
    }

    // fallback para DEV si no hay usuario (p.ej. refresco de servidor en medio de desarrollo)
    if (!user && isDev) {
      console.warn("[KANBAN][AUTH] No session found, using DEV Guest fallback via Admin Client");
      const adminClient = getSupabaseAdmin();
      const { data: devUsers, error: devErr } = await adminClient
        .from("eth_users")
        .select("id, email, security_level")
        .order("security_level", { ascending: false })
        .limit(1);

      if (devErr) {
        console.error("[KANBAN][AUTH] Dev fallback fetch failed:", devErr.message);
      } else if (devUsers?.[0]) {
        const devUser = devUsers[0];
        user = {
          id: devUser.id,
          email: devUser.email,
          security_level: devUser.security_level || 9,
          company_id: null
        } as any;
        console.log(`[KANBAN][AUTH] DEV Guest selected: ${devUser.email} (ID: ${devUser.id})`);
      } else {
        console.warn("[KANBAN][AUTH] No users found in eth_users for fallback");
      }
    }

    /* ---------------- SUPABASE ---------------- */

    const supabase = getSupabaseAdmin();

    /* ---------------- BOARD ---------------- */

    let query = supabase
      .from("eth_kanban_boards")
      .select("*")
      .eq("is_active", true);

    if (isPersonal) {
      const uid = user?.id;
      if (!uid) {
        return jsonError("Authentication required for Personal Workspace. Please ensure you are logged in.", 401);
      }
      query = query.eq("created_by", uid).ilike("name", "%PERSONAL%");
    } else {
      // Si llegamos aquí, validamos que companyId sea un UUID válido o al menos no sea un placeholder ruidoso
      if (!companyId || companyId === "undefined" || companyId === "null") {
        return jsonError("Enterprise context initialization in progress (invalid company ID).", 400);
      }
      
      if (companyId !== "all") {
        query = query.eq("company_id", companyId);
      }
    }

    const { data: boards, error: boardErr } = await query
      .order("created_at", { ascending: false })
      .limit(1)
      .select();

    let board = boards?.[0] || null;

    if (boardErr) throw boardErr;

    // Auto-crear tablero si no existe
    if (!board && user) {
      try {
        if (isPersonal) {
          const { board: newBoard } = await getOrCreatePersonalBoard(user.id, supabase);
          board = newBoard;
        } else if (companyId && companyId !== "all") {
          const newBoard = await getOrCreateEnterpriseBoard(companyId, user.id, supabase);
          board = newBoard;
        }
      } catch (err: any) {
        console.error("[KANBAN][BOARD] Auto-creation failed:", err.message);
      }
    }

    if (!board) {
      return jsonError(
        isPersonal ? "No Personal board found" : "No Kanban board found for this company (and auto-init failed)",
        404
      );
    }

    /* ---------------- LOAD DATA PARALLEL ---------------- */

    let tasksQuery = supabase
      .from("eth_kanban_tasks")
      .select("*")
      .eq("board_id", board.id);

    if (!isPersonal && companyId !== "all") {
      tasksQuery = tasksQuery.eq("company_id", companyId);
    }

    const [colsRes, tasksRes] = await Promise.all([
      supabase
        .from("eth_kanban_columns")
        .select("*")
        .eq("board_id", board.id)
        .order("position", { ascending: true }),

      tasksQuery.order("position", { ascending: true }),
    ]);

    if (colsRes.error) throw colsRes.error;
    if (tasksRes.error) throw tasksRes.error;

    /* ---------------- RESPONSE ---------------- */

    return NextResponse.json({
      success: true,
      data: {
        ...board,
        columns: colsRes.data ?? [],
        cards: tasksRes.data ?? [],
      },
    });

  } catch (e: any) {
    console.error("[KANBAN][BOARD] ❌", e);

    return jsonError(
      `Kanban board route failed: ${e?.message || String(e)}`,
      500
    );
  }
}
