/**
 * LYNTRA OS — useChatData
 * Hook que conecta la UI del chat a los endpoints canónicos reales.
 *
 * Responsabilidades:
 * - Cargar conversaciones (con unread_count real)
 * - Cargar mensajes de la conversación seleccionada
 * - Enviar mensajes
 * - Marcar conversación como leída
 * - Polling ligero cada 15s para simular near-realtime antes de Supabase Realtime
 */
"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import type {
  LyntraConversation,
  LyntraMessage,
  SendMessagePayload,
  MarkReadPayload,
} from "@/types/chat";

const POLL_INTERVAL_MS = 15_000;

interface UseChatDataOptions {
  companyId?: string | null;
  userId?: string | null;
}

export function useChatData({ companyId, userId }: UseChatDataOptions) {
  const [conversations, setConversations]   = useState<LyntraConversation[]>([]);
  const [messages, setMessages]             = useState<LyntraMessage[]>([]);
  const [selectedId, setSelectedId]         = useState<string | null>(null);
  const [loadingConvs, setLoadingConvs]     = useState(false);
  const [loadingMsgs, setLoadingMsgs]       = useState(false);
  const [sending, setSending]               = useState(false);
  const [errorConvs, setErrorConvs]         = useState<string | null>(null);
  const [errorMsgs, setErrorMsgs]           = useState<string | null>(null);
  const [totalUnread, setTotalUnread]       = useState(0);
  const [unreadByConv, setUnreadByConv]     = useState<Record<string, number>>({});
  const pollRef                             = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── Cargar conversaciones ────────────────────────────────────
  const fetchConversations = useCallback(async () => {
    if (!companyId) return;
    setLoadingConvs(true);
    setErrorConvs(null);
    try {
      const url = `/api/chat/conversations?companyId=${encodeURIComponent(companyId)}`;
      const res = await fetch(url, { cache: "no-store" });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.error || `HTTP ${res.status}`);
      }

      const { data } = await res.json();
      setConversations(data || []);
    } catch (err: any) {
      console.error("[useChatData] fetchConversations:", err.message);
      setErrorConvs(err.message);
    } finally {
      setLoadingConvs(false);
    }
  }, [companyId]);

  // ── Cargar mensajes de una conversación ──────────────────────
  const fetchMessages = useCallback(async (conversationId: string) => {
    setLoadingMsgs(true);
    setErrorMsgs(null);
    try {
      const res = await fetch(
        `/api/chat/messages?conversationId=${encodeURIComponent(conversationId)}&limit=40`,
        { cache: "no-store" }
      );

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.error || `HTTP ${res.status}`);
      }

      const { data } = await res.json();
      setMessages(data || []);
    } catch (err: any) {
      console.error("[useChatData] fetchMessages:", err.message);
      setErrorMsgs(err.message);
    } finally {
      setLoadingMsgs(false);
    }
  }, []);

  // ── Cargar conteo global de no leídos ────────────────────────
  const fetchUnread = useCallback(async () => {
    if (!userId) return;
    try {
      const res = await fetch(`/api/chat/read-state`, { cache: "no-store" });
      if (!res.ok) return;
      const { total_unread, by_conversation } = await res.json();
      setTotalUnread(total_unread || 0);
      setUnreadByConv(by_conversation || {});

      // Actualizar unread_count inline en conversaciones para evitar re-fetch completo
      setConversations((prev) =>
        prev.map((c) => ({
          ...c,
          unread_count: by_conversation?.[c.id] ?? c.unread_count ?? 0,
        }))
      );
    } catch (err) {
      // No bloquear la UI por errores de unread
      console.warn("[useChatData] fetchUnread:", err);
    }
  }, [userId]);

  // ── Seleccionar conversación ─────────────────────────────────
  const selectConversation = useCallback(
    async (conversationId: string) => {
      setSelectedId(conversationId);
      await fetchMessages(conversationId);
    },
    [fetchMessages]
  );

  // ── Enviar mensaje ───────────────────────────────────────────
  const sendMessage = useCallback(
    async (payload: Omit<SendMessagePayload, "sender_id">) => {
      if (!userId) return null;
      setSending(true);
      try {
        const res = await fetch("/api/chat/messages", {
          method:  "POST",
          headers: { "Content-Type": "application/json" },
          body:    JSON.stringify({ ...payload, sender_id: userId }),
        });

        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err?.error || `HTTP ${res.status}`);
        }

        const { data: newMsg } = await res.json();

        // Inserción optimista en estado local
        setMessages((prev) => [...prev, newMsg]);

        // Refrescar unread del resto de participantes (el propio queda a 0)
        await fetchUnread();

        return newMsg as LyntraMessage;
      } catch (err: any) {
        console.error("[useChatData] sendMessage:", err.message);
        throw err;
      } finally {
        setSending(false);
      }
    },
    [userId, fetchUnread]
  );

  // ── Marcar leído ─────────────────────────────────────────────
  const markRead = useCallback(
    async (conversationId: string, lastMessageId: string) => {
      if (!userId) return;
      const payload: MarkReadPayload = {
        conversation_id:      conversationId,
        user_id:              userId,
        last_read_message_id: lastMessageId,
      };
      try {
        await fetch("/api/chat/read-state", {
          method:  "PATCH",
          headers: { "Content-Type": "application/json" },
          body:    JSON.stringify(payload),
        });
        // Limpiar unread localmente para respuesta inmediata en la UI
        setUnreadByConv((prev) => ({ ...prev, [conversationId]: 0 }));
        setConversations((prev) =>
          prev.map((c) => (c.id === conversationId ? { ...c, unread_count: 0 } : c))
        );
        setTotalUnread((prev) => Math.max(0, prev - (unreadByConv[conversationId] || 0)));
      } catch (err) {
        console.warn("[useChatData] markRead:", err);
      }
    },
    [userId, unreadByConv]
  );

  // ── Efectos de carga inicial + polling ───────────────────────
  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  useEffect(() => {
    if (selectedId) {
      fetchMessages(selectedId);
    }
  }, [selectedId, fetchMessages]);

  useEffect(() => {
    fetchUnread();
    pollRef.current = setInterval(() => {
      // Polling ligero: solo recargar conversaciones y unread, no mensajes
      fetchConversations();
      fetchUnread();
      // Si hay conversación activa, actualizar mensajes también
      if (selectedId) fetchMessages(selectedId);
    }, POLL_INTERVAL_MS);

    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [fetchConversations, fetchUnread, fetchMessages, selectedId]);

  return {
    // Estado
    conversations,
    messages,
    selectedId,
    loadingConvs,
    loadingMsgs,
    sending,
    errorConvs,
    errorMsgs,
    totalUnread,
    unreadByConv,

    // Acciones
    selectConversation,
    sendMessage,
    markRead,
    refreshConversations: fetchConversations,
    refreshMessages: () => selectedId ? fetchMessages(selectedId) : undefined,
  };
}
