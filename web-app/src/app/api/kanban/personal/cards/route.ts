import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/rbac";
import { createClient as createSupabaseAdmin } from "@supabase/supabase-js";

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Missing Supabase Variables");
  return createSupabaseAdmin(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    if (!user && process.env.KANBAN_DEV_BYPASS !== "true") return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { board_id, title, metadata } = body;

    const supabase = getSupabaseAdmin();
    
    // Validar que el board es suyo y personal
    const { data: board } = await supabase
      .from("eth_kanban_boards")
      .select("id, created_by, company_id")
      .eq("id", board_id)
      .single();
      
    if (!board || (board.created_by !== user?.id && process.env.KANBAN_DEV_BYPASS !== "true")) {
      return NextResponse.json({ success: false, error: "Unauthorized board access" }, { status: 403 });
    }

    // Asegurar que hay al menos una columna para este board, o crear una ficticia
    let { data: col } = await supabase.from("eth_kanban_columns").select("id").eq("board_id", board_id).limit(1).maybeSingle();
    let colId = col?.id;
    if (!colId) {
      const { data: newCol } = await supabase.from("eth_kanban_columns").insert({
        board_id, name: "Personal", position: 1
      }).select("id").single();
      colId = newCol?.id;
    }

    const { data: newCard, error } = await supabase
      .from("eth_kanban_tasks")
      .insert({
        board_id,
        column_id: colId,
        company_id: board.company_id,
        title: title || "Nueva nota",
        created_by_user_id: user?.id || "00000000-0000-0000-0000-000000000000",
        position: 0,
        metadata: metadata || {}
      })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, data: newCard });
  } catch (error: any) {
    console.error("[PERSONAL BOARD] Create card error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    if (!user && process.env.KANBAN_DEV_BYPASS !== "true") return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { id, metadata, title } = body;

    const supabase = getSupabaseAdmin();
    
    // Comprobar que la tarjeta pertenece a un tablero personal del usuario
    const { data: card } = await supabase.from("eth_kanban_tasks").select("id, board_id, metadata, title").eq("id", id).single();
    if (!card) return NextResponse.json({ success: false, error: "Not found" }, { status: 404 });
    
    const { data: board } = await supabase.from("eth_kanban_boards").select("created_by").eq("id", card.board_id).single();
    if (!board || (board.created_by !== user?.id && process.env.KANBAN_DEV_BYPASS !== "true")) {
      return NextResponse.json({ success: false, error: "Unauthorized access" }, { status: 403 });
    }

    const updates: any = {};
    if (metadata) updates.metadata = { ...card.metadata, ...metadata }; // Merge partial metadata
    if (title !== undefined) updates.title = title;

    const { data: updatedCard, error } = await supabase
      .from("eth_kanban_tasks")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, data: updatedCard });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
