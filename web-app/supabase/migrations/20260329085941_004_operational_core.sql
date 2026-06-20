-- =============================================================================
-- 004_operational_core.sql
-- LYNTRA OS
-- Canónico / Idempotente / Multi-tenant safe
--
-- CONTIENE:
-- - enums operativos
-- - kanban boards
-- - kanban columns
-- - kanban tasks
-- - índices
-- - RLS operativa
--
-- NOTA:
-- Se excluye de este bloque:
-- - cambios estructurales de eth_companies
-- - banking (eth_bank_products)
-- - seeds demo
-- =============================================================================

BEGIN;

SELECT pg_advisory_xact_lock(hashtext('lyntra:ddl:004_operational_core'));

SET LOCAL lock_timeout = '5min';
SET LOCAL statement_timeout = '15min';
SET LOCAL TIME ZONE 'UTC';

DO $$
DECLARE sp text := 'public, pg_temp';
BEGIN
  IF EXISTS (SELECT 1 FROM pg_namespace WHERE nspname = 'extensions') THEN
    sp := 'public, extensions, pg_temp';
  END IF;
  PERFORM set_config('search_path', sp, true);
END $$;

-- =============================================================================
-- 0) PRECHECKS
-- =============================================================================
DO $$
BEGIN
  IF to_regclass('public.eth_companies') IS NULL THEN
    RAISE EXCEPTION 'Missing public.eth_companies. Ejecuta 001_core_identity_tenant.sql primero.';
  END IF;

  IF to_regclass('public.eth_users') IS NULL THEN
    RAISE EXCEPTION 'Missing public.eth_users. Ejecuta 001_core_identity_tenant.sql primero.';
  END IF;

  IF to_regprocedure('public.eth_now_utc()') IS NULL THEN
    RAISE EXCEPTION 'Missing public.eth_now_utc(). Ejecuta 001_core_identity_tenant.sql primero.';
  END IF;

  IF to_regprocedure('public.eth_set_updated_at()') IS NULL THEN
    RAISE EXCEPTION 'Missing public.eth_set_updated_at(). Ejecuta 001_core_identity_tenant.sql primero.';
  END IF;

  IF to_regprocedure('public.eth_has_company_access(uuid)') IS NULL THEN
    RAISE EXCEPTION 'Missing public.eth_has_company_access(uuid). Ejecuta 002_security_rbac_rls.sql primero.';
  END IF;
END $$;

-- =============================================================================
-- 1) ENUMS OPERATIVOS
-- =============================================================================
DO $$
BEGIN
  IF to_regtype('public.kanban_priority') IS NULL THEN
    CREATE TYPE public.kanban_priority AS ENUM ('LOW','MEDIUM','HIGH','URGENT');
  END IF;
END $$;

-- =============================================================================
-- 2) KANBAN BOARDS
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.eth_kanban_boards (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id  UUID NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  description TEXT,
  is_active   BOOLEAN NOT NULL DEFAULT true,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT public.eth_now_utc(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT public.eth_now_utc()
);

ALTER TABLE public.eth_kanban_boards
  ADD COLUMN IF NOT EXISTS company_id  UUID,
  ADD COLUMN IF NOT EXISTS name        TEXT,
  ADD COLUMN IF NOT EXISTS description TEXT,
  ADD COLUMN IF NOT EXISTS is_active   BOOLEAN,
  ADD COLUMN IF NOT EXISTS created_at  TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS updated_at  TIMESTAMPTZ;

ALTER TABLE public.eth_kanban_boards
  ALTER COLUMN is_active  SET DEFAULT true,
  ALTER COLUMN created_at SET DEFAULT public.eth_now_utc(),
  ALTER COLUMN updated_at SET DEFAULT public.eth_now_utc();

UPDATE public.eth_kanban_boards
SET is_active  = COALESCE(is_active, true),
    created_at = COALESCE(created_at, public.eth_now_utc()),
    updated_at = COALESCE(updated_at, public.eth_now_utc())
WHERE is_active IS NULL
   OR created_at IS NULL
   OR updated_at IS NULL;

CREATE INDEX IF NOT EXISTS eth_kanban_boards_company_idx
  ON public.eth_kanban_boards(company_id);

DROP TRIGGER IF EXISTS trg_eth_kanban_boards_updated_at ON public.eth_kanban_boards;
CREATE TRIGGER trg_eth_kanban_boards_updated_at
BEFORE UPDATE ON public.eth_kanban_boards
FOR EACH ROW EXECUTE FUNCTION public.eth_set_updated_at();

-- =============================================================================
-- 3) KANBAN COLUMNS
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.eth_kanban_columns (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  board_id   UUID NOT NULL REFERENCES public.eth_kanban_boards(id) ON DELETE CASCADE,
  name       TEXT NOT NULL,
  position   INTEGER NOT NULL DEFAULT 0,
  is_done    BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT public.eth_now_utc(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT public.eth_now_utc()
);

ALTER TABLE public.eth_kanban_columns
  ADD COLUMN IF NOT EXISTS board_id   UUID,
  ADD COLUMN IF NOT EXISTS name       TEXT,
  ADD COLUMN IF NOT EXISTS position   INTEGER,
  ADD COLUMN IF NOT EXISTS is_done    BOOLEAN,
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ;

ALTER TABLE public.eth_kanban_columns
  ALTER COLUMN position   SET DEFAULT 0,
  ALTER COLUMN is_done    SET DEFAULT false,
  ALTER COLUMN created_at SET DEFAULT public.eth_now_utc(),
  ALTER COLUMN updated_at SET DEFAULT public.eth_now_utc();

UPDATE public.eth_kanban_columns
SET position   = COALESCE(position, 0),
    is_done    = COALESCE(is_done, false),
    created_at = COALESCE(created_at, public.eth_now_utc()),
    updated_at = COALESCE(updated_at, public.eth_now_utc())
WHERE position IS NULL
   OR is_done IS NULL
   OR created_at IS NULL
   OR updated_at IS NULL;

CREATE INDEX IF NOT EXISTS eth_kanban_columns_board_idx
  ON public.eth_kanban_columns(board_id);

DROP TRIGGER IF EXISTS trg_eth_kanban_columns_updated_at ON public.eth_kanban_columns;
CREATE TRIGGER trg_eth_kanban_columns_updated_at
BEFORE UPDATE ON public.eth_kanban_columns
FOR EACH ROW EXECUTE FUNCTION public.eth_set_updated_at();

-- =============================================================================
-- 4) KANBAN TASKS
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.eth_kanban_tasks (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  board_id     UUID NOT NULL REFERENCES public.eth_kanban_boards(id) ON DELETE CASCADE,
  column_id    UUID REFERENCES public.eth_kanban_columns(id) ON DELETE SET NULL,
  company_id   UUID NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
  title        TEXT NOT NULL,
  description  TEXT,
  priority     public.kanban_priority NOT NULL DEFAULT 'MEDIUM',
  start_date   DATE,
  due_date     DATE,
  assignee_id  UUID REFERENCES public.eth_users(id) ON DELETE SET NULL,
  position     INTEGER NOT NULL DEFAULT 0,
  progress     INTEGER NOT NULL DEFAULT 0 CHECK (progress BETWEEN 0 AND 100),
  is_waiting   BOOLEAN NOT NULL DEFAULT false,
  is_private   BOOLEAN NOT NULL DEFAULT false,
  is_archived  BOOLEAN NOT NULL DEFAULT false,
  meta         JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT public.eth_now_utc(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT public.eth_now_utc()
);

ALTER TABLE public.eth_kanban_tasks
  ADD COLUMN IF NOT EXISTS board_id     UUID,
  ADD COLUMN IF NOT EXISTS column_id    UUID,
  ADD COLUMN IF NOT EXISTS company_id   UUID,
  ADD COLUMN IF NOT EXISTS title        TEXT,
  ADD COLUMN IF NOT EXISTS description  TEXT,
  ADD COLUMN IF NOT EXISTS priority     public.kanban_priority,
  ADD COLUMN IF NOT EXISTS start_date   DATE,
  ADD COLUMN IF NOT EXISTS due_date     DATE,
  ADD COLUMN IF NOT EXISTS assignee_id  UUID,
  ADD COLUMN IF NOT EXISTS position     INTEGER,
  ADD COLUMN IF NOT EXISTS progress     INTEGER,
  ADD COLUMN IF NOT EXISTS is_waiting   BOOLEAN,
  ADD COLUMN IF NOT EXISTS is_private   BOOLEAN,
  ADD COLUMN IF NOT EXISTS is_archived  BOOLEAN,
  ADD COLUMN IF NOT EXISTS meta         JSONB,
  ADD COLUMN IF NOT EXISTS created_at   TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS updated_at   TIMESTAMPTZ;

ALTER TABLE public.eth_kanban_tasks
  ALTER COLUMN priority    SET DEFAULT 'MEDIUM',
  ALTER COLUMN position    SET DEFAULT 0,
  ALTER COLUMN progress    SET DEFAULT 0,
  ALTER COLUMN is_waiting  SET DEFAULT false,
  ALTER COLUMN is_private  SET DEFAULT false,
  ALTER COLUMN is_archived SET DEFAULT false,
  ALTER COLUMN meta        SET DEFAULT '{}'::jsonb,
  ALTER COLUMN created_at  SET DEFAULT public.eth_now_utc(),
  ALTER COLUMN updated_at  SET DEFAULT public.eth_now_utc();

UPDATE public.eth_kanban_tasks
SET priority    = COALESCE(priority, 'MEDIUM'),
    position    = COALESCE(position, 0),
    progress    = COALESCE(progress, 0),
    is_waiting  = COALESCE(is_waiting, false),
    is_private  = COALESCE(is_private, false),
    is_archived = COALESCE(is_archived, false),
    meta        = COALESCE(meta, '{}'::jsonb),
    created_at  = COALESCE(created_at, public.eth_now_utc()),
    updated_at  = COALESCE(updated_at, public.eth_now_utc())
WHERE priority IS NULL
   OR position IS NULL
   OR progress IS NULL
   OR is_waiting IS NULL
   OR is_private IS NULL
   OR is_archived IS NULL
   OR meta IS NULL
   OR created_at IS NULL
   OR updated_at IS NULL;

CREATE INDEX IF NOT EXISTS eth_kanban_tasks_company_board_idx
  ON public.eth_kanban_tasks(company_id, board_id);

CREATE INDEX IF NOT EXISTS eth_kanban_tasks_due_idx
  ON public.eth_kanban_tasks(company_id, due_date);

DROP TRIGGER IF EXISTS trg_eth_kanban_tasks_updated_at ON public.eth_kanban_tasks;
CREATE TRIGGER trg_eth_kanban_tasks_updated_at
BEFORE UPDATE ON public.eth_kanban_tasks
FOR EACH ROW EXECUTE FUNCTION public.eth_set_updated_at();

-- =============================================================================
-- 5) RLS
-- =============================================================================
ALTER TABLE public.eth_kanban_boards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eth_kanban_columns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eth_kanban_tasks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS kanban_boards_isolation ON public.eth_kanban_boards;
CREATE POLICY kanban_boards_isolation
ON public.eth_kanban_boards
FOR ALL
TO authenticated
USING (public.eth_has_company_access(company_id))
WITH CHECK (public.eth_has_company_access(company_id));

DROP POLICY IF EXISTS kanban_columns_isolation ON public.eth_kanban_columns;
CREATE POLICY kanban_columns_isolation
ON public.eth_kanban_columns
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.eth_kanban_boards b
    WHERE b.id = board_id
      AND public.eth_has_company_access(b.company_id)
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.eth_kanban_boards b
    WHERE b.id = board_id
      AND public.eth_has_company_access(b.company_id)
  )
);

DROP POLICY IF EXISTS kanban_tasks_isolation ON public.eth_kanban_tasks;
CREATE POLICY kanban_tasks_isolation
ON public.eth_kanban_tasks
FOR ALL
TO authenticated
USING (public.eth_has_company_access(company_id))
WITH CHECK (public.eth_has_company_access(company_id));

-- =============================================================================
-- 6) PRIVILEGIOS
-- =============================================================================
REVOKE ALL ON TABLE public.eth_kanban_boards  FROM authenticated, anon;
REVOKE ALL ON TABLE public.eth_kanban_columns FROM authenticated, anon;
REVOKE ALL ON TABLE public.eth_kanban_tasks   FROM authenticated, anon;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.eth_kanban_boards  TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.eth_kanban_columns TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.eth_kanban_tasks   TO authenticated;

NOTIFY pgrst, 'reload schema';

COMMIT;