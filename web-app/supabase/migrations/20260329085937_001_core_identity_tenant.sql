-- =============================================================================
-- 001_core_identity_tenant.sql
-- LYNTRA OS
-- Canónico / Idempotente / Multi-tenant / Enterprise
--
-- INCLUYE:
-- - helpers base core
-- - eth_users
-- - eth_companies
-- - eth_user_companies
-- - eth_departments
-- - eth_schema_version
-- - índices / FKs / triggers / deduplicación básica
--
-- NOTA:
-- - Esta versión está reconstruida de forma canónica a partir de tu clasificación
--   y de los patches posteriores absorbidos.
-- - No mete seguridad/RLS/JWT/RBAC avanzado: eso vive en 002.
-- - Asume que extensiones como pgcrypto / citext / pg_trgm ya viven en 000.
-- =============================================================================

BEGIN;
-- Evita ejecuciones concurrentes del mismo script (se libera al COMMIT/ROLLBACK)
SELECT pg_advisory_xact_lock(hashtext('lyntra:ddl:01A'));

-- Timeouts razonables en Supabase
SET LOCAL lock_timeout = '60s';
SET LOCAL statement_timeout = '300s';
SET LOCAL TIME ZONE 'UTC';

SELECT pg_advisory_xact_lock(hashtext('lyntra:ddl:001_core_identity_tenant'));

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
-- 0) PRECHECKS TÉCNICOS
-- =============================================================================
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE t.typname = 'citext'
      AND n.nspname IN ('public', 'extensions')
  ) THEN
    RAISE NOTICE 'citext no parece disponible en search_path; se intentará seguir con text donde aplique';
  END IF;
END $$;

-- =============================================================================
-- 1) HELPERS BASE CORE
-- =============================================================================
CREATE OR REPLACE FUNCTION public.eth_now_utc()
RETURNS timestamptz
LANGUAGE sql
STABLE
AS $$
  SELECT now();
$$;

CREATE OR REPLACE FUNCTION public.eth_set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := public.eth_now_utc();
  RETURN NEW;
END;
$$;

-- =============================================================================
-- 2) TABLAS CORE
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 2.1) eth_users
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.eth_users (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  supabase_user_id uuid NULL,
  auth_user_id     uuid NULL,
  email            text NULL,
  full_name        text NULL,
  metadata         jsonb NOT NULL DEFAULT '{}'::jsonb,
  security_level   integer NOT NULL DEFAULT 3,
  is_active        boolean NOT NULL DEFAULT true,
  is_super_admin   boolean NOT NULL DEFAULT false,
  created_at       timestamptz NOT NULL DEFAULT public.eth_now_utc(),
  updated_at       timestamptz NOT NULL DEFAULT public.eth_now_utc(),
  deleted_at       timestamptz NULL
);

ALTER TABLE public.eth_users
  ADD COLUMN IF NOT EXISTS supabase_user_id uuid,
  ADD COLUMN IF NOT EXISTS auth_user_id     uuid,
  ADD COLUMN IF NOT EXISTS email            text,
  ADD COLUMN IF NOT EXISTS full_name        text,
  ADD COLUMN IF NOT EXISTS metadata         jsonb,
  ADD COLUMN IF NOT EXISTS security_level   integer,
  ADD COLUMN IF NOT EXISTS is_active        boolean,
  ADD COLUMN IF NOT EXISTS is_super_admin   boolean,
  ADD COLUMN IF NOT EXISTS created_at       timestamptz,
  ADD COLUMN IF NOT EXISTS updated_at       timestamptz,
  ADD COLUMN IF NOT EXISTS deleted_at       timestamptz;

ALTER TABLE public.eth_users
  ALTER COLUMN metadata       SET DEFAULT '{}'::jsonb,
  ALTER COLUMN security_level SET DEFAULT 3,
  ALTER COLUMN is_active      SET DEFAULT true,
  ALTER COLUMN is_super_admin SET DEFAULT false,
  ALTER COLUMN created_at     SET DEFAULT public.eth_now_utc(),
  ALTER COLUMN updated_at     SET DEFAULT public.eth_now_utc();

UPDATE public.eth_users
SET
  metadata       = COALESCE(metadata, '{}'::jsonb),
  security_level = COALESCE(security_level, 3),
  is_active      = COALESCE(is_active, true),
  is_super_admin = COALESCE(is_super_admin, false),
  created_at     = COALESCE(created_at, public.eth_now_utc()),
  updated_at     = COALESCE(updated_at, public.eth_now_utc())
WHERE metadata IS NULL
   OR security_level IS NULL
   OR is_active IS NULL
   OR is_super_admin IS NULL
   OR created_at IS NULL
   OR updated_at IS NULL;

DO $$
BEGIN
  BEGIN
    ALTER TABLE public.eth_users ALTER COLUMN metadata SET NOT NULL;
    ALTER TABLE public.eth_users ALTER COLUMN security_level SET NOT NULL;
    ALTER TABLE public.eth_users ALTER COLUMN is_active SET NOT NULL;
    ALTER TABLE public.eth_users ALTER COLUMN is_super_admin SET NOT NULL;
    ALTER TABLE public.eth_users ALTER COLUMN created_at SET NOT NULL;
    ALTER TABLE public.eth_users ALTER COLUMN updated_at SET NOT NULL;
  EXCEPTION WHEN OTHERS THEN
    NULL;
  END;
END $$;

-- Sincronización ligera entre columnas legacy
UPDATE public.eth_users
SET auth_user_id = supabase_user_id
WHERE auth_user_id IS NULL
  AND supabase_user_id IS NOT NULL;

-- -----------------------------------------------------------------------------
-- 2.2) eth_companies
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.eth_companies (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code          text NULL,
  name          text NOT NULL,
  legal_name    text NULL,
  cif           text NULL,
  metadata      jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_active     boolean NOT NULL DEFAULT true,
  created_at    timestamptz NOT NULL DEFAULT public.eth_now_utc(),
  updated_at    timestamptz NOT NULL DEFAULT public.eth_now_utc(),
  deleted_at    timestamptz NULL
);

ALTER TABLE public.eth_companies
  ADD COLUMN IF NOT EXISTS code       text,
  ADD COLUMN IF NOT EXISTS name       text,
  ADD COLUMN IF NOT EXISTS legal_name text,
  ADD COLUMN IF NOT EXISTS cif        text,
  ADD COLUMN IF NOT EXISTS metadata   jsonb,
  ADD COLUMN IF NOT EXISTS is_active  boolean,
  ADD COLUMN IF NOT EXISTS created_at timestamptz,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz,
  ADD COLUMN IF NOT EXISTS deleted_at timestamptz;

ALTER TABLE public.eth_companies
  ALTER COLUMN metadata   SET DEFAULT '{}'::jsonb,
  ALTER COLUMN is_active  SET DEFAULT true,
  ALTER COLUMN created_at SET DEFAULT public.eth_now_utc(),
  ALTER COLUMN updated_at SET DEFAULT public.eth_now_utc();

UPDATE public.eth_companies
SET
  metadata   = COALESCE(metadata, '{}'::jsonb),
  is_active  = COALESCE(is_active, true),
  created_at = COALESCE(created_at, public.eth_now_utc()),
  updated_at = COALESCE(updated_at, public.eth_now_utc())
WHERE metadata IS NULL
   OR is_active IS NULL
   OR created_at IS NULL
   OR updated_at IS NULL;

-- No forzamos name NOT NULL si hay legacy roto sin revisar
DO $$
BEGIN
  BEGIN
    ALTER TABLE public.eth_companies ALTER COLUMN metadata SET NOT NULL;
    ALTER TABLE public.eth_companies ALTER COLUMN is_active SET NOT NULL;
    ALTER TABLE public.eth_companies ALTER COLUMN created_at SET NOT NULL;
    ALTER TABLE public.eth_companies ALTER COLUMN updated_at SET NOT NULL;
  EXCEPTION WHEN OTHERS THEN
    NULL;
  END;
END $$;

-- -----------------------------------------------------------------------------
-- 2.3) eth_user_companies
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.eth_user_companies (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       uuid NULL,
  company_id    uuid NULL,
  role_in_co    text NOT NULL DEFAULT 'MEMBER',
  permissions   jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_active     boolean NOT NULL DEFAULT true,
  is_admin      boolean NOT NULL DEFAULT false,
  metadata      jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at    timestamptz NOT NULL DEFAULT public.eth_now_utc(),
  updated_at    timestamptz NOT NULL DEFAULT public.eth_now_utc(),
  deleted_at    timestamptz NULL
);

ALTER TABLE public.eth_user_companies
  ADD COLUMN IF NOT EXISTS user_id     uuid,
  ADD COLUMN IF NOT EXISTS company_id  uuid,
  ADD COLUMN IF NOT EXISTS role_in_co  text,
  ADD COLUMN IF NOT EXISTS permissions jsonb,
  ADD COLUMN IF NOT EXISTS is_active   boolean,
  ADD COLUMN IF NOT EXISTS is_admin    boolean,
  ADD COLUMN IF NOT EXISTS metadata    jsonb,
  ADD COLUMN IF NOT EXISTS created_at  timestamptz,
  ADD COLUMN IF NOT EXISTS updated_at  timestamptz,
  ADD COLUMN IF NOT EXISTS deleted_at  timestamptz;

ALTER TABLE public.eth_user_companies
  ALTER COLUMN role_in_co  SET DEFAULT 'MEMBER',
  ALTER COLUMN permissions SET DEFAULT '[]'::jsonb,
  ALTER COLUMN is_active   SET DEFAULT true,
  ALTER COLUMN is_admin    SET DEFAULT false,
  ALTER COLUMN metadata    SET DEFAULT '{}'::jsonb,
  ALTER COLUMN created_at  SET DEFAULT public.eth_now_utc(),
  ALTER COLUMN updated_at  SET DEFAULT public.eth_now_utc();

UPDATE public.eth_user_companies
SET
  role_in_co  = COALESCE(NULLIF(btrim(role_in_co), ''), 'MEMBER'),
  permissions = COALESCE(permissions, '[]'::jsonb),
  is_active   = COALESCE(is_active, true),
  is_admin    = COALESCE(is_admin, false),
  metadata    = COALESCE(metadata, '{}'::jsonb),
  created_at  = COALESCE(created_at, public.eth_now_utc()),
  updated_at  = COALESCE(updated_at, public.eth_now_utc())
WHERE role_in_co IS NULL
   OR btrim(role_in_co) = ''
   OR permissions IS NULL
   OR is_active IS NULL
   OR is_admin IS NULL
   OR metadata IS NULL
   OR created_at IS NULL
   OR updated_at IS NULL;

DO $$
BEGIN
  BEGIN
    ALTER TABLE public.eth_user_companies ALTER COLUMN role_in_co SET NOT NULL;
    ALTER TABLE public.eth_user_companies ALTER COLUMN permissions SET NOT NULL;
    ALTER TABLE public.eth_user_companies ALTER COLUMN is_active SET NOT NULL;
    ALTER TABLE public.eth_user_companies ALTER COLUMN is_admin SET NOT NULL;
    ALTER TABLE public.eth_user_companies ALTER COLUMN metadata SET NOT NULL;
    ALTER TABLE public.eth_user_companies ALTER COLUMN created_at SET NOT NULL;
    ALTER TABLE public.eth_user_companies ALTER COLUMN updated_at SET NOT NULL;
  EXCEPTION WHEN OTHERS THEN
    NULL;
  END;
END $$;

-- -----------------------------------------------------------------------------
-- 2.4) eth_departments
-- Absorbe el patch FIX_DEPARTMENTS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.eth_departments (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id    uuid NULL,
  parent_id     uuid NULL,
  name          text NULL,
  code          text NULL,
  metadata      jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_active     boolean NOT NULL DEFAULT true,
  created_at    timestamptz NOT NULL DEFAULT public.eth_now_utc(),
  updated_at    timestamptz NOT NULL DEFAULT public.eth_now_utc(),
  deleted_at    timestamptz NULL
);

ALTER TABLE public.eth_departments
  ADD COLUMN IF NOT EXISTS company_id uuid,
  ADD COLUMN IF NOT EXISTS parent_id uuid,
  ADD COLUMN IF NOT EXISTS name text,
  ADD COLUMN IF NOT EXISTS code text,
  ADD COLUMN IF NOT EXISTS metadata jsonb,
  ADD COLUMN IF NOT EXISTS is_active boolean,
  ADD COLUMN IF NOT EXISTS deleted_at timestamptz,
  ADD COLUMN IF NOT EXISTS created_at timestamptz,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz;

ALTER TABLE public.eth_departments
  ALTER COLUMN metadata SET DEFAULT '{}'::jsonb,
  ALTER COLUMN is_active SET DEFAULT true,
  ALTER COLUMN created_at SET DEFAULT public.eth_now_utc(),
  ALTER COLUMN updated_at SET DEFAULT public.eth_now_utc();

UPDATE public.eth_departments
SET
  metadata   = COALESCE(metadata, '{}'::jsonb),
  is_active  = COALESCE(is_active, true),
  created_at = COALESCE(created_at, public.eth_now_utc()),
  updated_at = COALESCE(updated_at, public.eth_now_utc())
WHERE metadata IS NULL
   OR is_active IS NULL
   OR created_at IS NULL
   OR updated_at IS NULL;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'eth_departments'
      AND column_name = 'code'
      AND udt_name <> 'citext'
  ) THEN
    BEGIN
      ALTER TABLE public.eth_departments
        ALTER COLUMN code TYPE citext USING code::citext;
    EXCEPTION
      WHEN OTHERS THEN
        RAISE NOTICE 'No se pudo convertir eth_departments.code a citext; revisar extensión/datos';
    END;
  END IF;
END $$;

DO $$
DECLARE
  v_company uuid;
  v_cnt int;
  v_has_deleted_at boolean := false;
BEGIN
  SELECT EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'eth_companies'
      AND column_name = 'deleted_at'
  )
  INTO v_has_deleted_at;

  IF v_has_deleted_at THEN
    EXECUTE 'SELECT count(*) FROM public.eth_companies WHERE deleted_at IS NULL'
    INTO v_cnt;

    EXECUTE $sql$
      SELECT id
      FROM public.eth_companies
      WHERE code::text = 'LYN-000'
        AND deleted_at IS NULL
      LIMIT 1
    $sql$
    INTO v_company;
  ELSE
    EXECUTE 'SELECT count(*) FROM public.eth_companies'
    INTO v_cnt;

    EXECUTE $sql$
      SELECT id
      FROM public.eth_companies
      WHERE code::text = 'LYN-000'
      LIMIT 1
    $sql$
    INTO v_company;
  END IF;

  IF v_company IS NULL AND v_cnt = 1 THEN
    SELECT id
    INTO v_company
    FROM public.eth_companies
    LIMIT 1;
  END IF;

  IF v_company IS NOT NULL THEN
    UPDATE public.eth_departments
    SET company_id = v_company
    WHERE company_id IS NULL;
  ELSE
    RAISE NOTICE 'eth_departments.company_id sigue NULL: no se puede inferir automáticamente';
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM public.eth_departments
    WHERE company_id IS NULL
  ) THEN
    BEGIN
      ALTER TABLE public.eth_departments
        ALTER COLUMN company_id SET NOT NULL;
    EXCEPTION WHEN OTHERS THEN
      NULL;
    END;
  END IF;
END $$;

-- -----------------------------------------------------------------------------
-- 2.5) eth_schema_version
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.eth_schema_version (
  version_key   text PRIMARY KEY,
  version_value text NOT NULL,
  metadata      jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at    timestamptz NOT NULL DEFAULT public.eth_now_utc(),
  updated_at    timestamptz NOT NULL DEFAULT public.eth_now_utc()
);

ALTER TABLE public.eth_schema_version
  ADD COLUMN IF NOT EXISTS version_key   text,
  ADD COLUMN IF NOT EXISTS version_value text,
  ADD COLUMN IF NOT EXISTS metadata      jsonb,
  ADD COLUMN IF NOT EXISTS created_at    timestamptz,
  ADD COLUMN IF NOT EXISTS updated_at    timestamptz;

ALTER TABLE public.eth_schema_version
  ALTER COLUMN metadata   SET DEFAULT '{}'::jsonb,
  ALTER COLUMN created_at SET DEFAULT public.eth_now_utc(),
  ALTER COLUMN updated_at SET DEFAULT public.eth_now_utc();

UPDATE public.eth_schema_version
SET
  metadata   = COALESCE(metadata, '{}'::jsonb),
  created_at = COALESCE(created_at, public.eth_now_utc()),
  updated_at = COALESCE(updated_at, public.eth_now_utc())
WHERE metadata IS NULL
   OR created_at IS NULL
   OR updated_at IS NULL;

-- =============================================================================
-- 3) DEDUPE / NORMALIZACIÓN BÁSICA
-- =============================================================================

-- CIF duplicado: no borra, solo limpia blancos
UPDATE public.eth_companies
SET cif = NULLIF(upper(regexp_replace(btrim(cif), '\s+', '', 'g')), '')
WHERE cif IS NOT NULL;

UPDATE public.eth_users
SET email = NULLIF(lower(btrim(email)), '')
WHERE email IS NOT NULL;

-- =============================================================================
-- 4) CONSTRAINTS / FKs / UNIQUES
-- =============================================================================
DO $$
BEGIN
  -- eth_users uniques
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'eth_users_supabase_user_id_ux'
  ) THEN
    ALTER TABLE public.eth_users
      ADD CONSTRAINT eth_users_supabase_user_id_ux UNIQUE (supabase_user_id);
  END IF;
EXCEPTION WHEN OTHERS THEN
  NULL;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'eth_users_auth_user_id_ux'
  ) THEN
    ALTER TABLE public.eth_users
      ADD CONSTRAINT eth_users_auth_user_id_ux UNIQUE (auth_user_id);
  END IF;
EXCEPTION WHEN OTHERS THEN
  NULL;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS ux_eth_users_email_active
  ON public.eth_users(email)
  WHERE email IS NOT NULL AND deleted_at IS NULL;

-- eth_companies uniques
CREATE UNIQUE INDEX IF NOT EXISTS ux_eth_companies_code_active
  ON public.eth_companies(code)
  WHERE code IS NOT NULL AND deleted_at IS NULL;

CREATE UNIQUE INDEX IF NOT EXISTS ux_eth_companies_cif_active
  ON public.eth_companies(cif)
  WHERE cif IS NOT NULL AND deleted_at IS NULL;

-- eth_user_companies uniqueness
CREATE UNIQUE INDEX IF NOT EXISTS ux_eth_user_companies_active
  ON public.eth_user_companies(user_id, company_id)
  WHERE deleted_at IS NULL;

-- eth_departments
DO $$
BEGIN
  IF to_regclass('public.eth_departments') IS NOT NULL
     AND to_regclass('public.eth_companies') IS NOT NULL
  THEN
    ALTER TABLE public.eth_departments
      DROP CONSTRAINT IF EXISTS eth_departments_company_fk;

    ALTER TABLE public.eth_departments
      ADD CONSTRAINT eth_departments_company_fk
      FOREIGN KEY (company_id)
      REFERENCES public.eth_companies(id)
      ON DELETE CASCADE;
  END IF;
END $$;

DO $$
BEGIN
  IF to_regclass('public.eth_departments') IS NOT NULL THEN
    IF NOT EXISTS (
      SELECT 1
      FROM pg_constraint
      WHERE conname = 'eth_departments_parent_fk'
        AND conrelid = 'public.eth_departments'::regclass
    ) THEN
      ALTER TABLE public.eth_departments
        ADD CONSTRAINT eth_departments_parent_fk
        FOREIGN KEY (parent_id)
        REFERENCES public.eth_departments(id)
        ON DELETE SET NULL;
    END IF;
  END IF;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS ux_eth_departments_company_code
  ON public.eth_departments(company_id, code)
  WHERE code IS NOT NULL AND deleted_at IS NULL;

-- FK user-companies
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'eth_user_companies_user_fk'
  ) THEN
    ALTER TABLE public.eth_user_companies
      ADD CONSTRAINT eth_user_companies_user_fk
      FOREIGN KEY (user_id)
      REFERENCES public.eth_users(id)
      ON DELETE CASCADE;
  END IF;
EXCEPTION WHEN OTHERS THEN
  NULL;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'eth_user_companies_company_fk'
  ) THEN
    ALTER TABLE public.eth_user_companies
      ADD CONSTRAINT eth_user_companies_company_fk
      FOREIGN KEY (company_id)
      REFERENCES public.eth_companies(id)
      ON DELETE CASCADE;
  END IF;
EXCEPTION WHEN OTHERS THEN
  NULL;
END $$;

-- =============================================================================
-- 5) ÍNDICES
-- =============================================================================
CREATE INDEX IF NOT EXISTS idx_eth_users_active
  ON public.eth_users(is_active)
  WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_eth_users_supabase_user_id
  ON public.eth_users(supabase_user_id);

CREATE INDEX IF NOT EXISTS idx_eth_users_auth_user_id
  ON public.eth_users(auth_user_id);

CREATE INDEX IF NOT EXISTS idx_eth_companies_active
  ON public.eth_companies(is_active)
  WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_eth_companies_name
  ON public.eth_companies(name);

CREATE INDEX IF NOT EXISTS idx_eth_user_companies_user
  ON public.eth_user_companies(user_id)
  WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_eth_user_companies_company
  ON public.eth_user_companies(company_id)
  WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_eth_user_companies_role
  ON public.eth_user_companies(company_id, role_in_co)
  WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_eth_departments_company
  ON public.eth_departments(company_id);

CREATE INDEX IF NOT EXISTS idx_eth_departments_parent
  ON public.eth_departments(parent_id);

CREATE INDEX IF NOT EXISTS idx_eth_departments_active
  ON public.eth_departments(company_id, is_active);

-- =============================================================================
-- 6) TRIGGERS updated_at
-- =============================================================================
DROP TRIGGER IF EXISTS trg_eth_users_updated_at ON public.eth_users;
CREATE TRIGGER trg_eth_users_updated_at
BEFORE UPDATE ON public.eth_users
FOR EACH ROW
EXECUTE FUNCTION public.eth_set_updated_at();

DROP TRIGGER IF EXISTS trg_eth_companies_updated_at ON public.eth_companies;
CREATE TRIGGER trg_eth_companies_updated_at
BEFORE UPDATE ON public.eth_companies
FOR EACH ROW
EXECUTE FUNCTION public.eth_set_updated_at();

DROP TRIGGER IF EXISTS trg_eth_user_companies_updated_at ON public.eth_user_companies;
CREATE TRIGGER trg_eth_user_companies_updated_at
BEFORE UPDATE ON public.eth_user_companies
FOR EACH ROW
EXECUTE FUNCTION public.eth_set_updated_at();

DROP TRIGGER IF EXISTS trg_eth_departments_updated_at ON public.eth_departments;
CREATE TRIGGER trg_eth_departments_updated_at
BEFORE UPDATE ON public.eth_departments
FOR EACH ROW
EXECUTE FUNCTION public.eth_set_updated_at();

DROP TRIGGER IF EXISTS trg_eth_schema_version_updated_at ON public.eth_schema_version;
CREATE TRIGGER trg_eth_schema_version_updated_at
BEFORE UPDATE ON public.eth_schema_version
FOR EACH ROW
EXECUTE FUNCTION public.eth_set_updated_at();

-- =============================================================================
-- 7) PRIVILEGIOS BASE CORE
-- =============================================================================
REVOKE ALL ON TABLE public.eth_users FROM anon;
REVOKE ALL ON TABLE public.eth_companies FROM anon;
REVOKE ALL ON TABLE public.eth_user_companies FROM anon;
REVOKE ALL ON TABLE public.eth_departments FROM anon;
REVOKE ALL ON TABLE public.eth_schema_version FROM anon;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.eth_users TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.eth_companies TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.eth_user_companies TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.eth_departments TO authenticated;
GRANT SELECT ON TABLE public.eth_schema_version TO authenticated;

GRANT ALL ON TABLE public.eth_users TO service_role;
GRANT ALL ON TABLE public.eth_companies TO service_role;
GRANT ALL ON TABLE public.eth_user_companies TO service_role;
GRANT ALL ON TABLE public.eth_departments TO service_role;
GRANT ALL ON TABLE public.eth_schema_version TO service_role;

GRANT EXECUTE ON FUNCTION public.eth_now_utc() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.eth_set_updated_at() TO authenticated, service_role;

-- =============================================================================
-- 8) SEED MÍNIMA DE VERSIÓN
-- =============================================================================
INSERT INTO public.eth_schema_version (version_key, version_value, metadata)
VALUES (
  'core_identity_tenant',
  '001',
  jsonb_build_object(
    'module', 'core',
    'description', 'Core identity + tenant + departments',
    'updated_at', public.eth_now_utc()
  )
)
ON CONFLICT (version_key) DO UPDATE
SET
  version_value = EXCLUDED.version_value,
  metadata = EXCLUDED.metadata,
  updated_at = public.eth_now_utc();

-- =============================================================================
-- 9) RELOAD SCHEMA
-- =============================================================================
NOTIFY pgrst, 'reload schema';

COMMIT;