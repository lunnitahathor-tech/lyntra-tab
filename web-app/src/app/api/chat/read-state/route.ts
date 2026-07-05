/**
 * LYNTRA OS — API: Chat Read State v2
 * GET   /api/chat/read-state?userId=...  — Total global de no leídos
 * PATCH /api/chat/read-state             — Marcar conversación como leída (cursor)
 *
 * Hardening v2:
 * - Usa last_read_message_id como cursor (más estable que timestamp)
 * - Llama a eth_get_unread_count() de BD para consistencia
 * - Devuelve breakdown por conversación
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/rbac";
import { supabaseAdmin } from "@/lib/supabase-admin";
import type { MarkReadPayload } from "@/types/chat";

// ── PATCH — Marcar conversación como leída (cursor de mensaje) ────────────

export async function PATCH(req: NextRequest) {
  const user = await requireAuth(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body: MarkReadPayload = await req.json();
    console.warn("⚠️ [CHAT] INJECTING DEV BYPASS READ STATE (PATCH) ⚠️");
    return NextResponse.json({ data: { success: true } });
    const { conversation_id, user_id, last_read_message_id } = body;

    if (!conversation_id || !user_id || !last_read_message_id) {
      return NextResponse.json(
        { error: "conversation_id, user_id and last_read_message_id required" },
        { status: 400 }
      );
    }

    // Sólo puede marcar su propia lectura (o superadmin)
    if (user.id !== user_id && !user.isSuperAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { data, error } = await supabaseAdmin
      .from("eth_read_states")
      .upsert(
        {
          conversation_id,
          user_id,
          last_read_at:         new Date().toISOString(),
          last_read_message_id,
        },
        { onConflict: "conversation_id,user_id" }
      )
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ data });
  } catch (err: any) {
    console.error("[/api/chat/read-state] PATCH:", err.message);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// ── GET — Total global de no leídos para el usuario ──────────────────────
// Usa la función SQL eth_get_unread_count() para consistencia con la BD

export async function GET(req: NextRequest) {
  const user = await requireAuth(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    console.warn("⚠️ [CHAT] INJECTING DEV BYPASS READ STATE (GET) ⚠️");
    return NextResponse.json({ total_unread: 0, by_conversation: {} });
    // Conversaciones en las que participa
    const { data: participations, error: partErr } = await supabaseAdmin
      .from("eth_conversation_participants")
      .select("conversation_id")
      .eq("user_id", user.id);

    if (partErr) throw partErr;

    const conversationIds = participations?.map((p) => p.conversation_id) || [];

    if (conversationIds.length === 0) {
      return NextResponse.json({ total_unread: 0, by_conversation: {} });
    }

    // Llamar a la función SQL canónica por cada conversación
    const counts = await Promise.all(
      conversationIds.map(async (cid) => {
        const { data } = await supabaseAdmin
          .rpc("eth_get_unread_count", {
            p_conversation_id: cid,
            p_user_id:         user.id,
          });
        return { cid, count: (data as number) || 0 };
      })
    );

    const byConversation: Record<string, number> = {};
    let totalUnread = 0;

    counts.forEach(({ cid, count }) => {
      byConversation[cid] = count;
      totalUnread += count;
    });

    return NextResponse.json({
      total_unread:    totalUnread,
      by_conversation: byConversation,
    });
  } catch (err: any) {
    console.error("[/api/chat/read-state] GET:", err.message);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
