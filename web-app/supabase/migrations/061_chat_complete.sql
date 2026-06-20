-- ============================================================
-- LYNTRA OS — Chat Interno Operativo
-- MIGRACIÓN COMPLETA IDEMPOTENTE — Ejecutar en Supabase SQL Editor
-- 2026-03-24
-- ============================================================
-- INSTRUCCIONES:
-- 1. Abrir Supabase Dashboard → SQL Editor → New Query
-- 2. Pegar TODO este script y ejecutar
-- 3. Verificar que no hay errores en la consola
-- 4. Ejecutar las consultas de validación al final del archivo
-- ============================================================

-- ────────────────────────────────────────────────────────────
-- BLOQUE 1: TIPOS ENUM
-- ────────────────────────────────────────────────────────────

DO $$ BEGIN
  CREATE TYPE "eth_conversation_type" AS ENUM ('channel', 'direct', 'entity');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "eth_entity_type" AS ENUM (
    'invoice', 'kanban_task', 'document', 'company',
    'incident', 'bank_account', 'forecast', 'workflow',
    'contract', 'expense', 'risk'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "eth_message_type" AS ENUM ('text', 'action', 'attachment', 'ai_response');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ────────────────────────────────────────────────────────────
-- BLOQUE 2: TABLA eth_conversations
-- ────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS "eth_conversations" (
  "id"                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "company_id"           UUID NOT NULL REFERENCES "eth_companies"(id) ON DELETE CASCADE,
  "conversation_type"    "eth_conversation_type" NOT NULL DEFAULT 'channel',
  "entity_type"          "eth_entity_type",
  "entity_id"            TEXT,
  "entity_label"         TEXT,
  "title"                TEXT,
  "description"          TEXT,
  "created_by"           UUID REFERENCES "eth_users"(id) ON DELETE SET NULL,
  "is_archived"          BOOLEAN NOT NULL DEFAULT false,
  "is_resolved"          BOOLEAN NOT NULL DEFAULT false,
  "last_message_at"      TIMESTAMPTZ,
  "last_message_preview" TEXT,
  "created_at"           TIMESTAMPTZ DEFAULT now(),
  "updated_at"           TIMESTAMPTZ DEFAULT now()
);

-- Índices de soporte
CREATE INDEX IF NOT EXISTS "eth_conversations_company_id_idx"
  ON "eth_conversations"("company_id");
CREATE INDEX IF NOT EXISTS "eth_conversations_entity_idx"
  ON "eth_conversations"("entity_type", "entity_id");
CREATE INDEX IF NOT EXISTS "eth_conversations_type_idx"
  ON "eth_conversations"("conversation_type");
CREATE INDEX IF NOT EXISTS "eth_conversations_last_msg_idx"
  ON "eth_conversations"("last_message_at" DESC NULLS LAST);

-- Eliminar índice previo no robusto (si existe)
DROP INDEX IF EXISTS "eth_conversations_entity_unique_idx";

-- Índice de unicidad canónica: partial index, inmune a NULLs
CREATE UNIQUE INDEX IF NOT EXISTS "eth_conversations_entity_canonical_idx"
  ON "eth_conversations" ("company_id", "entity_type", "entity_id")
  WHERE "conversation_type" = 'entity'
    AND "entity_type" IS NOT NULL
    AND "entity_id" IS NOT NULL;

-- ────────────────────────────────────────────────────────────
-- BLOQUE 3: CHECK CONSTRAINTS DE CONSISTENCIA
-- ────────────────────────────────────────────────────────────

-- Entity-type conversations DEBEN tener entity_type y entity_id
DO $$ BEGIN
  ALTER TABLE "eth_conversations"
    ADD CONSTRAINT "eth_conv_entity_requires_fields"
    CHECK (
      (conversation_type != 'entity')
      OR (entity_type IS NOT NULL AND entity_id IS NOT NULL)
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- channel/direct NO pueden tener campos de entidad
DO $$ BEGIN
  ALTER TABLE "eth_conversations"
    ADD CONSTRAINT "eth_conv_non_entity_clean"
    CHECK (
      (conversation_type = 'entity')
      OR (entity_type IS NULL AND entity_id IS NULL)
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ────────────────────────────────────────────────────────────
-- BLOQUE 4: TABLA eth_conversation_participants
-- ────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS "eth_conversation_participants" (
  "id"               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "conversation_id"  UUID NOT NULL REFERENCES "eth_conversations"(id) ON DELETE CASCADE,
  "user_id"          UUID NOT NULL REFERENCES "eth_users"(id) ON DELETE CASCADE,
  "role"             TEXT NOT NULL DEFAULT 'member'
    CHECK (role IN ('owner', 'admin', 'member', 'watcher')),
  "joined_at"        TIMESTAMPTZ DEFAULT now(),
  "is_muted"         BOOLEAN DEFAULT false,
  CONSTRAINT "eth_participants_unique" UNIQUE ("conversation_id", "user_id")
);

CREATE INDEX IF NOT EXISTS "eth_participants_conversation_idx"
  ON "eth_conversation_participants"("conversation_id");
CREATE INDEX IF NOT EXISTS "eth_participants_user_idx"
  ON "eth_conversation_participants"("user_id");

-- ────────────────────────────────────────────────────────────
-- BLOQUE 5: TABLA eth_messages + author_type
-- ────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS "eth_messages" (
  "id"               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "conversation_id"  UUID NOT NULL REFERENCES "eth_conversations"(id) ON DELETE CASCADE,
  "sender_id"        UUID REFERENCES "eth_users"(id) ON DELETE SET NULL,
  "author_type"      TEXT NOT NULL DEFAULT 'human'
    CHECK (author_type IN ('human', 'ai', 'system')),
  "message_type"     "eth_message_type" NOT NULL DEFAULT 'text',
  "body"             TEXT NOT NULL,
  "parent_id"        UUID REFERENCES "eth_messages"(id) ON DELETE SET NULL,
  "attachments"      JSONB DEFAULT '[]'::jsonb,
  "metadata"         JSONB DEFAULT '{}'::jsonb,
  "is_edited"        BOOLEAN DEFAULT false,
  "is_deleted"       BOOLEAN DEFAULT false,
  "created_at"       TIMESTAMPTZ DEFAULT now(),
  "updated_at"       TIMESTAMPTZ DEFAULT now()
);

-- Añadir author_type si la tabla ya existía sin ella
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'eth_messages' AND column_name = 'author_type'
  ) THEN
    ALTER TABLE "eth_messages"
      ADD COLUMN "author_type" TEXT NOT NULL DEFAULT 'human'
      CHECK (author_type IN ('human', 'ai', 'system'));
  END IF;
END $$;

-- Índices de mensajes
CREATE INDEX IF NOT EXISTS "eth_messages_conversation_idx"
  ON "eth_messages"("conversation_id");
CREATE INDEX IF NOT EXISTS "eth_messages_sender_idx"
  ON "eth_messages"("sender_id");
CREATE INDEX IF NOT EXISTS "eth_messages_created_idx"
  ON "eth_messages"("created_at" DESC);

-- Índice de soporte para eth_get_unread_count
CREATE INDEX IF NOT EXISTS "eth_messages_unread_idx"
  ON "eth_messages" ("conversation_id", "created_at", "sender_id")
  WHERE "is_deleted" = false;

-- Corregir registros históricos donde author_type puede ser incorrecto
UPDATE "eth_messages"
  SET "author_type" = 'ai'
  WHERE "sender_id" IS NULL
    AND "message_type" = 'ai_response'
    AND "author_type" = 'human';

UPDATE "eth_messages"
  SET "author_type" = 'system'
  WHERE "sender_id" IS NULL
    AND "message_type" = 'action'
    AND "author_type" = 'human';

COMMENT ON COLUMN "eth_messages"."author_type"
  IS 'Origen del mensaje: human (usuario), ai (Lyntra Brain), system (automatización).';

-- ────────────────────────────────────────────────────────────
-- BLOQUE 6: TABLA eth_read_states
-- ────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS "eth_read_states" (
  "id"                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "conversation_id"       UUID NOT NULL REFERENCES "eth_conversations"(id) ON DELETE CASCADE,
  "user_id"               UUID NOT NULL REFERENCES "eth_users"(id) ON DELETE CASCADE,
  "last_read_at"          TIMESTAMPTZ DEFAULT now(),
  "last_read_message_id"  UUID REFERENCES "eth_messages"(id) ON DELETE SET NULL,
  CONSTRAINT "eth_read_states_unique" UNIQUE ("conversation_id", "user_id")
);

-- Si la tabla ya existía con last_message_id, renombrar
DO $$ BEGIN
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

CREATE INDEX IF NOT EXISTS "eth_read_states_user_idx"
  ON "eth_read_states"("user_id");

-- ────────────────────────────────────────────────────────────
-- BLOQUE 7: TABLA eth_message_mentions
-- ────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS "eth_message_mentions" (
  "id"           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "message_id"   UUID NOT NULL REFERENCES "eth_messages"(id) ON DELETE CASCADE,
  "mentioned_id" UUID NOT NULL REFERENCES "eth_users"(id) ON DELETE CASCADE,
  "read_at"      TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS "eth_mentions_message_idx"
  ON "eth_message_mentions"("message_id");
CREATE INDEX IF NOT EXISTS "eth_mentions_mentioned_idx"
  ON "eth_message_mentions"("mentioned_id");

-- ────────────────────────────────────────────────────────────
-- BLOQUE 8: FUNCIONES Y TRIGGERS
-- ────────────────────────────────────────────────────────────

-- 8a. Actualizar last_message_at al insertar mensaje
CREATE OR REPLACE FUNCTION eth_update_conversation_last_message()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE "eth_conversations"
  SET
    "last_message_at"      = NEW.created_at,
    "last_message_preview" = LEFT(NEW.body, 120),
    "updated_at"           = now()
  WHERE "id" = NEW.conversation_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS "eth_messages_after_insert" ON "eth_messages";
CREATE TRIGGER "eth_messages_after_insert"
  AFTER INSERT ON "eth_messages"
  FOR EACH ROW EXECUTE FUNCTION eth_update_conversation_last_message();

-- 8b. Auto-set author_type antes de insertar mensaje
CREATE OR REPLACE FUNCTION eth_set_author_type()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.sender_id IS NULL THEN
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
  FOR EACH ROW EXECUTE FUNCTION eth_set_author_type();

-- 8c. Función canónica de unread count (usa cursor de mensaje)
CREATE OR REPLACE FUNCTION eth_get_unread_count(
  p_conversation_id UUID,
  p_user_id         UUID
)
RETURNS INTEGER
LANGUAGE sql
STABLE
AS $$
  SELECT COUNT(*)::INTEGER
  FROM "eth_messages" m
  WHERE m.conversation_id = p_conversation_id
    AND m.is_deleted       = false
    AND m.author_type      = 'human'
    AND m.sender_id       != p_user_id
    AND m.created_at > COALESCE(
      (SELECT msg.created_at
       FROM "eth_messages"    msg
       JOIN "eth_read_states" rs
         ON rs.last_read_message_id = msg.id
        AND rs.conversation_id      = p_conversation_id
        AND rs.user_id              = p_user_id
       LIMIT 1
      ),
      '1970-01-01'::TIMESTAMPTZ
    )
$$;

COMMENT ON FUNCTION eth_get_unread_count IS
  'Mensajes humanos no leídos en una conversación para un usuario dado.
   Usa last_read_message_id como cursor (inmune a skew de timestamps).
   Excluye mensajes propios, IA y sistema.';

-- ────────────────────────────────────────────────────────────
-- BLOQUE 9: ROW LEVEL SECURITY
-- ────────────────────────────────────────────────────────────

-- ── 9a. eth_conversations ──────────────────────────────────

ALTER TABLE "eth_conversations" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "eth_conv_select_participant"      ON "eth_conversations";
DROP POLICY IF EXISTS "eth_conv_insert_authenticated"    ON "eth_conversations";
DROP POLICY IF EXISTS "eth_conv_update_owner_or_admin"   ON "eth_conversations";
DROP POLICY IF EXISTS "eth_conv_delete_owner"            ON "eth_conversations";

CREATE POLICY "eth_conv_select_participant"
  ON "eth_conversations" FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM "eth_conversation_participants" p
      WHERE p.conversation_id = id AND p.user_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM "eth_users" u
      WHERE u.id = auth.uid() AND u.security_level >= 9
    )
  );

CREATE POLICY "eth_conv_insert_authenticated"
  ON "eth_conversations" FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "eth_conv_update_owner_or_admin"
  ON "eth_conversations" FOR UPDATE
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

CREATE POLICY "eth_conv_delete_owner"
  ON "eth_conversations" FOR DELETE
  USING (
    created_by = auth.uid()
    OR EXISTS (
      SELECT 1 FROM "eth_users" u
      WHERE u.id = auth.uid() AND u.security_level >= 9
    )
  );

-- ── 9b. eth_messages ───────────────────────────────────────

ALTER TABLE "eth_messages" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "eth_msg_select_participant"   ON "eth_messages";
DROP POLICY IF EXISTS "eth_msg_insert_participant"   ON "eth_messages";
DROP POLICY IF EXISTS "eth_msg_update_own"           ON "eth_messages";

CREATE POLICY "eth_msg_select_participant"
  ON "eth_messages" FOR SELECT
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
  ON "eth_messages" FOR INSERT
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

CREATE POLICY "eth_msg_update_own"
  ON "eth_messages" FOR UPDATE
  USING (
    sender_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM "eth_users" u
      WHERE u.id = auth.uid() AND u.security_level >= 9
    )
  );

-- ── 9c. eth_read_states ─────────────────────────────────────

ALTER TABLE "eth_read_states" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "eth_readstate_own"       ON "eth_read_states";
DROP POLICY IF EXISTS "eth_readstate_superadmin" ON "eth_read_states";

CREATE POLICY "eth_readstate_own"
  ON "eth_read_states" FOR ALL
  USING    (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "eth_readstate_superadmin"
  ON "eth_read_states" FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM "eth_users" u
      WHERE u.id = auth.uid() AND u.security_level >= 9
    )
  );

-- ── 9d. eth_conversation_participants ───────────────────────

ALTER TABLE "eth_conversation_participants" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "eth_participants_select" ON "eth_conversation_participants";
DROP POLICY IF EXISTS "eth_participants_insert" ON "eth_conversation_participants";
DROP POLICY IF EXISTS "eth_participants_delete" ON "eth_conversation_participants";

CREATE POLICY "eth_participants_select"
  ON "eth_conversation_participants" FOR SELECT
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
  ON "eth_conversation_participants" FOR INSERT
  WITH CHECK (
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
    -- Permitir auto-inserción al crear (primera fila de la conversación)
    OR NOT EXISTS (
      SELECT 1 FROM "eth_conversation_participants" p
      WHERE p.conversation_id = eth_conversation_participants.conversation_id
    )
  );

CREATE POLICY "eth_participants_delete"
  ON "eth_conversation_participants" FOR DELETE
  USING (
    user_id = auth.uid()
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

-- ── 9e. eth_message_mentions ────────────────────────────────

ALTER TABLE "eth_message_mentions" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "eth_mentions_select"      ON "eth_message_mentions";
DROP POLICY IF EXISTS "eth_mentions_update_own"  ON "eth_message_mentions";

CREATE POLICY "eth_mentions_select"
  ON "eth_message_mentions" FOR SELECT
  USING (
    mentioned_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM "eth_messages" m
      JOIN "eth_conversation_participants" p
        ON p.conversation_id = m.conversation_id
      WHERE m.id = eth_message_mentions.message_id
        AND p.user_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM "eth_users" u
      WHERE u.id = auth.uid() AND u.security_level >= 9
    )
  );

CREATE POLICY "eth_mentions_update_own"
  ON "eth_message_mentions" FOR UPDATE
  USING (mentioned_id = auth.uid())
  WITH CHECK (mentioned_id = auth.uid());

-- ────────────────────────────────────────────────────────────
-- BLOQUE 10: COMENTARIOS FINALES
-- ────────────────────────────────────────────────────────────

COMMENT ON TABLE "eth_conversations"
  IS 'Conversaciones del Chat Interno Operativo. Tipos: channel, direct, entity.';
COMMENT ON TABLE "eth_messages"
  IS 'Mensajes. author_type discrimina human/ai/system. is_deleted = soft delete.';
COMMENT ON TABLE "eth_read_states"
  IS 'Cursor de lectura por usuario. last_read_message_id es más estable que timestamp.';
COMMENT ON TABLE "eth_conversation_participants"
  IS 'Participantes y roles. Roles: owner, admin, member, watcher.';
COMMENT ON TABLE "eth_message_mentions"
  IS 'Menciones @usuario extraídas del cuerpo del mensaje.';

COMMENT ON CONSTRAINT "eth_conv_entity_requires_fields" ON "eth_conversations"
  IS 'Conversaciones entity DEBEN tener entity_type y entity_id. Sin huecos.';
COMMENT ON CONSTRAINT "eth_conv_non_entity_clean" ON "eth_conversations"
  IS 'channel y direct NO pueden tener campos de entidad.';
COMMENT ON INDEX "eth_conversations_entity_canonical_idx"
  IS 'Una única conversación canónica por objeto de negocio dentro de la misma empresa.';

-- ============================================================
-- BLOQUE 11: CONSULTAS DE VALIDACIÓN (ejecutar después)
-- ============================================================
-- Descomenta y ejecuta bloque a bloque para validar la migración

/*
-- 11.1 Verificar tablas creadas
SELECT table_name, pg_size_pretty(pg_total_relation_size(quote_ident(table_name)))
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name LIKE 'eth_%'
  AND table_name IN (
    'eth_conversations', 'eth_messages', 'eth_read_states',
    'eth_conversation_participants', 'eth_message_mentions'
  )
ORDER BY table_name;

-- 11.2 Verificar columnas críticas de eth_messages
SELECT column_name, data_type, column_default, is_nullable
FROM information_schema.columns
WHERE table_name = 'eth_messages'
  AND column_name IN ('id', 'sender_id', 'author_type', 'message_type', 'body', 'is_deleted')
ORDER BY ordinal_position;

-- 11.3 Verificar columna last_read_message_id en eth_read_states
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_name = 'eth_read_states';

-- 11.4 Verificar CHECK constraints
SELECT conname, pg_get_constraintdef(oid)
FROM pg_constraint
WHERE conrelid = 'eth_conversations'::regclass
  AND contype = 'c';

-- 11.5 Verificar índices (incluyendo el parcial canónico)
SELECT indexname, indexdef
FROM pg_indexes
WHERE tablename IN (
  'eth_conversations', 'eth_messages',
  'eth_read_states', 'eth_conversation_participants'
)
ORDER BY tablename, indexname;

-- 11.6 Verificar RLS activado
SELECT tablename, rowsecurity
FROM pg_tables
WHERE tablename IN (
  'eth_conversations', 'eth_messages', 'eth_read_states',
  'eth_conversation_participants', 'eth_message_mentions'
);

-- 11.7 Verificar políticas RLS
SELECT tablename, policyname, cmd, qual
FROM pg_policies
WHERE tablename LIKE 'eth_%'
ORDER BY tablename, policyname;

-- 11.8 Verificar triggers
SELECT trigger_name, event_manipulation, event_object_table, action_timing
FROM information_schema.triggers
WHERE event_object_table LIKE 'eth_%'
ORDER BY event_object_table, trigger_name;

-- 11.9 Verificar función eth_get_unread_count
SELECT routine_name, routine_type
FROM information_schema.routines
WHERE routine_name IN ('eth_get_unread_count', 'eth_set_author_type', 'eth_update_conversation_last_message');

-- 11.10 TEST: crear una conversación entity y verificar unicidad
-- (Requiere un company_id y user_id reales de tu BD)
-- INSERT INTO eth_conversations (company_id, conversation_type, entity_type, entity_id, entity_label, created_by)
-- VALUES (
--   '<TU_COMPANY_ID>',
--   'entity',
--   'invoice',
--   'INV-TEST-001',
--   'Factura de prueba',
--   '<TU_USER_ID>'
-- );
-- -- Segunda inserción debe fallar con constraint violation:
-- INSERT INTO eth_conversations (company_id, conversation_type, entity_type, entity_id, entity_label, created_by)
-- VALUES (
--   '<TU_COMPANY_ID>',
--   'entity',
--   'invoice',
--   'INV-TEST-001',
--   'Factura de prueba (duplicada)',
--   '<TU_USER_ID>'
-- );

-- 11.11 TEST: intentar insertar channel CON entity_type (debe fallar con CHECK)
-- INSERT INTO eth_conversations (company_id, conversation_type, entity_type, entity_id)
-- VALUES ('<TU_COMPANY_ID>', 'channel', 'invoice', 'INV-001');

-- 11.12 TEST: función unread
-- SELECT eth_get_unread_count('<CONV_ID>', '<USER_ID>');
*/
