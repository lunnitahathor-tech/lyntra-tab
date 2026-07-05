/**
 * LYNTRA OS — API: Chat Messages v2
 * GET  /api/chat/messages?conversationId=...&cursor=...&limit=...
 * POST /api/chat/messages
 *
 * Hardening v2:
 * - author_type explícito en INSERT
 * - unread via last_read_message_id cursor
 * - permission check en GET y POST
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/rbac";
import { supabaseAdmin } from "@/lib/supabase-admin";
import type { SendMessagePayload, AuthorType } from "@/types/chat";

const MESSAGE_SELECT = `
  id,
  conversation_id,
  sender_id,
  author_type,
  message_type,
  body,
  parent_id,
  attachments,
  metadata,
  is_edited,
  is_deleted,
  created_at,
  updated_at,
  sender:eth_users!sender_id(id, full_name, email),
  mentions:eth_message_mentions(id, mentioned_id, read_at)
`;

// ── GET ───────────────────────────────────────────────────────

export async function GET(req: NextRequest) {
  const user = await requireAuth(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const conversationId = searchParams.get("conversationId");
  const cursor         = searchParams.get("cursor");  // ISO timestamp cursor
  const limit          = Math.min(parseInt(searchParams.get("limit") || "40"), 100);

  if (!conversationId) {
    return NextResponse.json({ error: "conversationId required" }, { status: 400 });
  }

  console.warn("⚠️ [CHAT] INJECTING DEV BYPASS MESSAGES (GET) ⚠️");
  return NextResponse.json({
    data: [{
      id: "mock_msg_1",
      conversation_id: conversationId,
      sender_id: "system",
      author_type: "system",
      body: "Sistema iniciado en modo Local (Bypass). Los mensajes enviados aquí son volátiles.",
      created_at: new Date().toISOString(),
      sender: { full_name: "Lyntra System" }
    }]
  });

  // Verificar acceso a la conversación
  if (!user.isSuperAdmin) {
    const { data: participant } = await supabaseAdmin
      .from("eth_conversation_participants")
      .select("id")
      .eq("conversation_id", conversationId)
      .eq("user_id", user.id)
      .maybeSingle();

    if (!participant) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }
  }

  try {
    let query = supabaseAdmin
      .from("eth_messages")
      .select(MESSAGE_SELECT)
      .eq("conversation_id", conversationId)
      .eq("is_deleted", false)
      .order("created_at", { ascending: false })
      .limit(limit);

    if (cursor) {
      query = query.lt("created_at", cursor);
    }

    const { data, error } = await query;
    if (error) throw error;

    // Devolver en orden cronológico (más antiguo primero)
    const messages = (data || []).reverse();

    // Auto-marcar leídos: upsert del cursor en eth_read_states
    if (messages.length > 0) {
      const lastMsg = messages[messages.length - 1];
      await supabaseAdmin
        .from("eth_read_states")
        .upsert({
          conversation_id:      conversationId,
          user_id:              user.id,
          last_read_at:         new Date().toISOString(),
          last_read_message_id: lastMsg.id,
        }, { onConflict: "conversation_id,user_id" });
    }

    return NextResponse.json({
      data:     messages,
      has_more: messages.length === limit,
    });
  } catch (err: any) {
    console.error("[/api/chat/messages] GET:", err.message);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// ── POST ──────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  const user = await requireAuth(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body: SendMessagePayload = await req.json();
    console.warn("⚠️ [CHAT] INJECTING DEV BYPASS MESSAGES (POST) ⚠️");
    return NextResponse.json({
      data: {
        id: "mock_msg_new_" + Date.now(),
        conversation_id: body.conversation_id,
        sender_id: user.id,
        author_type: "user",
        body: body.body,
        created_at: new Date().toISOString(),
        sender: { full_name: "Usuario Local" }
      }
    });
    const {
      conversation_id,
      body: messageBody,
      message_type,
      parent_id,
      attachments,
      metadata,
    } = body;

    if (!conversation_id || !messageBody?.trim()) {
      return NextResponse.json(
        { error: "conversation_id and body are required" },
        { status: 400 }
      );
    }

    // Verificar acceso al envío
    if (!user.isSuperAdmin) {
      const { data: participant } = await supabaseAdmin
        .from("eth_conversation_participants")
        .select("id")
        .eq("conversation_id", conversation_id)
        .eq("user_id", user.id)
        .maybeSingle();

      if (!participant) {
        return NextResponse.json(
          { error: "Not a participant of this conversation" },
          { status: 403 }
        );
      }
    }

    // Determinar author_type: mensajes de usuario real siempre son 'human'
    const author_type: AuthorType = "human";

    const { data: message, error } = await supabaseAdmin
      .from("eth_messages")
      .insert({
        conversation_id,
        sender_id:    user.id,
        author_type,  // explícito — el trigger valida y puede sobrescribir
        message_type: message_type || "text",
        body:         messageBody.trim(),
        parent_id:    parent_id || null,
        attachments:  attachments || [],
        metadata:     metadata   || {},
      })
      .select(MESSAGE_SELECT)
      .single();

    if (error) throw error;

    // Extraer @menciones del formato @[Nombre](uuid)
    const mentionRegex = /@\[([^\]]+)\]\(([a-f0-9-]{36})\)/g;
    const mentions: Array<{ message_id: string; mentioned_id: string }> = [];
    let match;
    while ((match = mentionRegex.exec(messageBody)) !== null) {
      mentions.push({ message_id: message.id, mentioned_id: match[2] });
    }
    if (mentions.length > 0) {
      await supabaseAdmin.from("eth_message_mentions").insert(mentions);
    }

    return NextResponse.json({ data: message }, { status: 201 });
  } catch (err: any) {
    console.error("[/api/chat/messages] POST:", err.message);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
