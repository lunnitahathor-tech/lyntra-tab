-- ============================================================
-- LYNTRA OS — Chat Interno Operativo — Migración Canónica v1
-- Creado: 2026-03-22
-- ============================================================

-- ── ENUMS ────────────────────────────────────────────────────

CREATE TYPE IF NOT EXISTS "eth_conversation_type" AS ENUM (
  'channel',    -- Canal general o de equipo
  'direct',     -- Mensaje directo 1:1
  'entity'      -- Chat vinculado a un objeto de negocio
);

CREATE TYPE IF NOT EXISTS "eth_entity_type" AS ENUM (
  'invoice',
  'kanban_task',
  'document',
  'company',
  'incident',
  'bank_account',
  'forecast',
  'workflow',
  'contract',
  'expense',
  'risk'
);

CREATE TYPE IF NOT EXISTS "eth_message_type" AS ENUM (
  'text',
  'action',       -- Cambio de estado, asignación, etc.
  'attachment',
  'ai_response'   -- Generada por el Copiloto IA
);

-- ── TABLA PRINCIPAL: CONVERSACIONES ──────────────────────────

CREATE TABLE IF NOT EXISTS "eth_conversations" (
  "id"                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "company_id"           UUID NOT NULL REFERENCES "eth_companies"(id) ON DELETE CASCADE,
  "conversation_type"    "eth_conversation_type" NOT NULL DEFAULT 'channel',

  -- Vínculo a objeto de negocio (cuando type = 'entity')
  "entity_type"          "eth_entity_type",
  "entity_id"            TEXT,                 -- UUID o clave del objeto referenciado
  "entity_label"         TEXT,                 -- Nombre legible del objeto (desnormalizado para performance)

  "title"                TEXT,                 -- Nombre del canal o conversación
  "description"          TEXT,

  -- Metadatos operativos
  "created_by"           UUID REFERENCES "eth_users"(id) ON DELETE SET NULL,
  "is_archived"          BOOLEAN NOT NULL DEFAULT false,
  "is_resolved"          BOOLEAN NOT NULL DEFAULT false,
  "last_message_at"      TIMESTAMPTZ,
  "last_message_preview" TEXT,

  "created_at"           TIMESTAMPTZ DEFAULT now(),
  "updated_at"           TIMESTAMPTZ DEFAULT now()
);

-- Índices
CREATE INDEX IF NOT EXISTS "eth_conversations_company_id_idx" ON "eth_conversations"("company_id");
CREATE INDEX IF NOT EXISTS "eth_conversations_entity_idx" ON "eth_conversations"("entity_type", "entity_id");
CREATE INDEX IF NOT EXISTS "eth_conversations_type_idx" ON "eth_conversations"("conversation_type");

-- Unicidad: sólo una conversación de tipo entity por objeto (opcional pero recomendado)
CREATE UNIQUE INDEX IF NOT EXISTS "eth_conversations_entity_unique_idx"
  ON "eth_conversations"("company_id", "entity_type", "entity_id")
  WHERE "entity_id" IS NOT NULL AND "conversation_type" = 'entity';

-- ── TABLA: PARTICIPANTES ─────────────────────────────────────

CREATE TABLE IF NOT EXISTS "eth_conversation_participants" (
  "id"               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "conversation_id"  UUID NOT NULL REFERENCES "eth_conversations"(id) ON DELETE CASCADE,
  "user_id"          UUID NOT NULL REFERENCES "eth_users"(id) ON DELETE CASCADE,
  "role"             TEXT NOT NULL DEFAULT 'member',   -- 'owner', 'admin', 'member'
  "joined_at"        TIMESTAMPTZ DEFAULT now(),
  "is_muted"         BOOLEAN DEFAULT false,

  CONSTRAINT "eth_participants_unique" UNIQUE ("conversation_id", "user_id")
);

CREATE INDEX IF NOT EXISTS "eth_participants_conversation_idx" ON "eth_conversation_participants"("conversation_id");
CREATE INDEX IF NOT EXISTS "eth_participants_user_idx" ON "eth_conversation_participants"("user_id");

-- ── TABLA: MENSAJES ──────────────────────────────────────────

CREATE TABLE IF NOT EXISTS "eth_messages" (
  "id"                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "conversation_id"   UUID NOT NULL REFERENCES "eth_conversations"(id) ON DELETE CASCADE,
  "sender_id"         UUID REFERENCES "eth_users"(id) ON DELETE SET NULL,
  "message_type"      "eth_message_type" NOT NULL DEFAULT 'text',
  "body"              TEXT NOT NULL,
  "parent_id"         UUID REFERENCES "eth_messages"(id) ON DELETE SET NULL,  -- Hilos/replies

  -- Adjuntos como JSONB: [{ name, url, mime_type, size_bytes }]
  "attachments"       JSONB DEFAULT '[]'::jsonb,

  -- Metadatos de integración IA
  "metadata"          JSONB DEFAULT '{}'::jsonb,

  "is_edited"         BOOLEAN DEFAULT false,
  "is_deleted"        BOOLEAN DEFAULT false,
  "created_at"        TIMESTAMPTZ DEFAULT now(),
  "updated_at"        TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS "eth_messages_conversation_idx" ON "eth_messages"("conversation_id");
CREATE INDEX IF NOT EXISTS "eth_messages_sender_idx" ON "eth_messages"("sender_id");
CREATE INDEX IF NOT EXISTS "eth_messages_created_idx" ON "eth_messages"("created_at" DESC);

-- ── TABLA: ESTADOS DE LECTURA ────────────────────────────────

CREATE TABLE IF NOT EXISTS "eth_read_states" (
  "id"               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "conversation_id"  UUID NOT NULL REFERENCES "eth_conversations"(id) ON DELETE CASCADE,
  "user_id"          UUID NOT NULL REFERENCES "eth_users"(id) ON DELETE CASCADE,
  "last_read_at"     TIMESTAMPTZ DEFAULT now(),
  "last_message_id"  UUID REFERENCES "eth_messages"(id) ON DELETE SET NULL,

  CONSTRAINT "eth_read_states_unique" UNIQUE ("conversation_id", "user_id")
);

CREATE INDEX IF NOT EXISTS "eth_read_states_user_idx" ON "eth_read_states"("user_id");

-- ── TABLA: MENCIONES ─────────────────────────────────────────

CREATE TABLE IF NOT EXISTS "eth_message_mentions" (
  "id"              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "message_id"      UUID NOT NULL REFERENCES "eth_messages"(id) ON DELETE CASCADE,
  "mentioned_id"    UUID NOT NULL REFERENCES "eth_users"(id) ON DELETE CASCADE,
  "read_at"         TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS "eth_mentions_message_idx" ON "eth_message_mentions"("message_id");
CREATE INDEX IF NOT EXISTS "eth_mentions_mentioned_idx" ON "eth_message_mentions"("mentioned_id");

-- ── FUNCIÓN: Actualizar last_message_at en conversación ──────

CREATE OR REPLACE FUNCTION eth_update_conversation_last_message()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE "eth_conversations"
  SET
    "last_message_at" = NEW.created_at,
    "last_message_preview" = LEFT(NEW.body, 120),
    "updated_at" = now()
  WHERE "id" = NEW.conversation_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER "eth_messages_after_insert"
AFTER INSERT ON "eth_messages"
FOR EACH ROW EXECUTE FUNCTION eth_update_conversation_last_message();

-- ── COMENTARIOS ──────────────────────────────────────────────

COMMENT ON TABLE "eth_conversations" IS 'Conversaciones del Chat Interno Operativo de Lyntra. Pueden ser canales, directos o entidades vinculadas.';
COMMENT ON TABLE "eth_messages" IS 'Mensajes del chat interno. Soporta texto, adjuntos y respuestas de IA copiloto.';
COMMENT ON TABLE "eth_read_states" IS 'Estado de lectura por usuario y conversación. Base para el contador de no leídos.';
COMMENT ON TABLE "eth_conversation_participants" IS 'Participantes y roles dentro de cada conversación.';
