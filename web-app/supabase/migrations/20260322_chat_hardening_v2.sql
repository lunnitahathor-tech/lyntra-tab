-- ============================================================
-- LYNTRA OS — Chat Interno Operativo — Hardening Canónico v2
-- 2026-03-22
-- Aplicar DESPUÉS de 20260322_chat_canonical_v1.sql
-- ============================================================

-- ── 1. DROPPEAR ÍNDICE DE UNICIDAD INICIAL (puede tener huecos con NULL) ───

DROP INDEX IF EXISTS "eth_conversations_entity_unique_idx";

-- ── 2. UNICIDAD CANÓNICA ROBUSTA (índice parcial, inmune a NULL) ────────────
-- Solo aplica cuando conversation_type = 'entity'.
-- Los canales y directos quedan sin restricción de unicidad entre sí.
-- COALESCE no aplica aquí: si entity_id o entity_type son NULL en tipo entity,
-- se bloqueará por el CHECK constraint siguiente.

CREATE UNIQUE INDEX "eth_conversations_entity_canonical_idx"
  ON "eth_conversations" ("company_id", "entity_type", "entity_id")
  WHERE "conversation_type" = 'entity'
    AND "entity_type" IS NOT NULL
    AND "entity_id" IS NOT NULL;

-- ── 3. CHECK CONSTRAINTS DE CONSISTENCIA POR TIPO ───────────────────────────

-- 3a. Si conversation_type = 'entity', entidad ES obligatoria
ALTER TABLE "eth_conversations"
  ADD CONSTRAINT "eth_conv_entity_requires_fields"
  CHECK (
    (conversation_type != 'entity')
    OR (entity_type IS NOT NULL AND entity_id IS NOT NULL)
  );

-- 3b. Si conversation_type = 'channel' o 'direct', entidad debe ser NULL
ALTER TABLE "eth_conversations"
  ADD CONSTRAINT "eth_conv_non_entity_clean"
  CHECK (
    (conversation_type = 'entity')
    OR (entity_type IS NULL AND entity_id IS NULL)
  );

-- 3c. company_id nunca puede ser NULL
ALTER TABLE "eth_conversations"
  ALTER COLUMN "company_id" SET NOT NULL;

-- ── 4. AÑADIR COLUMNA author_type PARA ORIGEN EXPLÍCITO DEL MENSAJE ─────────

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'eth_messages' AND column_name = 'author_type'
  ) THEN
    ALTER TABLE "eth_messages"
      ADD COLUMN "author_type" TEXT NOT NULL DEFAULT 'human'
      CHECK (author_type IN ('human', 'ai', 'system'));
  END IF;
END $$;

-- Actualizar registros existentes donde sender_id IS NULL → era IA
UPDATE "eth_messages"
  SET "author_type" = 'ai'
  WHERE "sender_id" IS NULL AND "message_type" = 'ai_response';

UPDATE "eth_messages"
  SET "author_type" = 'system'
  WHERE "sender_id" IS NULL AND "message_type" = 'action' AND "author_type" = 'human';

COMMENT ON COLUMN "eth_messages"."author_type" IS 'Origen explícito del mensaje: human (usuario), ai (copiloto Lyntra Brain), system (evento automático del sistema).';

-- ── 5. MEJORAR MODELO DE READ_STATES ────────────────────────────────────────

-- Renombrar last_message_id → last_read_message_id si existe como last_message_id
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'eth_read_states' AND column_name = 'last_message_id'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'eth_read_states' AND column_name = 'last_read_message_id'
  ) THEN
    ALTER TABLE "eth_read_states"
      RENAME COLUMN "last_message_id" TO "last_read_message_id";
  END IF;
END $$;

-- Añadir índice de soporte para cálculo de unread
CREATE INDEX IF NOT EXISTS "eth_messages_unread_idx"
  ON "eth_messages" ("conversation_id", "created_at", "sender_id")
  WHERE "is_deleted" = false;

-- ── 6. ROW LEVEL SECURITY ────────────────────────────────────────────────────
-- Principio: API layer + DB layer = defensa en profundidad.
-- Se usa auth.uid() de Supabase Auth como identificador base.
-- SuperAdmin (security_level >= 9) tiene visión total. Se implementa
-- via tabla eth_users consultada en la política.

-- ── 6a. eth_conversations ──

ALTER TABLE "eth_conversations" ENABLE ROW LEVEL SECURITY;

-- SELECT: usuario es participante O es superadmin
CREATE POLICY "eth_conv_select_participant"
  ON "eth_conversations"
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM "eth_conversation_participants" p
      WHERE p.conversation_id = id
        AND p.user_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM "eth_users" u
      WHERE u.id = auth.uid()
        AND u.security_level >= 9
    )
  );

-- INSERT: cualquier usuario autenticado puede crear
CREATE POLICY "eth_conv_insert_authenticated"
  ON "eth_conversations"
  FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

-- UPDATE: solo el creador, o admin de la conversación, o superadmin
CREATE POLICY "eth_conv_update_owner_or_admin"
  ON "eth_conversations"
  FOR UPDATE
  USING (
    created_by = auth.uid()
    OR EXISTS (
      SELECT 1 FROM "eth_conversation_participants" p
      WHERE p.conversation_id = id
        AND p.user_id = auth.uid()
        AND p.role IN ('owner', 'admin')
    )
    OR EXISTS (
      SELECT 1 FROM "eth_users" u
      WHERE u.id = auth.uid() AND u.security_level >= 9
    )
  );

-- DELETE: solo creador o superadmin
CREATE POLICY "eth_conv_delete_owner"
  ON "eth_conversations"
  FOR DELETE
  USING (
    created_by = auth.uid()
    OR EXISTS (
      SELECT 1 FROM "eth_users" u
      WHERE u.id = auth.uid() AND u.security_level >= 9
    )
  );

-- ── 6b. eth_messages ──

ALTER TABLE "eth_messages" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "eth_msg_select_participant"
  ON "eth_messages"
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM "eth_conversation_participants" p
      WHERE p.conversation_id = eth_messages.conversation_id
        AND p.user_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM "eth_users" u
      WHERE u.id = auth.uid() AND u.security_level >= 9
    )
  );

CREATE POLICY "eth_msg_insert_participant"
  ON "eth_messages"
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM "eth_conversation_participants" p
      WHERE p.conversation_id = eth_messages.conversation_id
        AND p.user_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM "eth_users" u
      WHERE u.id = auth.uid() AND u.security_level >= 9
    )
  );

-- Solo el autor puede editar (soft-delete o edición de cuerpo)
CREATE POLICY "eth_msg_update_own"
  ON "eth_messages"
  FOR UPDATE
  USING (
    sender_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM "eth_users" u
      WHERE u.id = auth.uid() AND u.security_level >= 9
    )
  );

-- ── 6c. eth_read_states ──

ALTER TABLE "eth_read_states" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "eth_readstate_own"
  ON "eth_read_states"
  FOR ALL
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- SuperAdmin puede ver todos los read_states (para soporte)
CREATE POLICY "eth_readstate_superadmin"
  ON "eth_read_states"
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM "eth_users" u
      WHERE u.id = auth.uid() AND u.security_level >= 9
    )
  );

-- ── 6d. eth_conversation_participants ──

ALTER TABLE "eth_conversation_participants" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "eth_participants_select"
  ON "eth_conversation_participants"
  FOR SELECT
  USING (
    user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM "eth_conversation_participants" p2
      WHERE p2.conversation_id = eth_conversation_participants.conversation_id
        AND p2.user_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM "eth_users" u
      WHERE u.id = auth.uid() AND u.security_level >= 9
    )
  );

CREATE POLICY "eth_participants_insert"
  ON "eth_conversation_participants"
  FOR INSERT
  WITH CHECK (
    -- Solo owner/admin de la conversación pueden añadir participantes
    EXISTS (
      SELECT 1 FROM "eth_conversation_participants" p
      WHERE p.conversation_id = eth_conversation_participants.conversation_id
        AND p.user_id = auth.uid()
        AND p.role IN ('owner', 'admin')
    )
    OR EXISTS (
      SELECT 1 FROM "eth_users" u
      WHERE u.id = auth.uid() AND u.security_level >= 9
    )
  );

CREATE POLICY "eth_participants_delete"
  ON "eth_conversation_participants"
  FOR DELETE
  USING (
    -- Uno puede salir de una conversación (su propia fila)
    user_id = auth.uid()
    -- Admin puede eliminar otros participantes
    OR EXISTS (
      SELECT 1 FROM "eth_conversation_participants" p
      WHERE p.conversation_id = eth_conversation_participants.conversation_id
        AND p.user_id = auth.uid()
        AND p.role IN ('owner', 'admin')
    )
    OR EXISTS (
      SELECT 1 FROM "eth_users" u
      WHERE u.id = auth.uid() AND u.security_level >= 9
    )
  );

-- ── 6e. eth_message_mentions ──

ALTER TABLE "eth_message_mentions" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "eth_mentions_select"
  ON "eth_message_mentions"
  FOR SELECT
  USING (
    mentioned_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM "eth_messages" m
      JOIN "eth_conversation_participants" p ON p.conversation_id = m.conversation_id
      WHERE m.id = eth_message_mentions.message_id
        AND p.user_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM "eth_users" u
      WHERE u.id = auth.uid() AND u.security_level >= 9
    )
  );

CREATE POLICY "eth_mentions_update_own"
  ON "eth_message_mentions"
  FOR UPDATE
  USING (mentioned_id = auth.uid())
  WITH CHECK (mentioned_id = auth.uid());

-- ── 7. FUNCIÓN AUXILIAR: obtener unread_count eficientemente ────────────────

CREATE OR REPLACE FUNCTION eth_get_unread_count(
  p_conversation_id UUID,
  p_user_id UUID
)
RETURNS INTEGER
LANGUAGE sql
STABLE
AS $$
  SELECT COUNT(*)::INTEGER
  FROM eth_messages m
  LEFT JOIN eth_read_states rs
    ON rs.conversation_id = p_conversation_id
    AND rs.user_id = p_user_id
  WHERE m.conversation_id = p_conversation_id
    AND m.is_deleted = false
    AND m.author_type = 'human'
    AND m.sender_id != p_user_id
    AND (
      rs.last_read_message_id IS NULL
      OR m.created_at > (
        SELECT created_at FROM eth_messages WHERE id = rs.last_read_message_id
      )
    )
$$;

COMMENT ON FUNCTION eth_get_unread_count IS
  'Calcula mensajes no leídos por usuario en una conversación.
   Usa last_read_message_id como cursor (más estable que timestamp).
   Excluye mensajes propios y mensajes de IA/sistema.';

-- ── 8. TRIGGER: auto-set author_type en INSERT ──────────────────────────────

CREATE OR REPLACE FUNCTION eth_set_author_type()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.sender_id IS NULL THEN
    -- IA o sistema: el message_type determina el origen
    IF NEW.message_type = 'ai_response' THEN
      NEW.author_type := 'ai';
    ELSE
      NEW.author_type := 'system';
    END IF;
  ELSE
    NEW.author_type := 'human';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS "eth_messages_set_author_type" ON "eth_messages";

CREATE TRIGGER "eth_messages_set_author_type"
  BEFORE INSERT ON "eth_messages"
  FOR EACH ROW
  EXECUTE FUNCTION eth_set_author_type();

-- ── 9. COMENTARIOS FINALES ──────────────────────────────────────────────────

COMMENT ON CONSTRAINT "eth_conv_entity_requires_fields" ON "eth_conversations"
  IS 'Las conversaciones de tipo entity DEBEN tener entity_type y entity_id. Sin huecos.';

COMMENT ON CONSTRAINT "eth_conv_non_entity_clean"  ON "eth_conversations"
  IS 'Las conversaciones de tipo channel y direct NO pueden tener entity_type ni entity_id.';

COMMENT ON INDEX "eth_conversations_entity_canonical_idx"
  IS 'Garantiza una única conversación canónica por objeto de negocio dentro de la misma empresa. Inmune a NULLs por ser índice parcial con WHERE.';
