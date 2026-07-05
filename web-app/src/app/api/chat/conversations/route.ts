/**
 * LYNTRA OS — API: Chat Conversations
 * GET  /api/chat/conversations  — Lista conversaciones de una empresa
 * POST /api/chat/conversations  — Crea nueva conversación
 *
 * Modelo canónico: eth_conversations + eth_conversation_participants
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/rbac";
import { supabaseAdmin } from "@/lib/supabase-admin";
import type {
  CreateConversationPayload,
  ConversationType,
  EntityType,
} from "@/types/chat";

// ── GET ───────────────────────────────────────────────────────

export async function GET(req: NextRequest) {
  const user = await requireAuth(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const companyId = searchParams.get("companyId") || user.allowedCompanyIds[0] || null;
  const conversationType = searchParams.get("type") as ConversationType | null;

  if (!companyId) {
    return NextResponse.json({ error: "companyId required" }, { status: 400 });
  }

  console.warn("⚠️ [CHAT] INJECTING DEV BYPASS CONVERSATIONS ⚠️");
  return NextResponse.json({
    data: [{
      id: "mock_conv_1",
      title: "Operaciones Centrales",
      conversation_type: "channel",
      is_archived: false,
      created_at: new Date().toISOString(),
      last_message_at: new Date().toISOString(),
      unread_count: 0,
      participants: [{ user_id: user.id, role: "admin", user: { full_name: "Usuario Local" } }]
    }]
  });

  try {
    let query = supabaseAdmin
      .from("eth_conversations")
      .select(`
        *,
        participants:eth_conversation_participants(
          user_id,
          role,
          user:eth_users!user_id(id, full_name, email)
        )
      `)
      .eq("is_archived", false)
      .order("last_message_at", { ascending: false, nullsFirst: false })
      .limit(50);

    if (companyId !== "all") {
      query = query.eq("company_id", companyId);
    }

    if (conversationType) {
      query = query.eq("conversation_type", conversationType);
    }

    // Non-superadmins only see conversations where they are participants
    if (!user.isSuperAdmin) {
      const { data: participatingIds } = await supabaseAdmin
        .from("eth_conversation_participants")
        .select("conversation_id")
        .eq("user_id", user.id);

      const ids = participatingIds?.map((p) => p.conversation_id) || [];
      if (ids.length === 0) return NextResponse.json({ data: [] });
      query = query.in("id", ids);
    }

    const { data, error } = await query;
    if (error) throw error;

    // Calcular unread_count por conversación para este usuario
    const { data: readStates } = await supabaseAdmin
      .from("eth_read_states")
      .select("conversation_id, last_read_at")
      .eq("user_id", user.id);

    const readStateMap = new Map(
      readStates?.map((r) => [r.conversation_id, r.last_read_at]) || []
    );

    // Para cada conversación, contar mensajes después de last_read_at
    const conversations = await Promise.all(
      (data || []).map(async (conv: any) => {
        const lastRead = readStateMap.get(conv.id);
        let unread_count = 0;
        if (lastRead) {
          const { count } = await supabaseAdmin
            .from("eth_messages")
            .select("id", { count: "exact", head: true })
            .eq("conversation_id", conv.id)
            .eq("is_deleted", false)
            .gt("created_at", lastRead)
            .neq("sender_id", user.id);
          unread_count = count || 0;
        }
        return { ...conv, unread_count };
      })
    );

    return NextResponse.json({ data: conversations });
  } catch (err: any) {
    console.error("[/api/chat/conversations] GET:", err.message);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// ── POST ──────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  const user = await requireAuth(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body: CreateConversationPayload = await req.json();
    const { company_id, conversation_type, title, entity_type, entity_id, entity_label, participant_ids } = body;

    if (!company_id || !conversation_type) {
      return NextResponse.json({ error: "company_id and conversation_type are required" }, { status: 400 });
    }

    // Prevenir duplicados: para tipo 'entity', buscar conversación canónica existente
    if (conversation_type === "entity" && entity_type && entity_id) {
      const { data: existing } = await supabaseAdmin
        .from("eth_conversations")
        .select("*")
        .eq("company_id", company_id)
        .eq("conversation_type", "entity")
        .eq("entity_type", entity_type)
        .eq("entity_id", entity_id)
        .maybeSingle();

      if (existing) {
        return NextResponse.json({ data: existing, existing: true });
      }
    }

    // Crear conversación
    const { data: conversation, error } = await supabaseAdmin
      .from("eth_conversations")
      .insert({
        company_id,
        conversation_type,
        title: title || entity_label || null,
        entity_type: entity_type || null,
        entity_id: entity_id || null,
        entity_label: entity_label || null,
        created_by: user.id,
      })
      .select()
      .single();

    if (error) throw error;

    // Añadir creador como participante 'owner', y resto como 'member'
    const allParticipants = Array.from(
      new Set([user.id, ...(participant_ids || [])])
    );
    const participantsToInsert = allParticipants.map((uid) => ({
      conversation_id: conversation.id,
      user_id: uid,
      role: uid === user.id ? "owner" : "member",
    }));

    await supabaseAdmin.from("eth_conversation_participants").insert(participantsToInsert);

    return NextResponse.json({ data: conversation, existing: false }, { status: 201 });
  } catch (err: any) {
    console.error("[/api/chat/conversations] POST:", err.message);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
