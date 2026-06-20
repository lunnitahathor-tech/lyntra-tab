-- =============================================================================
-- LYNTRA OS — 17.0 "COMMANDS + GLOBAL CHAT BRAIN" (SUPABASE / POSTGRES)
-- Infra SQL para:
--  - Chat Global multi-tenant (company_id) + menciones + adjuntos
--  - Búsqueda /commands unificada sobre: public.tasks, public.bank_entries,
--    public.eth_company_documents (aislada por company_id)
--  - Time tracking (play/pause) por tarea (intercompany-ready)
--  - Hooks para "DONE => autosync intercompany_ops"
--
-- REQUIERE (ya existente en tu stack):
--  - public.eth_companies(id uuid)
--  - public.eth_users(id uuid)  (o auth.users; aquí usamos auth.uid())
--  - public.eth_user_companies(user_id uuid, company_id uuid, ...)
--  - public.eth_has_company_access(p_company_id uuid) RETURNS boolean
--
-- NOTA: UI (sonidos, parpadeo, mini-preview PDF) se hace en frontend.
-- =============================================================================

BEGIN;

SELECT pg_advisory_xact_lock(hashtext('lyntra:ddl:17:commands-chat'));

SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '120s';
SET LOCAL search_path = public;

-- ---------------------------------------------------------------------------
-- 0) EXTENSIONES (best-effort)
-- ---------------------------------------------------------------------------
DO $$
BEGIN
  BEGIN
    CREATE EXTENSION IF NOT EXISTS "pgcrypto";
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;

  BEGIN
    CREATE EXTENSION IF NOT EXISTS "pg_trgm";
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;
END $$;

-- ---------------------------------------------------------------------------
-- 1) HELPERS
-- ---------------------------------------------------------------------------

-- 1.1) UTC now (idempotente)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_proc p
    JOIN pg_namespace n ON n.oid=p.pronamespace
    WHERE n.nspname='public' AND p.proname='eth_now_utc'
  ) THEN
    EXECUTE $fn$
      CREATE FUNCTION public.eth_now_utc()
      RETURNS timestamptz
      LANGUAGE sql
      STABLE
      AS $sql$
        SELECT timezone('utc'::text, now());
      $sql$;
    $fn$;
  END IF;
END $$;

-- 1.2) updated_at trigger helper (si ya lo tienes, no lo pisa)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_proc p
    JOIN pg_namespace n ON n.oid=p.pronamespace
    WHERE n.nspname='public' AND p.proname='eth_set_updated_at'
  ) THEN
    EXECUTE $fn$
      CREATE FUNCTION public.eth_set_updated_at()
      RETURNS trigger
      LANGUAGE plpgsql
      AS $plpgsql$
      BEGIN
        NEW.updated_at := public.eth_now_utc();
        RETURN NEW;
      END;
      $plpgsql$;
    $fn$;
  END IF;
END $$;

-- 1.3) Normalizador para búsqueda
CREATE OR REPLACE FUNCTION public.eth_norm_q(p_text text)
RETURNS text
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT regexp_replace(lower(trim(coalesce(p_text,''))), '\s+', ' ', 'g');
$$;

-- ---------------------------------------------------------------------------
-- 2) CHAT GLOBAL (company-scoped)
-- ---------------------------------------------------------------------------

-- 2.1) Threads (canales / DMs / contexto)
CREATE TABLE IF NOT EXISTS public.eth_chat_threads (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id         uuid NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,

  -- Tipos: GLOBAL, CHANNEL, TASK, BANK_ENTRY, DOCUMENT, DM
  thread_type        text NOT NULL DEFAULT 'GLOBAL',
  title              text NULL,

  -- Contexto opcional (para anclar el chat a una entidad)
  context_table      text NULL,        -- e.g. 'tasks' | 'bank_entries' | 'eth_company_documents'
  context_id         uuid NULL,

  is_archived        boolean NOT NULL DEFAULT false,

  created_by         uuid NULL,        -- auth.uid()
  created_at         timestamptz NOT NULL DEFAULT public.eth_now_utc(),
  updated_at         timestamptz NOT NULL DEFAULT public.eth_now_utc()
);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgname = 'trg_eth_chat_threads_set_updated_at'
  ) THEN
    CREATE TRIGGER trg_eth_chat_threads_set_updated_at
    BEFORE UPDATE ON public.eth_chat_threads
    FOR EACH ROW
    EXECUTE FUNCTION public.eth_set_updated_at();
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS eth_chat_threads_company_idx
  ON public.eth_chat_threads(company_id);

CREATE INDEX IF NOT EXISTS eth_chat_threads_context_idx
  ON public.eth_chat_threads(company_id, context_table, context_id);

-- 2.2) Mensajes
CREATE TABLE IF NOT EXISTS public.eth_chat_messages (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id         uuid NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
  thread_id          uuid NOT NULL REFERENCES public.eth_chat_threads(id) ON DELETE CASCADE,

  sender_id          uuid NULL, -- auth.uid()
  body               text NOT NULL,

  -- Para UI: reply/quote, status, etc.
  reply_to_id        uuid NULL REFERENCES public.eth_chat_messages(id) ON DELETE SET NULL,

  -- Búsqueda full-text (multi-idioma simple)
  body_tsv           tsvector GENERATED ALWAYS AS (
    to_tsvector('simple', public.eth_norm_q(body))
  ) STORED,

  created_at         timestamptz NOT NULL DEFAULT public.eth_now_utc(),
  updated_at         timestamptz NOT NULL DEFAULT public.eth_now_utc()
);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgname = 'trg_eth_chat_messages_set_updated_at'
  ) THEN
    CREATE TRIGGER trg_eth_chat_messages_set_updated_at
    BEFORE UPDATE ON public.eth_chat_messages
    FOR EACH ROW
    EXECUTE FUNCTION public.eth_set_updated_at();
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS eth_chat_messages_thread_idx
  ON public.eth_chat_messages(thread_id, created_at DESC);

CREATE INDEX IF NOT EXISTS eth_chat_messages_company_idx
  ON public.eth_chat_messages(company_id, created_at DESC);

CREATE INDEX IF NOT EXISTS eth_chat_messages_tsv_gin
  ON public.eth_chat_messages USING gin(body_tsv);

-- 2.3) Menciones (@usuario)
CREATE TABLE IF NOT EXISTS public.eth_chat_mentions (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id         uuid NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
  message_id         uuid NOT NULL REFERENCES public.eth_chat_messages(id) ON DELETE CASCADE,
  mentioned_user_id  uuid NOT NULL, -- auth.uid() del receptor

  is_read            boolean NOT NULL DEFAULT false,
  created_at         timestamptz NOT NULL DEFAULT public.eth_now_utc()
);

CREATE INDEX IF NOT EXISTS eth_chat_mentions_user_idx
  ON public.eth_chat_mentions(mentioned_user_id, is_read, created_at DESC);

-- 2.4) Adjuntos (PDF / imagen / link / referencia a entidad)
CREATE TABLE IF NOT EXISTS public.eth_chat_attachments (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id         uuid NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
  message_id         uuid NOT NULL REFERENCES public.eth_chat_messages(id) ON DELETE CASCADE,

  -- Tipo: 'DOCUMENT' | 'BANK_ENTRY' | 'TASK' | 'FILE' | 'LINK'
  attachment_type    text NOT NULL,

  -- Referencias (si aplica)
  ref_table          text NULL,
  ref_id             uuid NULL,

  -- Para FILE/LINK
  file_name          text NULL,
  mime_type          text NULL,
  file_size_bytes    bigint NULL,
  storage_bucket     text NULL,
  storage_path       text NULL,
  url                text NULL,

  -- Para mini-preview (PDF thumbnail) => lo genera tu pipeline/storage y lo pinta la UI
  preview_url        text NULL,

  created_at         timestamptz NOT NULL DEFAULT public.eth_now_utc()
);

CREATE INDEX IF NOT EXISTS eth_chat_attachments_msg_idx
  ON public.eth_chat_attachments(message_id);

-- ---------------------------------------------------------------------------
-- 3) RLS (AISLAMIENTO SRE POR company_id)
-- ---------------------------------------------------------------------------

-- Helper: membership en empresa
CREATE OR REPLACE FUNCTION public.eth_is_member_of_company(p_company_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.eth_user_companies uco
    WHERE uco.company_id = p_company_id
      AND uco.user_id = auth.uid()
      AND COALESCE(uco.is_active, true) = true
  );
$$;

-- Threads
ALTER TABLE public.eth_chat_threads ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS eth_chat_threads_select ON public.eth_chat_threads;
CREATE POLICY eth_chat_threads_select
ON public.eth_chat_threads
FOR SELECT
USING (public.eth_is_member_of_company(company_id));

DROP POLICY IF EXISTS eth_chat_threads_insert ON public.eth_chat_threads;
CREATE POLICY eth_chat_threads_insert
ON public.eth_chat_threads
FOR INSERT
WITH CHECK (public.eth_is_member_of_company(company_id));

DROP POLICY IF EXISTS eth_chat_threads_update ON public.eth_chat_threads;
CREATE POLICY eth_chat_threads_update
ON public.eth_chat_threads
FOR UPDATE
USING (public.eth_is_member_of_company(company_id))
WITH CHECK (public.eth_is_member_of_company(company_id));

DROP POLICY IF EXISTS eth_chat_threads_delete ON public.eth_chat_threads;
CREATE POLICY eth_chat_threads_delete
ON public.eth_chat_threads
FOR DELETE
USING (public.eth_is_member_of_company(company_id));

-- Messages
ALTER TABLE public.eth_chat_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS eth_chat_messages_select ON public.eth_chat_messages;
CREATE POLICY eth_chat_messages_select
ON public.eth_chat_messages
FOR SELECT
USING (public.eth_is_member_of_company(company_id));

DROP POLICY IF EXISTS eth_chat_messages_insert ON public.eth_chat_messages;
CREATE POLICY eth_chat_messages_insert
ON public.eth_chat_messages
FOR INSERT
WITH CHECK (public.eth_is_member_of_company(company_id));

DROP POLICY IF EXISTS eth_chat_messages_update ON public.eth_chat_messages;
CREATE POLICY eth_chat_messages_update
ON public.eth_chat_messages
FOR UPDATE
USING (
  public.eth_is_member_of_company(company_id)
  AND sender_id = auth.uid()
)
WITH CHECK (public.eth_is_member_of_company(company_id));

DROP POLICY IF EXISTS eth_chat_messages_delete ON public.eth_chat_messages;
CREATE POLICY eth_chat_messages_delete
ON public.eth_chat_messages
FOR DELETE
USING (
  public.eth_is_member_of_company(company_id)
  AND sender_id = auth.uid()
);

-- Mentions
ALTER TABLE public.eth_chat_mentions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS eth_chat_mentions_select ON public.eth_chat_mentions;
CREATE POLICY eth_chat_mentions_select
ON public.eth_chat_mentions
FOR SELECT
USING (
  public.eth_is_member_of_company(company_id)
  AND mentioned_user_id = auth.uid()
);

DROP POLICY IF EXISTS eth_chat_mentions_insert ON public.eth_chat_mentions;
CREATE POLICY eth_chat_mentions_insert
ON public.eth_chat_mentions
FOR INSERT
WITH CHECK (public.eth_is_member_of_company(company_id));

DROP POLICY IF EXISTS eth_chat_mentions_update ON public.eth_chat_mentions;
CREATE POLICY eth_chat_mentions_update
ON public.eth_chat_mentions
FOR UPDATE
USING (
  public.eth_is_member_of_company(company_id)
  AND mentioned_user_id = auth.uid()
)
WITH CHECK (public.eth_is_member_of_company(company_id));

-- Attachments
ALTER TABLE public.eth_chat_attachments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS eth_chat_attachments_select ON public.eth_chat_attachments;
CREATE POLICY eth_chat_attachments_select
ON public.eth_chat_attachments
FOR SELECT
USING (public.eth_is_member_of_company(company_id));

DROP POLICY IF EXISTS eth_chat_attachments_insert ON public.eth_chat_attachments;
CREATE POLICY eth_chat_attachments_insert
ON public.eth_chat_attachments
FOR INSERT
WITH CHECK (public.eth_is_member_of_company(company_id));

DROP POLICY IF EXISTS eth_chat_attachments_delete ON public.eth_chat_attachments;
CREATE POLICY eth_chat_attachments_delete
ON public.eth_chat_attachments
FOR DELETE
USING (public.eth_is_member_of_company(company_id));

-- ---------------------------------------------------------------------------
-- 4) /SYSTEM COMMAND SEARCH (UNIFICADO + PREVIEW FIELDS)
-- ---------------------------------------------------------------------------
-- Objetivo: que el UI pueda hacer:
--   / + "texto" => resultados instantáneos filtrados por company_id:
--     - TASK (public.tasks)
--     - BANK (public.bank_entries)
--     - DOC  (public.eth_company_documents)
--
-- Estrategia:
--   - Creamos una función RPC "eth_cmd_search" que:
--       1) Verifica membership en company_id (SRE)
--       2) Hace búsquedas parciales (ILIKE + trigram) y full-text si existe
--       3) Devuelve un set unificado con campos de preview (monto, pdf, etc.)
--
-- Tolerante: si una tabla no existe, ese bloque no devuelve filas.
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.eth_cmd_search(
  p_company_id uuid,
  p_q text,
  p_limit int DEFAULT 20
)
RETURNS TABLE (
  item_type text,          -- 'TASK' | 'BANK_ENTRY' | 'DOCUMENT'
  item_id uuid,
  title text,
  subtitle text,
  amount numeric,
  currency text,
  is_pdf boolean,
  preview_url text,
  created_at timestamptz
)
LANGUAGE plpgsql
STABLE
AS $$
DECLARE
  v_q text := public.eth_norm_q(p_q);
BEGIN
  IF NOT public.eth_is_member_of_company(p_company_id) THEN
    RAISE EXCEPTION 'forbidden';
  END IF;

  -- ---------------------------
  -- TASKS
  -- ---------------------------
  IF to_regclass('public.tasks') IS NOT NULL THEN
    RETURN QUERY
    EXECUTE format($sql$
      SELECT
        'TASK'::text AS item_type,
        t.id AS item_id,
        COALESCE(NULLIF(t.title,''), '[Sin título]') AS title,
        COALESCE(NULLIF(t.status,''), '') AS subtitle,
        NULL::numeric AS amount,
        NULL::text AS currency,
        false AS is_pdf,
        NULL::text AS preview_url,
        t.created_at AS created_at
      FROM public.tasks t
      WHERE t.company_id = $1
        AND (
          public.eth_norm_q(t.title) ILIKE ('%%' || $2 || '%%')
          OR public.eth_norm_q(COALESCE(t.description,'')) ILIKE ('%%' || $2 || '%%')
        )
      ORDER BY t.created_at DESC
      LIMIT %s
    $sql$, greatest(1, least(p_limit, 50)))
    USING p_company_id, v_q;
  END IF;

  -- ---------------------------
  -- BANK ENTRIES
  -- ---------------------------
  IF to_regclass('public.bank_entries') IS NOT NULL THEN
    RETURN QUERY
    EXECUTE format($sql$
      SELECT
        'BANK_ENTRY'::text AS item_type,
        b.id AS item_id,
        COALESCE(NULLIF(b.counterparty,''), '[Movimiento]') AS title,
        COALESCE(NULLIF(b.memo,''), '') AS subtitle,
        b.amount::numeric AS amount,
        COALESCE(b.currency, 'EUR') AS currency,
        false AS is_pdf,
        NULL::text AS preview_url,
        b.created_at AS created_at
      FROM public.bank_entries b
      WHERE b.company_id = $1
        AND (
          public.eth_norm_q(COALESCE(b.counterparty,'')) ILIKE ('%%' || $2 || '%%')
          OR public.eth_norm_q(COALESCE(b.memo,'')) ILIKE ('%%' || $2 || '%%')
          OR public.eth_norm_q(COALESCE(b.reference,'')) ILIKE ('%%' || $2 || '%%')
        )
      ORDER BY b.created_at DESC
      LIMIT %s
    $sql$, greatest(1, least(p_limit, 50)))
    USING p_company_id, v_q;
  END IF;

  -- ---------------------------
  -- DOCUMENTS (BÓVEDA)
  -- Requiere campos típicos: id, company_id, title/name, mime_type, preview_url/thumbnail_url (si existe)
  -- Si tu tabla tiene otros nombres, ajusta aquí.
  -- ---------------------------
  IF to_regclass('public.eth_company_documents') IS NOT NULL THEN
    RETURN QUERY
    EXECUTE format($sql$
      SELECT
        'DOCUMENT'::text AS item_type,
        d.id AS item_id,
        COALESCE(NULLIF(COALESCE(d.title, d.name),''), '[Documento]') AS title,
        COALESCE(NULLIF(d.category,''), '') AS subtitle,
        NULL::numeric AS amount,
        NULL::text AS currency,
        (COALESCE(d.mime_type,'') ILIKE 'application/pdf') AS is_pdf,
        COALESCE(d.preview_url, d.thumbnail_url, NULL) AS preview_url,
        d.created_at AS created_at
      FROM public.eth_company_documents d
      WHERE d.company_id = $1
        AND (
          public.eth_norm_q(COALESCE(d.title, d.name, '')) ILIKE ('%%' || $2 || '%%')
          OR public.eth_norm_q(COALESCE(d.tags::text,'')) ILIKE ('%%' || $2 || '%%')
        )
      ORDER BY d.created_at DESC
      LIMIT %s
    $sql$, greatest(1, least(p_limit, 50)))
    USING p_company_id, v_q;
  END IF;

  RETURN;
END;
$$;

-- Permisos: expón como RPC a usuarios autenticados (ajusta tu modelo de roles)
REVOKE ALL ON FUNCTION public.eth_cmd_search(uuid, text, int) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.eth_cmd_search(uuid, text, int) TO authenticated;

-- ---------------------------------------------------------------------------
-- 5) TIME TRACKING POR TAREA (PLAY/PAUSE)
-- ---------------------------------------------------------------------------
-- No asume estructura de tasks. Solo requiere:
--   - tasks.id
--   - tasks.company_id
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.eth_task_time_sessions (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id     uuid NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
  task_id        uuid NOT NULL, -- FK best-effort abajo (si existe tasks)
  user_id        uuid NOT NULL, -- auth.uid()

  started_at     timestamptz NOT NULL DEFAULT public.eth_now_utc(),
  stopped_at     timestamptz NULL,

  -- segundos calculados al cerrar (para report rápido)
  seconds_total  int NULL,

  created_at     timestamptz NOT NULL DEFAULT public.eth_now_utc()
);

-- FK best-effort hacia tasks
DO $$
BEGIN
  IF to_regclass('public.tasks') IS NOT NULL THEN
    BEGIN
      ALTER TABLE public.eth_task_time_sessions
        ADD CONSTRAINT eth_task_time_sessions_task_fk
        FOREIGN KEY (task_id) REFERENCES public.tasks(id) ON DELETE CASCADE;
    EXCEPTION WHEN duplicate_object THEN
      NULL;
    END;
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS eth_task_time_sessions_task_idx
  ON public.eth_task_time_sessions(company_id, task_id, started_at DESC);

CREATE INDEX IF NOT EXISTS eth_task_time_sessions_user_idx
  ON public.eth_task_time_sessions(company_id, user_id, started_at DESC);

-- RLS
ALTER TABLE public.eth_task_time_sessions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS eth_task_time_sessions_select ON public.eth_task_time_sessions;
CREATE POLICY eth_task_time_sessions_select
ON public.eth_task_time_sessions
FOR SELECT
USING (public.eth_is_member_of_company(company_id));

DROP POLICY IF EXISTS eth_task_time_sessions_insert ON public.eth_task_time_sessions;
CREATE POLICY eth_task_time_sessions_insert
ON public.eth_task_time_sessions
FOR INSERT
WITH CHECK (
  public.eth_is_member_of_company(company_id)
  AND user_id = auth.uid()
);

DROP POLICY IF EXISTS eth_task_time_sessions_update ON public.eth_task_time_sessions;
CREATE POLICY eth_task_time_sessions_update
ON public.eth_task_time_sessions
FOR UPDATE
USING (
  public.eth_is_member_of_company(company_id)
  AND user_id = auth.uid()
)
WITH CHECK (public.eth_is_member_of_company(company_id));

-- Cierra sesión: set stopped_at + seconds_total (seguro)
CREATE OR REPLACE FUNCTION public.eth_stop_time_session(p_session_id uuid)
RETURNS public.eth_task_time_sessions
LANGUAGE plpgsql
AS $$
DECLARE
  v_row public.eth_task_time_sessions;
BEGIN
  UPDATE public.eth_task_time_sessions s
  SET
    stopped_at = COALESCE(s.stopped_at, public.eth_now_utc()),
    seconds_total = COALESCE(
      s.seconds_total,
      GREATEST(0, EXTRACT(EPOCH FROM (COALESCE(s.stopped_at, public.eth_now_utc()) - s.started_at))::int)
    )
  WHERE s.id = p_session_id
    AND s.user_id = auth.uid()
  RETURNING * INTO v_row;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'not_found_or_forbidden';
  END IF;

  RETURN v_row;
END;
$$;

REVOKE ALL ON FUNCTION public.eth_stop_time_session(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.eth_stop_time_session(uuid) TO authenticated;

-- ---------------------------------------------------------------------------
-- 6) WORKLOAD TRACKER (HEADER BARS) — VIEW
-- ---------------------------------------------------------------------------
-- Devuelve conteo por user_id en tasks por company.
-- Ajusta el campo "assignee_id" / "assigned_to" a tu esquema real.
-- ---------------------------------------------------------------------------

DO $$
BEGIN
  IF to_regclass('public.tasks') IS NOT NULL THEN
    EXECUTE $v$
      CREATE OR REPLACE VIEW public.eth_workload_by_user
      AS
      SELECT
        t.company_id,
        COALESCE(t.assignee_id, t.assigned_to, t.owner_id) AS user_id,
        COUNT(*) FILTER (WHERE COALESCE(t.status,'') <> 'DONE') AS open_tasks,
        COUNT(*) FILTER (WHERE COALESCE(t.status,'') = 'DONE') AS done_tasks,
        MAX(t.updated_at) AS last_activity_at
      FROM public.tasks t
      GROUP BY t.company_id, COALESCE(t.assignee_id, t.assigned_to, t.owner_id);
    $v$;
  END IF;
EXCEPTION
  WHEN undefined_column THEN
    -- si tu tabla no tiene estos campos, no creamos la view
    NULL;
END $$;

-- ---------------------------------------------------------------------------
-- 7) AUTOSYNC INTERCOMPANY AL PASAR A DONE (HOOK)
-- ---------------------------------------------------------------------------
-- Si existe public.intercompany_ops con:
--   - task_id uuid
--   - interest_pct numeric (o similar)
--   - synced boolean
-- al marcar la tarea como DONE => synced=true
-- Ajusta nombres según tu esquema real.
-- ---------------------------------------------------------------------------

DO $$
BEGIN
  IF to_regclass('public.tasks') IS NOT NULL
     AND to_regclass('public.intercompany_ops') IS NOT NULL THEN

    -- Trigger function (best-effort)
    CREATE OR REPLACE FUNCTION public.eth_task_done_autosync_intercompany()
    RETURNS trigger
    LANGUAGE plpgsql
    AS $plpgsql$
    BEGIN
      -- Solo si cambió a DONE
      IF COALESCE(NEW.status,'') = 'DONE'
         AND COALESCE(OLD.status,'') IS DISTINCT FROM 'DONE' THEN

        UPDATE public.intercompany_ops io
        SET synced = true,
            synced_at = COALESCE(io.synced_at, public.eth_now_utc())
        WHERE io.task_id = NEW.id
          AND io.company_id = NEW.company_id
          AND io.interest_pct IS NOT NULL
          AND COALESCE(io.synced,false) = false;
      END IF;

      RETURN NEW;
    END;
    $plpgsql$;

    -- Crear trigger si no existe
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname='trg_tasks_done_autosync_intercompany') THEN
      CREATE TRIGGER trg_tasks_done_autosync_intercompany
      AFTER UPDATE OF status ON public.tasks
      FOR EACH ROW
      EXECUTE FUNCTION public.eth_task_done_autosync_intercompany();
    END IF;

  END IF;
END $$;

COMMIT;
