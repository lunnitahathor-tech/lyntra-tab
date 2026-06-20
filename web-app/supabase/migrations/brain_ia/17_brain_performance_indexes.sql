-- ==========================================
-- BRAIN IA - 17_PERFORMANCE_INDEXES
-- ==========================================
-- Objetivo: Garantizar la viabilidad enterprise acelerando las lecturas cruzadas críticas.

-- Filtro principal: TODO depende primordialmente del tenant.
CREATE INDEX IF NOT EXISTS idx_brain_threads_company ON public.brain_threads(company_id);

-- Para cargar la lista de chats rápida de un usuario o calcular insignias de "no leídos".
CREATE INDEX IF NOT EXISTS idx_brain_thread_members_user ON public.brain_thread_members(user_id);
CREATE INDEX IF NOT EXISTS idx_brain_thread_members_thread ON public.brain_thread_members(thread_id);

-- Para cargar el historial (timeline) de un chat y los hilos derivados.
CREATE INDEX IF NOT EXISTS idx_brain_messages_thread ON public.brain_messages(thread_id);
CREATE INDEX IF NOT EXISTS idx_brain_messages_parent ON public.brain_messages(parent_message_id) WHERE parent_message_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_brain_messages_created_at ON public.brain_messages(created_at DESC);

-- Conexiones polimórficas (Vital para que Lyntra recupere "los comentarios de este forecast" rápidamente)
CREATE INDEX IF NOT EXISTS idx_brain_linked_entities_target ON public.brain_linked_entities(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_brain_linked_entities_thread ON public.brain_linked_entities(thread_id) WHERE thread_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_brain_linked_entities_message ON public.brain_linked_entities(message_id) WHERE message_id IS NOT NULL;

-- Notificaciones y Menciones (Bandeja de entrada)
CREATE INDEX IF NOT EXISTS idx_brain_message_mentions_user ON public.brain_message_mentions(mentioned_user_id);
CREATE INDEX IF NOT EXISTS idx_brain_notification_events_user ON public.brain_notification_events(target_user_id);

-- Estado de Lectura
CREATE INDEX IF NOT EXISTS idx_brain_message_reads_message ON public.brain_message_reads(message_id);

-- Ordenación rápida de Threads por actividad (La bandeja principal del inbox)
CREATE INDEX IF NOT EXISTS idx_brain_threads_last_message ON public.brain_threads(last_message_at DESC NULLS LAST);
