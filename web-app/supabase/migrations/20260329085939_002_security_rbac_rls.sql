-- =============================================================================
-- 002_security_rbac_rls.sql
-- Lyntra OS
-- Seguridad base + RBAC/RLS + helpers defensivos absorbidos desde
-- 01B_SECURITY_RLS.sql / 01C_SECURITY_GRANTS.sql / 01D_WRAPPERS.sql
-- + parte compatible de 03_SECURITY_FOUNDATION.sql
-- + hardening legacy/minimal RBAC patch absorbido
--
-- Objetivo:
-- - Consolidar helpers de identidad y contexto de seguridad
-- - Aplicar grants/revokes core
-- - Establecer default privileges
-- - Crear metadatos de permisos si encaja
-- - Activar RLS base en tablas core
-- - Añadir funciones defensivas para permission checks
-- - Asegurar columnas mínimas legacy en eth_users y eth_user_companies
-- - Endurecer UPDATE de eth_users por columnas seguras
--
-- Requisitos esperados desde 001_core_identity_tenant.sql:
--   public.eth_users
--   public.eth_companies
--   public.eth_user_companies
--
-- Diseño defensivo:
-- - No rompe si faltan tablas/columnas opcionales
-- - Las funciones degradan a false / null cuando procede
-- - Las políticas se recrean sólo si la tabla existe
-- =============================================================================

BEGIN;

-- -----------------------------------------------------------------------------
-- 0) Esquemas
-- -----------------------------------------------------------------------------
CREATE SCHEMA IF NOT EXISTS private;

-- -----------------------------------------------------------------------------
-- 0b) Validación mínima core
-- -----------------------------------------------------------------------------
DO $$
BEGIN
  IF to_regclass('public.eth_users') IS NULL THEN
    RAISE EXCEPTION 'Falta public.eth_users (ejecuta 001_core_identity_tenant.sql primero)';
  END IF;

  IF to_regclass('public.eth_user_companies') IS NULL THEN
    RAISE EXCEPTION 'Falta public.eth_user_companies (ejecuta 001_core_identity_tenant.sql primero)';
  END IF;

  IF to_regclass('public.eth_companies') IS NULL THEN
    RAISE EXCEPTION 'Falta public.eth_companies (ejecuta 001_core_identity_tenant.sql primero)';
  END IF;
END
$$;

-- -----------------------------------------------------------------------------
-- 1) Seguridad básica de funciones / schemas
-- -----------------------------------------------------------------------------
REVOKE ALL ON SCHEMA public  FROM PUBLIC;
GRANT  USAGE ON SCHEMA public TO anon, authenticated, service_role;

REVOKE ALL ON SCHEMA private FROM PUBLIC;
REVOKE ALL ON SCHEMA private FROM anon, authenticated;
GRANT  USAGE ON SCHEMA private TO service_role;

-- -----------------------------------------------------------------------------
-- 1b) Asegurar columnas mínimas legacy/core sin borrar datos
--     Absorbido del patch minimal RBAC
-- -----------------------------------------------------------------------------

-- eth_users
ALTER TABLE public.eth_users
  ADD COLUMN IF NOT EXISTS email            text,
  ADD COLUMN IF NOT EXISTS full_name        text,
  ADD COLUMN IF NOT EXISTS metadata         jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS supabase_user_id uuid,
  ADD COLUMN IF NOT EXISTS auth_user_id     uuid,
  ADD COLUMN IF NOT EXISTS security_level   integer,
  ADD COLUMN IF NOT EXISTS is_active        boolean,
  ADD COLUMN IF NOT EXISTS deleted_at       timestamptz;

ALTER TABLE public.eth_users
  ALTER COLUMN metadata SET DEFAULT '{}'::jsonb;

UPDATE public.eth_users
SET
  metadata       = COALESCE(metadata, '{}'::jsonb),
  security_level = COALESCE(security_level, 3),
  is_active      = COALESCE(is_active, true)
WHERE metadata IS NULL
   OR security_level IS NULL
   OR is_active IS NULL;

DO $$
BEGIN
  BEGIN
    ALTER TABLE public.eth_users ALTER COLUMN security_level SET DEFAULT 3;
    ALTER TABLE public.eth_users ALTER COLUMN is_active SET DEFAULT true;
    ALTER TABLE public.eth_users ALTER COLUMN security_level SET NOT NULL;
    ALTER TABLE public.eth_users ALTER COLUMN is_active SET NOT NULL;
  EXCEPTION WHEN OTHERS THEN
    NULL;
  END;
END
$$;

-- Sincronización ligera auth_user_id <- supabase_user_id si falta y existe legacy
UPDATE public.eth_users
SET auth_user_id = supabase_user_id
WHERE auth_user_id IS NULL
  AND supabase_user_id IS NOT NULL;

-- eth_user_companies
ALTER TABLE public.eth_user_companies
  ADD COLUMN IF NOT EXISTS user_id       uuid,
  ADD COLUMN IF NOT EXISTS company_id    uuid,
  ADD COLUMN IF NOT EXISTS is_active     boolean,
  ADD COLUMN IF NOT EXISTS role_in_co    text,
  ADD COLUMN IF NOT EXISTS permissions   jsonb,
  ADD COLUMN IF NOT EXISTS is_admin      boolean;

ALTER TABLE public.eth_user_companies
  ALTER COLUMN is_active  SET DEFAULT true,
  ALTER COLUMN role_in_co SET DEFAULT 'MEMBER';

UPDATE public.eth_user_companies
SET
  is_active   = COALESCE(is_active, true),
  role_in_co  = COALESCE(NULLIF(btrim(role_in_co), ''), 'MEMBER'),
  permissions = COALESCE(permissions, '[]'::jsonb),
  is_admin    = COALESCE(is_admin, false)
WHERE is_active IS NULL
   OR role_in_co IS NULL
   OR btrim(role_in_co) = ''
   OR permissions IS NULL
   OR is_admin IS NULL;

-- -----------------------------------------------------------------------------
-- 2) Helpers técnicos base de wrappers / claims / request context
-- -----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.eth_jwt_claims()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_claims text;
BEGIN
  v_claims := current_setting('request.jwt.claims', true);

  IF v_claims IS NULL OR btrim(v_claims) = '' THEN
    RETURN '{}'::jsonb;
  END IF;

  RETURN v_claims::jsonb;
EXCEPTION
  WHEN OTHERS THEN
    RETURN '{}'::jsonb;
END;
$$;

COMMENT ON FUNCTION public.eth_jwt_claims() IS
'Devuelve los claims JWT del contexto actual como jsonb de forma segura.';

CREATE OR REPLACE FUNCTION public.eth_request_headers()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_headers text;
BEGIN
  v_headers := current_setting('request.headers', true);

  IF v_headers IS NULL OR btrim(v_headers) = '' THEN
    RETURN '{}'::jsonb;
  END IF;

  RETURN v_headers::jsonb;
EXCEPTION
  WHEN OTHERS THEN
    RETURN '{}'::jsonb;
END;
$$;

COMMENT ON FUNCTION public.eth_request_headers() IS
'Devuelve request.headers del contexto PostgREST/Supabase como jsonb si existe.';

CREATE OR REPLACE FUNCTION public.eth_request_ip()
RETURNS inet
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_headers jsonb;
  v_ip_text text;
BEGIN
  v_headers := public.eth_request_headers();

  v_ip_text := COALESCE(
    NULLIF(split_part(COALESCE(v_headers->>'x-forwarded-for', ''), ',', 1), ''),
    NULLIF(v_headers->>'x-real-ip', ''),
    NULLIF(v_headers->>'cf-connecting-ip', ''),
    NULLIF(v_headers->>'fly-client-ip', '')
  );

  IF v_ip_text IS NULL OR btrim(v_ip_text) = '' THEN
    RETURN NULL;
  END IF;

  RETURN trim(v_ip_text)::inet;
EXCEPTION
  WHEN OTHERS THEN
    RETURN NULL;
END;
$$;

COMMENT ON FUNCTION public.eth_request_ip() IS
'Extrae la IP cliente desde cabeceras típicas reverse proxy/CDN si están presentes.';

CREATE OR REPLACE FUNCTION public.eth_request_user_agent()
RETURNS text
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
  SELECT NULLIF(public.eth_request_headers()->>'user-agent', '');
$$;

COMMENT ON FUNCTION public.eth_request_user_agent() IS
'Devuelve User-Agent desde request.headers si está disponible.';

-- -----------------------------------------------------------------------------
-- 3) Helpers de identidad / usuario actual
-- -----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.eth_auth_uid()
RETURNS uuid
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid uuid;
BEGIN
  BEGIN
    v_uid := auth.uid();
    RETURN v_uid;
  EXCEPTION
    WHEN OTHERS THEN
      RETURN NULL;
  END;
END;
$$;

COMMENT ON FUNCTION public.eth_auth_uid() IS
'Wrapper tolerante de auth.uid().';

CREATE OR REPLACE FUNCTION public.eth_get_my_internal_id()
RETURNS uuid
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
SET row_security = on
AS $$
DECLARE
  v_auth_uid uuid;
  v_user_id uuid;
  v_has_auth_user_id boolean;
  v_has_supabase_user_id boolean;
  v_has_is_active boolean;
  v_has_deleted_at boolean;
BEGIN
  v_auth_uid := public.eth_auth_uid();

  IF v_auth_uid IS NULL THEN
    RETURN NULL;
  END IF;

  IF to_regclass('public.eth_users') IS NULL THEN
    RETURN NULL;
  END IF;

  SELECT EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name   = 'eth_users'
      AND column_name  = 'auth_user_id'
  ) INTO v_has_auth_user_id;

  SELECT EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name   = 'eth_users'
      AND column_name  = 'supabase_user_id'
  ) INTO v_has_supabase_user_id;

  SELECT EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name   = 'eth_users'
      AND column_name  = 'is_active'
  ) INTO v_has_is_active;

  SELECT EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name   = 'eth_users'
      AND column_name  = 'deleted_at'
  ) INTO v_has_deleted_at;

  IF v_has_auth_user_id THEN
    EXECUTE format(
      'SELECT id
         FROM public.eth_users
        WHERE auth_user_id = $1
          %s
          %s
        LIMIT 1',
      CASE WHEN v_has_is_active THEN 'AND COALESCE(is_active, true) = true' ELSE '' END,
      CASE WHEN v_has_deleted_at THEN 'AND deleted_at IS NULL' ELSE '' END
    )
    INTO v_user_id
    USING v_auth_uid;

    IF v_user_id IS NOT NULL THEN
      RETURN v_user_id;
    END IF;
  END IF;

  IF v_has_supabase_user_id THEN
    EXECUTE format(
      'SELECT id
         FROM public.eth_users
        WHERE supabase_user_id = $1
          %s
          %s
        LIMIT 1',
      CASE WHEN v_has_is_active THEN 'AND COALESCE(is_active, true) = true' ELSE '' END,
      CASE WHEN v_has_deleted_at THEN 'AND deleted_at IS NULL' ELSE '' END
    )
    INTO v_user_id
    USING v_auth_uid;

    IF v_user_id IS NOT NULL THEN
      RETURN v_user_id;
    END IF;
  END IF;

  EXECUTE format(
    'SELECT id
       FROM public.eth_users
      WHERE id = $1
        %s
        %s
      LIMIT 1',
    CASE WHEN v_has_is_active THEN 'AND COALESCE(is_active, true) = true' ELSE '' END,
    CASE WHEN v_has_deleted_at THEN 'AND deleted_at IS NULL' ELSE '' END
  )
  INTO v_user_id
  USING v_auth_uid;

  RETURN v_user_id;
END;
$$;

COMMENT ON FUNCTION public.eth_get_my_internal_id() IS
'Devuelve el id interno de eth_users asociado al usuario autenticado.';

CREATE OR REPLACE FUNCTION public.eth_current_user_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT public.eth_get_my_internal_id();
$$;

COMMENT ON FUNCTION public.eth_current_user_id() IS
'Alias estable del id interno actual del usuario.';

-- -----------------------------------------------------------------------------
-- 4) Helpers de rol / nivel / compañía actual
-- -----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.eth_current_company_id()
RETURNS uuid
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_claims jsonb;
  v_value text;
  v_uuid uuid;
BEGIN
  v_claims := public.eth_jwt_claims();

  v_value := COALESCE(
    NULLIF(v_claims->>'company_id', ''),
    NULLIF(v_claims->>'current_company_id', ''),
    NULLIF(current_setting('app.current_company_id', true), '')
  );

  IF v_value IS NULL THEN
    RETURN NULL;
  END IF;

  BEGIN
    v_uuid := v_value::uuid;
    RETURN v_uuid;
  EXCEPTION
    WHEN OTHERS THEN
      RETURN NULL;
  END;
END;
$$;

COMMENT ON FUNCTION public.eth_current_company_id() IS
'Devuelve la compañía activa desde claims o app.current_company_id si existe.';

CREATE OR REPLACE FUNCTION public.eth_get_my_security_level()
RETURNS integer
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
SET row_security = on
AS $$
DECLARE
  v_claims jsonb;
  v_user_id uuid;
  v_level_text text;
  v_level_int integer;
  v_has_col boolean;
BEGIN
  v_claims := public.eth_jwt_claims();

  v_level_text := COALESCE(
    NULLIF(v_claims->>'security_level', ''),
    NULLIF(v_claims->>'securityLevel', '')
  );

  IF v_level_text IS NOT NULL THEN
    BEGIN
      RETURN v_level_text::integer;
    EXCEPTION WHEN OTHERS THEN
      NULL;
    END;
  END IF;

  v_user_id := public.eth_current_user_id();

  IF v_user_id IS NULL OR to_regclass('public.eth_users') IS NULL THEN
    RETURN 3;
  END IF;

  SELECT EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name   = 'eth_users'
      AND column_name  = 'security_level'
  ) INTO v_has_col;

  IF v_has_col THEN
    EXECUTE $sql$
      SELECT security_level
      FROM public.eth_users
      WHERE id = $1
      LIMIT 1
    $sql$
    INTO v_level_int
    USING v_user_id;

    RETURN COALESCE(v_level_int, 3);
  END IF;

  RETURN 3;
END;
$$;

COMMENT ON FUNCTION public.eth_get_my_security_level() IS
'Obtiene el nivel de seguridad actual del usuario desde claims o eth_users.security_level.';

CREATE OR REPLACE FUNCTION public.eth_current_security_level()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT public.eth_get_my_security_level()::text;
$$;

COMMENT ON FUNCTION public.eth_current_security_level() IS
'Alias estable del nivel de seguridad actual en formato texto.';

CREATE OR REPLACE FUNCTION public.eth_is_service_role()
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_claim_role text;
  v_auth_role text;
BEGIN
  v_claim_role := COALESCE(
    NULLIF(current_setting('request.jwt.claim.role', true), ''),
    NULLIF(public.eth_jwt_claims()->>'role', '')
  );

  BEGIN
    v_auth_role := auth.role();
  EXCEPTION WHEN OTHERS THEN
    v_auth_role := NULL;
  END;

  RETURN (COALESCE(v_claim_role, '') = 'service_role')
      OR (COALESCE(v_auth_role, '')  = 'service_role')
      OR (current_user = 'service_role');
END;
$$;

COMMENT ON FUNCTION public.eth_is_service_role() IS
'Indica si el contexto actual corresponde a service_role.';

CREATE OR REPLACE FUNCTION public.eth_is_super_admin()
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_claims jsonb;
  v_user_id uuid;
  v_result boolean := false;
  v_has_col boolean;
BEGIN
  IF public.eth_is_service_role() THEN
    RETURN true;
  END IF;

  v_claims := public.eth_jwt_claims();

  IF COALESCE((v_claims->>'is_super_admin')::boolean, false) THEN
    RETURN true;
  END IF;

  v_user_id := public.eth_current_user_id();

  IF v_user_id IS NULL OR to_regclass('public.eth_users') IS NULL THEN
    RETURN false;
  END IF;

  SELECT EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name   = 'eth_users'
      AND column_name  = 'is_super_admin'
  ) INTO v_has_col;

  IF v_has_col THEN
    EXECUTE $sql$
      SELECT COALESCE(is_super_admin, false)
      FROM public.eth_users
      WHERE id = $1
      LIMIT 1
    $sql$
    INTO v_result
    USING v_user_id;

    RETURN COALESCE(v_result, false);
  END IF;

  RETURN false;
END;
$$;

COMMENT ON FUNCTION public.eth_is_super_admin() IS
'Indica si el usuario actual tiene perfil super admin.';

CREATE OR REPLACE FUNCTION public.eth_is_admin()
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
SET row_security = on
AS $$
DECLARE
  v_user_id uuid;
  v_result boolean := false;
  v_has_role_in_co boolean;
  v_has_is_admin boolean;
BEGIN
  IF public.eth_is_service_role() OR public.eth_is_super_admin() THEN
    RETURN true;
  END IF;

  IF public.eth_get_my_security_level() >= 9 THEN
    RETURN true;
  END IF;

  v_user_id := public.eth_current_user_id();

  IF v_user_id IS NULL OR to_regclass('public.eth_user_companies') IS NULL THEN
    RETURN false;
  END IF;

  SELECT EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name   = 'eth_user_companies'
      AND column_name  = 'role_in_co'
  ) INTO v_has_role_in_co;

  IF v_has_role_in_co THEN
    EXECUTE $sql$
      SELECT EXISTS (
        SELECT 1
        FROM public.eth_user_companies uc
        WHERE uc.user_id = $1
          AND COALESCE(uc.is_active, true) = true
          AND upper(COALESCE(uc.role_in_co::text, '')) IN ('ADMIN', 'OWNER')
      )
    $sql$
    INTO v_result
    USING v_user_id;

    IF COALESCE(v_result, false) THEN
      RETURN true;
    END IF;
  END IF;

  SELECT EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name   = 'eth_user_companies'
      AND column_name  = 'is_admin'
  ) INTO v_has_is_admin;

  IF v_has_is_admin THEN
    EXECUTE $sql$
      SELECT EXISTS (
        SELECT 1
        FROM public.eth_user_companies uc
        WHERE uc.user_id = $1
          AND COALESCE(uc.is_active, true) = true
          AND COALESCE(uc.is_admin, false) = true
      )
    $sql$
    INTO v_result
    USING v_user_id;

    RETURN COALESCE(v_result, false);
  END IF;

  RETURN false;
END;
$$;

COMMENT ON FUNCTION public.eth_is_admin() IS
'Indica si el usuario actual es admin global o admin/owner en alguna compañía.';

CREATE OR REPLACE FUNCTION public.eth_has_company_access(p_company_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
SET row_security = on
AS $$
  SELECT
    CASE
      WHEN p_company_id IS NULL THEN false
      WHEN public.eth_is_service_role() OR public.eth_is_super_admin() OR public.eth_is_admin() THEN true
      ELSE EXISTS (
        SELECT 1
        FROM public.eth_user_companies uc
        WHERE uc.user_id = public.eth_get_my_internal_id()
          AND COALESCE(uc.is_active, true) = true
          AND uc.company_id = p_company_id
      )
    END
$$;

COMMENT ON FUNCTION public.eth_has_company_access(uuid) IS
'Indica si el usuario actual pertenece activamente a la compañía dada.';

CREATE OR REPLACE FUNCTION public.eth_can_manage_company(p_company_id uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_user_id uuid;
  v_result boolean := false;
  v_has_role_in_co boolean;
  v_has_is_admin boolean;
BEGIN
  IF p_company_id IS NULL THEN
    RETURN false;
  END IF;

  IF public.eth_is_service_role() OR public.eth_is_super_admin() THEN
    RETURN true;
  END IF;

  IF public.eth_get_my_security_level() >= 9 THEN
    RETURN true;
  END IF;

  v_user_id := public.eth_current_user_id();

  IF v_user_id IS NULL OR to_regclass('public.eth_user_companies') IS NULL THEN
    RETURN false;
  END IF;

  SELECT EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name   = 'eth_user_companies'
      AND column_name  = 'role_in_co'
  ) INTO v_has_role_in_co;

  IF v_has_role_in_co THEN
    EXECUTE $sql$
      SELECT EXISTS (
        SELECT 1
        FROM public.eth_user_companies uc
        WHERE uc.user_id = $1
          AND uc.company_id = $2
          AND COALESCE(uc.is_active, true) = true
          AND upper(COALESCE(uc.role_in_co::text, '')) IN ('OWNER', 'ADMIN', 'MANAGER')
      )
    $sql$
    INTO v_result
    USING v_user_id, p_company_id;

    IF COALESCE(v_result, false) THEN
      RETURN true;
    END IF;
  END IF;

  SELECT EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name   = 'eth_user_companies'
      AND column_name  = 'is_admin'
  ) INTO v_has_is_admin;

  IF v_has_is_admin THEN
    EXECUTE $sql$
      SELECT EXISTS (
        SELECT 1
        FROM public.eth_user_companies uc
        WHERE uc.user_id = $1
          AND uc.company_id = $2
          AND COALESCE(uc.is_active, true) = true
          AND COALESCE(uc.is_admin, false) = true
      )
    $sql$
    INTO v_result
    USING v_user_id, p_company_id;

    RETURN COALESCE(v_result, false);
  END IF;

  RETURN false;
END;
$$;

COMMENT ON FUNCTION public.eth_can_manage_company(uuid) IS
'Indica si el usuario actual puede administrar la compañía dada.';

-- -----------------------------------------------------------------------------
-- 5) Network / MFA helpers absorbidos de SECURITY_FOUNDATION
-- -----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.eth_is_request_from_allowed_network(p_rule jsonb)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_ip inet;
  v_item text;
BEGIN
  IF p_rule IS NULL OR p_rule = '{}'::jsonb THEN
    RETURN true;
  END IF;

  v_ip := public.eth_request_ip();

  IF v_ip IS NULL THEN
    IF jsonb_typeof(p_rule->'allow_cidrs') = 'array' AND jsonb_array_length(p_rule->'allow_cidrs') > 0 THEN
      RETURN false;
    END IF;
    RETURN true;
  END IF;

  IF jsonb_typeof(p_rule->'deny_cidrs') = 'array' THEN
    FOR v_item IN
      SELECT jsonb_array_elements_text(p_rule->'deny_cidrs')
    LOOP
      BEGIN
        IF v_ip << v_item::cidr THEN
          RETURN false;
        END IF;
      EXCEPTION WHEN OTHERS THEN
        NULL;
      END;
    END LOOP;
  END IF;

  IF jsonb_typeof(p_rule->'allow_cidrs') = 'array' THEN
    FOR v_item IN
      SELECT jsonb_array_elements_text(p_rule->'allow_cidrs')
    LOOP
      BEGIN
        IF v_ip << v_item::cidr THEN
          RETURN true;
        END IF;
      EXCEPTION WHEN OTHERS THEN
        NULL;
      END;
    END LOOP;

    RETURN false;
  END IF;

  RETURN true;
END;
$$;

COMMENT ON FUNCTION public.eth_is_request_from_allowed_network(jsonb) IS
'Valida si la IP actual entra en allow_cidrs y no entra en deny_cidrs.';

CREATE OR REPLACE FUNCTION public.eth_is_mfa_verified()
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_claims jsonb;
  v_aal text;
  v_amr jsonb;
  v_item jsonb;
BEGIN
  v_claims := public.eth_jwt_claims();

  v_aal := lower(COALESCE(v_claims->>'aal', v_claims->>'acr', ''));

  IF v_aal IN ('aal2', 'aal3', 'urn:mace:incommon:iap:silver', 'urn:mace:incommon:iap:gold') THEN
    RETURN true;
  END IF;

  v_amr := v_claims->'amr';

  IF jsonb_typeof(v_amr) = 'array' THEN
    FOR v_item IN
      SELECT value
      FROM jsonb_array_elements(v_amr)
    LOOP
      IF lower(COALESCE(v_item->>'method', v_item::text, '')) ~ '(totp|otp|mfa|sms|webauthn|authenticator)' THEN
        RETURN true;
      END IF;
    END LOOP;
  END IF;

  RETURN false;
END;
$$;

COMMENT ON FUNCTION public.eth_is_mfa_verified() IS
'Intenta determinar si la sesión actual tiene MFA verificado a partir de claims JWT.';

-- -----------------------------------------------------------------------------
-- 6) Catálogo de permisos / plantillas / overrides
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.eth_permissions (
  code               text PRIMARY KEY,
  module_key         text NULL,
  description        text NULL,
  network_policy     jsonb NOT NULL DEFAULT '{}'::jsonb,
  requires_mfa       boolean NOT NULL DEFAULT false,
  created_at         timestamptz NOT NULL DEFAULT now(),
  updated_at         timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.eth_permission_templates (
  role_key           text PRIMARY KEY,
  permissions        jsonb NOT NULL DEFAULT '[]'::jsonb,
  description        text NULL,
  created_at         timestamptz NOT NULL DEFAULT now(),
  updated_at         timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.eth_user_permission_overrides (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id            uuid NOT NULL,
  company_id         uuid NULL,
  permission_code    text NOT NULL,
  effect             text NOT NULL CHECK (effect IN ('ALLOW', 'DENY')),
  reason             text NULL,
  created_at         timestamptz NOT NULL DEFAULT now(),
  updated_at         timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, company_id, permission_code)
);

DO $$
BEGIN
  IF to_regclass('public.eth_user_permission_overrides') IS NOT NULL
     AND to_regclass('public.eth_users') IS NOT NULL THEN
    BEGIN
      ALTER TABLE public.eth_user_permission_overrides
        ADD CONSTRAINT eth_user_permission_overrides_user_id_fkey
        FOREIGN KEY (user_id)
        REFERENCES public.eth_users(id)
        ON DELETE CASCADE;
    EXCEPTION WHEN duplicate_object THEN NULL;
    END;
  END IF;

  IF to_regclass('public.eth_user_permission_overrides') IS NOT NULL
     AND to_regclass('public.eth_companies') IS NOT NULL THEN
    BEGIN
      ALTER TABLE public.eth_user_permission_overrides
        ADD CONSTRAINT eth_user_permission_overrides_company_id_fkey
        FOREIGN KEY (company_id)
        REFERENCES public.eth_companies(id)
        ON DELETE CASCADE;
    EXCEPTION WHEN duplicate_object THEN NULL;
    END;
  END IF;

  IF to_regclass('public.eth_user_permission_overrides') IS NOT NULL
     AND to_regclass('public.eth_permissions') IS NOT NULL THEN
    BEGIN
      ALTER TABLE public.eth_user_permission_overrides
        ADD CONSTRAINT eth_user_permission_overrides_permission_code_fkey
        FOREIGN KEY (permission_code)
        REFERENCES public.eth_permissions(code)
        ON DELETE CASCADE;
    EXCEPTION WHEN duplicate_object THEN NULL;
    END;
  END IF;
END
$$;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM pg_proc
    WHERE pronamespace = 'public'::regnamespace
      AND proname = 'eth_set_updated_at'
  ) THEN
    BEGIN
      DROP TRIGGER IF EXISTS trg_eth_permissions_updated_at ON public.eth_permissions;
      CREATE TRIGGER trg_eth_permissions_updated_at
      BEFORE UPDATE ON public.eth_permissions
      FOR EACH ROW
      EXECUTE FUNCTION public.eth_set_updated_at();
    EXCEPTION WHEN OTHERS THEN NULL;
    END;

    BEGIN
      DROP TRIGGER IF EXISTS trg_eth_permission_templates_updated_at ON public.eth_permission_templates;
      CREATE TRIGGER trg_eth_permission_templates_updated_at
      BEFORE UPDATE ON public.eth_permission_templates
      FOR EACH ROW
      EXECUTE FUNCTION public.eth_set_updated_at();
    EXCEPTION WHEN OTHERS THEN NULL;
    END;

    BEGIN
      DROP TRIGGER IF EXISTS trg_eth_user_permission_overrides_updated_at ON public.eth_user_permission_overrides;
      CREATE TRIGGER trg_eth_user_permission_overrides_updated_at
      BEFORE UPDATE ON public.eth_user_permission_overrides
      FOR EACH ROW
      EXECUTE FUNCTION public.eth_set_updated_at();
    EXCEPTION WHEN OTHERS THEN NULL;
    END;
  END IF;
END
$$;

-- -----------------------------------------------------------------------------
-- 7) Permission engine defensivo
-- -----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.eth_check_permission(
  p_permission_code text,
  p_company_id uuid DEFAULT NULL
)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_user_id uuid;
  v_company_id uuid;
  v_result boolean := false;
  v_perm_exists boolean := false;
  v_requires_mfa boolean := false;
  v_network_policy jsonb := '{}'::jsonb;
  v_has_permissions_col boolean := false;
  v_has_role_in_co boolean := false;
BEGIN
  IF p_permission_code IS NULL OR btrim(p_permission_code) = '' THEN
    RETURN false;
  END IF;

  IF public.eth_is_service_role() OR public.eth_is_super_admin() THEN
    RETURN true;
  END IF;

  v_user_id := public.eth_current_user_id();
  v_company_id := COALESCE(p_company_id, public.eth_current_company_id());

  IF v_user_id IS NULL THEN
    RETURN false;
  END IF;

  IF to_regclass('public.eth_permissions') IS NOT NULL THEN
    SELECT EXISTS (
      SELECT 1
      FROM public.eth_permissions p
      WHERE p.code = p_permission_code
    )
    INTO v_perm_exists;

    IF v_perm_exists THEN
      SELECT
        COALESCE(p.requires_mfa, false),
        COALESCE(p.network_policy, '{}'::jsonb)
      INTO
        v_requires_mfa,
        v_network_policy
      FROM public.eth_permissions p
      WHERE p.code = p_permission_code
      LIMIT 1;

      IF v_requires_mfa AND NOT public.eth_is_mfa_verified() THEN
        RETURN false;
      END IF;

      IF NOT public.eth_is_request_from_allowed_network(v_network_policy) THEN
        RETURN false;
      END IF;
    END IF;
  END IF;

  IF to_regclass('public.eth_user_permission_overrides') IS NOT NULL THEN
    SELECT EXISTS (
      SELECT 1
      FROM public.eth_user_permission_overrides o
      WHERE o.user_id = v_user_id
        AND o.permission_code = p_permission_code
        AND (o.company_id IS NULL OR o.company_id = v_company_id)
        AND o.effect = 'DENY'
    )
    INTO v_result;

    IF COALESCE(v_result, false) THEN
      RETURN false;
    END IF;
  END IF;

  IF to_regclass('public.eth_user_permission_overrides') IS NOT NULL THEN
    SELECT EXISTS (
      SELECT 1
      FROM public.eth_user_permission_overrides o
      WHERE o.user_id = v_user_id
        AND o.permission_code = p_permission_code
        AND (o.company_id IS NULL OR o.company_id = v_company_id)
        AND o.effect = 'ALLOW'
    )
    INTO v_result;

    IF COALESCE(v_result, false) THEN
      RETURN true;
    END IF;
  END IF;

  IF v_company_id IS NOT NULL AND NOT public.eth_has_company_access(v_company_id) THEN
    RETURN false;
  END IF;

  IF to_regclass('public.eth_user_companies') IS NOT NULL THEN
    SELECT EXISTS (
      SELECT 1
      FROM information_schema.columns
      WHERE table_schema = 'public'
        AND table_name   = 'eth_user_companies'
        AND column_name  = 'permissions'
    )
    INTO v_has_permissions_col;

    IF v_has_permissions_col THEN
      EXECUTE $sql$
        SELECT EXISTS (
          SELECT 1
          FROM public.eth_user_companies uc
          WHERE uc.user_id = $1
            AND COALESCE(uc.is_active, true) = true
            AND ($2 IS NULL OR uc.company_id = $2)
            AND (
              (
                jsonb_typeof(COALESCE(uc.permissions, '[]'::jsonb)) = 'array'
                AND COALESCE(uc.permissions, '[]'::jsonb) ? $3
              )
              OR
              (
                jsonb_typeof(COALESCE(uc.permissions, '{}'::jsonb)) = 'object'
                AND COALESCE((uc.permissions ->> $3)::boolean, false) = true
              )
            )
        )
      $sql$
      INTO v_result
      USING v_user_id, v_company_id, p_permission_code;

      IF COALESCE(v_result, false) THEN
        RETURN true;
      END IF;
    END IF;
  END IF;

  IF to_regclass('public.eth_user_companies') IS NOT NULL
     AND to_regclass('public.eth_permission_templates') IS NOT NULL
  THEN
    SELECT EXISTS (
      SELECT 1
      FROM information_schema.columns
      WHERE table_schema = 'public'
        AND table_name   = 'eth_user_companies'
        AND column_name  = 'role_in_co'
    )
    INTO v_has_role_in_co;

    IF v_has_role_in_co THEN
      EXECUTE $sql$
        SELECT EXISTS (
          SELECT 1
          FROM public.eth_user_companies uc
          JOIN public.eth_permission_templates t
            ON lower(t.role_key) = lower(COALESCE(uc.role_in_co::text, ''))
          WHERE uc.user_id = $1
            AND COALESCE(uc.is_active, true) = true
            AND ($2 IS NULL OR uc.company_id = $2)
            AND (
              (
                jsonb_typeof(COALESCE(t.permissions, '[]'::jsonb)) = 'array'
                AND COALESCE(t.permissions, '[]'::jsonb) ? $3
              )
              OR
              (
                jsonb_typeof(COALESCE(t.permissions, '{}'::jsonb)) = 'object'
                AND COALESCE((t.permissions ->> $3)::boolean, false) = true
              )
            )
        )
      $sql$
      INTO v_result
      USING v_user_id, v_company_id, p_permission_code;

      IF COALESCE(v_result, false) THEN
        RETURN true;
      END IF;
    END IF;
  END IF;

  RETURN false;
END;
$$;

COMMENT ON FUNCTION public.eth_check_permission(text, uuid) IS
'Motor de permisos efectivo: super admin -> deny override -> allow override -> permisos directos/plantilla -> deny default.';

CREATE OR REPLACE FUNCTION public.eth_check_permission(
  p_company_id uuid,
  p_permission_code text
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT public.eth_check_permission(p_permission_code, p_company_id);
$$;

COMMENT ON FUNCTION public.eth_check_permission(uuid, text) IS
'Overload del motor de permisos con orden (company_id, permission_code).';

-- -----------------------------------------------------------------------------
-- 8) Grants / revokes core
-- -----------------------------------------------------------------------------
DO $$
BEGIN
  IF to_regclass('public.eth_users') IS NOT NULL THEN
    REVOKE ALL ON public.eth_users FROM PUBLIC;
    GRANT SELECT, INSERT, DELETE ON public.eth_users TO authenticated;
    GRANT ALL ON public.eth_users TO service_role;
  END IF;

  IF to_regclass('public.eth_companies') IS NOT NULL THEN
    REVOKE ALL ON public.eth_companies FROM PUBLIC;
    GRANT SELECT, INSERT, UPDATE, DELETE ON public.eth_companies TO authenticated;
    GRANT ALL ON public.eth_companies TO service_role;
  END IF;

  IF to_regclass('public.eth_user_companies') IS NOT NULL THEN
    REVOKE ALL ON public.eth_user_companies FROM PUBLIC;
    GRANT SELECT, INSERT, UPDATE, DELETE ON public.eth_user_companies TO authenticated;
    GRANT ALL ON public.eth_user_companies TO service_role;
  END IF;

  IF to_regclass('public.eth_departments') IS NOT NULL THEN
    REVOKE ALL ON public.eth_departments FROM PUBLIC;
    GRANT SELECT, INSERT, UPDATE, DELETE ON public.eth_departments TO authenticated;
    GRANT ALL ON public.eth_departments TO service_role;
  END IF;

  IF to_regclass('public.eth_permissions') IS NOT NULL THEN
    REVOKE ALL ON public.eth_permissions FROM PUBLIC;
    GRANT SELECT ON public.eth_permissions TO authenticated;
    GRANT ALL ON public.eth_permissions TO service_role;
  END IF;

  IF to_regclass('public.eth_permission_templates') IS NOT NULL THEN
    REVOKE ALL ON public.eth_permission_templates FROM PUBLIC;
    GRANT SELECT ON public.eth_permission_templates TO authenticated;
    GRANT ALL ON public.eth_permission_templates TO service_role;
  END IF;

  IF to_regclass('public.eth_user_permission_overrides') IS NOT NULL THEN
    REVOKE ALL ON public.eth_user_permission_overrides FROM PUBLIC;
    GRANT SELECT, INSERT, UPDATE, DELETE ON public.eth_user_permission_overrides TO authenticated;
    GRANT ALL ON public.eth_user_permission_overrides TO service_role;
  END IF;
END
$$;

-- Hardening anti-escalada: eth_users sólo permite UPDATE seguro a cliente
REVOKE UPDATE ON TABLE public.eth_users FROM authenticated;
GRANT UPDATE (email, full_name, metadata) ON TABLE public.eth_users TO authenticated;
GRANT SELECT ON TABLE public.eth_users TO authenticated;

DO $$
DECLARE
  r record;
BEGIN
  FOR r IN
    SELECT sequence_schema, sequence_name
    FROM information_schema.sequences
    WHERE sequence_schema = 'public'
  LOOP
    EXECUTE format('GRANT USAGE, SELECT ON SEQUENCE %I.%I TO authenticated', r.sequence_schema, r.sequence_name);
    EXECUTE format('GRANT ALL ON SEQUENCE %I.%I TO service_role', r.sequence_schema, r.sequence_name);
  END LOOP;
END
$$;

REVOKE ALL ON FUNCTION public.eth_is_service_role() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.eth_get_my_internal_id() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.eth_get_my_security_level() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.eth_is_admin() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.eth_has_company_access(uuid) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.eth_jwt_claims() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.eth_request_headers() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.eth_request_ip() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.eth_request_user_agent() TO authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.eth_auth_uid() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.eth_get_my_internal_id() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.eth_current_user_id() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.eth_current_company_id() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.eth_get_my_security_level() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.eth_current_security_level() TO authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.eth_is_service_role() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.eth_is_super_admin() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.eth_is_admin() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.eth_has_company_access(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.eth_can_manage_company(uuid) TO authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.eth_is_request_from_allowed_network(jsonb) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.eth_is_mfa_verified() TO authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.eth_check_permission(text, uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.eth_check_permission(uuid, text) TO authenticated, service_role;

-- -----------------------------------------------------------------------------
-- 9) Default privileges
-- -----------------------------------------------------------------------------
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO authenticated;

ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT ALL ON TABLES TO service_role;

ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT USAGE, SELECT ON SEQUENCES TO authenticated;

ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT ALL ON SEQUENCES TO service_role;

ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT EXECUTE ON FUNCTIONS TO authenticated, service_role;

-- -----------------------------------------------------------------------------
-- 10) RLS helper
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION private.eth_drop_policy_if_exists(
  p_schema_name text,
  p_table_name  text,
  p_policy_name text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = p_schema_name
      AND tablename  = p_table_name
      AND policyname = p_policy_name
  ) THEN
    EXECUTE format(
      'DROP POLICY %I ON %I.%I',
      p_policy_name, p_schema_name, p_table_name
    );
  END IF;
END;
$$;

GRANT EXECUTE ON FUNCTION private.eth_drop_policy_if_exists(text, text, text) TO service_role;

-- -----------------------------------------------------------------------------
-- 11) RLS base: eth_users
-- -----------------------------------------------------------------------------
DO $$
BEGIN
  IF to_regclass('public.eth_users') IS NOT NULL THEN
    EXECUTE 'ALTER TABLE public.eth_users ENABLE ROW LEVEL SECURITY';
    EXECUTE 'ALTER TABLE public.eth_users FORCE ROW LEVEL SECURITY';

    PERFORM private.eth_drop_policy_if_exists('public', 'eth_users', 'eth_users_select_self_or_admin');
    PERFORM private.eth_drop_policy_if_exists('public', 'eth_users', 'eth_users_insert_admin_only');
    PERFORM private.eth_drop_policy_if_exists('public', 'eth_users', 'eth_users_update_self_or_admin');
    PERFORM private.eth_drop_policy_if_exists('public', 'eth_users', 'eth_users_delete_super_admin_only');

    EXECUTE $sql$
      CREATE POLICY eth_users_select_self_or_admin
      ON public.eth_users
      FOR SELECT
      TO authenticated
      USING (
        public.eth_is_service_role()
        OR public.eth_is_super_admin()
        OR id = public.eth_current_user_id()
      )
    $sql$;

    EXECUTE $sql$
      CREATE POLICY eth_users_insert_admin_only
      ON public.eth_users
      FOR INSERT
      TO authenticated
      WITH CHECK (
        public.eth_is_service_role()
        OR public.eth_is_super_admin()
        OR public.eth_is_admin()
      )
    $sql$;

    EXECUTE $sql$
      CREATE POLICY eth_users_update_self_or_admin
      ON public.eth_users
      FOR UPDATE
      TO authenticated
      USING (
        public.eth_is_service_role()
        OR public.eth_is_super_admin()
        OR id = public.eth_current_user_id()
      )
      WITH CHECK (
        public.eth_is_service_role()
        OR public.eth_is_super_admin()
        OR id = public.eth_current_user_id()
      )
    $sql$;

    EXECUTE $sql$
      CREATE POLICY eth_users_delete_super_admin_only
      ON public.eth_users
      FOR DELETE
      TO authenticated
      USING (
        public.eth_is_service_role()
        OR public.eth_is_super_admin()
      )
    $sql$;
  END IF;
END
$$;

-- -----------------------------------------------------------------------------
-- 12) RLS base: eth_companies
-- -----------------------------------------------------------------------------
DO $$
BEGIN
  IF to_regclass('public.eth_companies') IS NOT NULL THEN
    EXECUTE 'ALTER TABLE public.eth_companies ENABLE ROW LEVEL SECURITY';
    EXECUTE 'ALTER TABLE public.eth_companies FORCE ROW LEVEL SECURITY';

    PERFORM private.eth_drop_policy_if_exists('public', 'eth_companies', 'eth_companies_select_member');
    PERFORM private.eth_drop_policy_if_exists('public', 'eth_companies', 'eth_companies_insert_admin_only');
    PERFORM private.eth_drop_policy_if_exists('public', 'eth_companies', 'eth_companies_update_manager');
    PERFORM private.eth_drop_policy_if_exists('public', 'eth_companies', 'eth_companies_delete_super_admin_only');

    EXECUTE $sql$
      CREATE POLICY eth_companies_select_member
      ON public.eth_companies
      FOR SELECT
      TO authenticated
      USING (
        public.eth_is_service_role()
        OR public.eth_is_super_admin()
        OR public.eth_has_company_access(id)
      )
    $sql$;

    EXECUTE $sql$
      CREATE POLICY eth_companies_insert_admin_only
      ON public.eth_companies
      FOR INSERT
      TO authenticated
      WITH CHECK (
        public.eth_is_service_role()
        OR public.eth_is_super_admin()
        OR public.eth_is_admin()
      )
    $sql$;

    EXECUTE $sql$
      CREATE POLICY eth_companies_update_manager
      ON public.eth_companies
      FOR UPDATE
      TO authenticated
      USING (
        public.eth_is_service_role()
        OR public.eth_is_super_admin()
        OR public.eth_can_manage_company(id)
      )
      WITH CHECK (
        public.eth_is_service_role()
        OR public.eth_is_super_admin()
        OR public.eth_can_manage_company(id)
      )
    $sql$;

    EXECUTE $sql$
      CREATE POLICY eth_companies_delete_super_admin_only
      ON public.eth_companies
      FOR DELETE
      TO authenticated
      USING (
        public.eth_is_service_role()
        OR public.eth_is_super_admin()
      )
    $sql$;
  END IF;
END
$$;

-- -----------------------------------------------------------------------------
-- 13) RLS base: eth_user_companies
-- -----------------------------------------------------------------------------
DO $$
BEGIN
  IF to_regclass('public.eth_user_companies') IS NOT NULL THEN
    EXECUTE 'ALTER TABLE public.eth_user_companies ENABLE ROW LEVEL SECURITY';
    EXECUTE 'ALTER TABLE public.eth_user_companies FORCE ROW LEVEL SECURITY';

    PERFORM private.eth_drop_policy_if_exists('public', 'eth_user_companies', 'eth_user_companies_select_self_or_company_admin');
    PERFORM private.eth_drop_policy_if_exists('public', 'eth_user_companies', 'eth_user_companies_insert_company_admin');
    PERFORM private.eth_drop_policy_if_exists('public', 'eth_user_companies', 'eth_user_companies_update_company_admin');
    PERFORM private.eth_drop_policy_if_exists('public', 'eth_user_companies', 'eth_user_companies_delete_company_admin');

    EXECUTE $sql$
      CREATE POLICY eth_user_companies_select_self_or_company_admin
      ON public.eth_user_companies
      FOR SELECT
      TO authenticated
      USING (
        public.eth_is_service_role()
        OR public.eth_is_super_admin()
        OR user_id = public.eth_current_user_id()
        OR public.eth_can_manage_company(company_id)
      )
    $sql$;

    EXECUTE $sql$
      CREATE POLICY eth_user_companies_insert_company_admin
      ON public.eth_user_companies
      FOR INSERT
      TO authenticated
      WITH CHECK (
        public.eth_is_service_role()
        OR public.eth_is_super_admin()
        OR public.eth_can_manage_company(company_id)
      )
    $sql$;

    EXECUTE $sql$
      CREATE POLICY eth_user_companies_update_company_admin
      ON public.eth_user_companies
      FOR UPDATE
      TO authenticated
      USING (
        public.eth_is_service_role()
        OR public.eth_is_super_admin()
        OR public.eth_can_manage_company(company_id)
      )
      WITH CHECK (
        public.eth_is_service_role()
        OR public.eth_is_super_admin()
        OR public.eth_can_manage_company(company_id)
      )
    $sql$;

    EXECUTE $sql$
      CREATE POLICY eth_user_companies_delete_company_admin
      ON public.eth_user_companies
      FOR DELETE
      TO authenticated
      USING (
        public.eth_is_service_role()
        OR public.eth_is_super_admin()
        OR public.eth_can_manage_company(company_id)
      )
    $sql$;
  END IF;
END
$$;

-- -----------------------------------------------------------------------------
-- 14) RLS base: eth_departments
-- -----------------------------------------------------------------------------
DO $$
DECLARE
  v_has_company_id boolean := false;
BEGIN
  IF to_regclass('public.eth_departments') IS NOT NULL THEN
    EXECUTE 'ALTER TABLE public.eth_departments ENABLE ROW LEVEL SECURITY';
    EXECUTE 'ALTER TABLE public.eth_departments FORCE ROW LEVEL SECURITY';

    SELECT EXISTS (
      SELECT 1
      FROM information_schema.columns
      WHERE table_schema = 'public'
        AND table_name   = 'eth_departments'
        AND column_name  = 'company_id'
    )
    INTO v_has_company_id;

    PERFORM private.eth_drop_policy_if_exists('public', 'eth_departments', 'eth_departments_select_member');
    PERFORM private.eth_drop_policy_if_exists('public', 'eth_departments', 'eth_departments_insert_manager');
    PERFORM private.eth_drop_policy_if_exists('public', 'eth_departments', 'eth_departments_update_manager');
    PERFORM private.eth_drop_policy_if_exists('public', 'eth_departments', 'eth_departments_delete_manager');

    IF v_has_company_id THEN
      EXECUTE $sql$
        CREATE POLICY eth_departments_select_member
        ON public.eth_departments
        FOR SELECT
        TO authenticated
        USING (
          public.eth_is_service_role()
          OR public.eth_is_super_admin()
          OR public.eth_has_company_access(company_id)
        )
      $sql$;

      EXECUTE $sql$
        CREATE POLICY eth_departments_insert_manager
        ON public.eth_departments
        FOR INSERT
        TO authenticated
        WITH CHECK (
          public.eth_is_service_role()
          OR public.eth_is_super_admin()
          OR public.eth_can_manage_company(company_id)
        )
      $sql$;

      EXECUTE $sql$
        CREATE POLICY eth_departments_update_manager
        ON public.eth_departments
        FOR UPDATE
        TO authenticated
        USING (
          public.eth_is_service_role()
          OR public.eth_is_super_admin()
          OR public.eth_can_manage_company(company_id)
        )
        WITH CHECK (
          public.eth_is_service_role()
          OR public.eth_is_super_admin()
          OR public.eth_can_manage_company(company_id)
        )
      $sql$;

      EXECUTE $sql$
        CREATE POLICY eth_departments_delete_manager
        ON public.eth_departments
        FOR DELETE
        TO authenticated
        USING (
          public.eth_is_service_role()
          OR public.eth_is_super_admin()
          OR public.eth_can_manage_company(company_id)
        )
      $sql$;
    END IF;
  END IF;
END
$$;

-- -----------------------------------------------------------------------------
-- 15) RLS metadatos de permisos
-- -----------------------------------------------------------------------------
DO $$
BEGIN
  IF to_regclass('public.eth_permissions') IS NOT NULL THEN
    EXECUTE 'ALTER TABLE public.eth_permissions ENABLE ROW LEVEL SECURITY';
    EXECUTE 'ALTER TABLE public.eth_permissions FORCE ROW LEVEL SECURITY';

    PERFORM private.eth_drop_policy_if_exists('public', 'eth_permissions', 'eth_permissions_select_authenticated');
    PERFORM private.eth_drop_policy_if_exists('public', 'eth_permissions', 'eth_permissions_manage_super_admin');

    EXECUTE $sql$
      CREATE POLICY eth_permissions_select_authenticated
      ON public.eth_permissions
      FOR SELECT
      TO authenticated
      USING (
        public.eth_is_service_role()
        OR public.eth_is_super_admin()
        OR true
      )
    $sql$;

    EXECUTE $sql$
      CREATE POLICY eth_permissions_manage_super_admin
      ON public.eth_permissions
      FOR ALL
      TO authenticated
      USING (
        public.eth_is_service_role()
        OR public.eth_is_super_admin()
      )
      WITH CHECK (
        public.eth_is_service_role()
        OR public.eth_is_super_admin()
      )
    $sql$;
  END IF;

  IF to_regclass('public.eth_permission_templates') IS NOT NULL THEN
    EXECUTE 'ALTER TABLE public.eth_permission_templates ENABLE ROW LEVEL SECURITY';
    EXECUTE 'ALTER TABLE public.eth_permission_templates FORCE ROW LEVEL SECURITY';

    PERFORM private.eth_drop_policy_if_exists('public', 'eth_permission_templates', 'eth_permission_templates_select_authenticated');
    PERFORM private.eth_drop_policy_if_exists('public', 'eth_permission_templates', 'eth_permission_templates_manage_super_admin');

    EXECUTE $sql$
      CREATE POLICY eth_permission_templates_select_authenticated
      ON public.eth_permission_templates
      FOR SELECT
      TO authenticated
      USING (
        public.eth_is_service_role()
        OR public.eth_is_super_admin()
        OR true
      )
    $sql$;

    EXECUTE $sql$
      CREATE POLICY eth_permission_templates_manage_super_admin
      ON public.eth_permission_templates
      FOR ALL
      TO authenticated
      USING (
        public.eth_is_service_role()
        OR public.eth_is_super_admin()
      )
      WITH CHECK (
        public.eth_is_service_role()
        OR public.eth_is_super_admin()
      )
    $sql$;
  END IF;

  IF to_regclass('public.eth_user_permission_overrides') IS NOT NULL THEN
    EXECUTE 'ALTER TABLE public.eth_user_permission_overrides ENABLE ROW LEVEL SECURITY';
    EXECUTE 'ALTER TABLE public.eth_user_permission_overrides FORCE ROW LEVEL SECURITY';

    PERFORM private.eth_drop_policy_if_exists('public', 'eth_user_permission_overrides', 'eth_user_permission_overrides_select_admin');
    PERFORM private.eth_drop_policy_if_exists('public', 'eth_user_permission_overrides', 'eth_user_permission_overrides_manage_admin');

    EXECUTE $sql$
      CREATE POLICY eth_user_permission_overrides_select_admin
      ON public.eth_user_permission_overrides
      FOR SELECT
      TO authenticated
      USING (
        public.eth_is_service_role()
        OR public.eth_is_super_admin()
        OR (company_id IS NOT NULL AND public.eth_can_manage_company(company_id))
        OR user_id = public.eth_current_user_id()
      )
    $sql$;

    EXECUTE $sql$
      CREATE POLICY eth_user_permission_overrides_manage_admin
      ON public.eth_user_permission_overrides
      FOR ALL
      TO authenticated
      USING (
        public.eth_is_service_role()
        OR public.eth_is_super_admin()
        OR (company_id IS NOT NULL AND public.eth_can_manage_company(company_id))
      )
      WITH CHECK (
        public.eth_is_service_role()
        OR public.eth_is_super_admin()
        OR (company_id IS NOT NULL AND public.eth_can_manage_company(company_id))
      )
    $sql$;
  END IF;
END
$$;

-- -----------------------------------------------------------------------------
-- 16) Seeds mínimas RBAC
-- -----------------------------------------------------------------------------
INSERT INTO public.eth_permission_templates (role_key, permissions, description)
VALUES
  ('owner',   '["company.manage","users.manage","departments.manage","treasury.read","treasury.write","kanban.read","kanban.write","automation.manage","budgets.read","budgets.write"]'::jsonb, 'Plantilla owner'),
  ('admin',   '["users.manage","departments.manage","treasury.read","treasury.write","kanban.read","kanban.write","automation.manage","budgets.read","budgets.write"]'::jsonb, 'Plantilla admin'),
  ('manager', '["treasury.read","treasury.write","kanban.read","kanban.write","budgets.read","budgets.write"]'::jsonb, 'Plantilla manager'),
  ('viewer',  '["treasury.read","kanban.read","budgets.read"]'::jsonb, 'Plantilla viewer')
ON CONFLICT (role_key) DO UPDATE
SET
  permissions = EXCLUDED.permissions,
  description = EXCLUDED.description,
  updated_at  = now();

INSERT INTO public.eth_permissions (code, module_key, description, requires_mfa, network_policy)
VALUES
  ('company.manage',      'core',       'Gestionar compañías',                     false, '{}'::jsonb),
  ('users.manage',        'core',       'Gestionar usuarios',                      true,  '{}'::jsonb),
  ('departments.manage',  'core',       'Gestionar departamentos',                 false, '{}'::jsonb),
  ('treasury.read',       'treasury',   'Leer tesorería',                          false, '{}'::jsonb),
  ('treasury.write',      'treasury',   'Editar tesorería',                        true,  '{}'::jsonb),
  ('kanban.read',         'operativa',  'Leer operativa / kanban',                 false, '{}'::jsonb),
  ('kanban.write',        'operativa',  'Editar operativa / kanban',               false, '{}'::jsonb),
  ('automation.manage',   'automation', 'Gestionar automatizaciones y workflows',  true,  '{}'::jsonb),
  ('budgets.read',        'budgets',    'Leer presupuestos',                       false, '{}'::jsonb),
  ('budgets.write',       'budgets',    'Editar presupuestos',                     true,  '{}'::jsonb)
ON CONFLICT (code) DO UPDATE
SET
  module_key     = EXCLUDED.module_key,
  description    = EXCLUDED.description,
  requires_mfa   = EXCLUDED.requires_mfa,
  network_policy = EXCLUDED.network_policy,
  updated_at     = now();

-- -----------------------------------------------------------------------------
-- 17) Recarga schema
-- -----------------------------------------------------------------------------
NOTIFY pgrst, 'reload schema';

COMMIT;