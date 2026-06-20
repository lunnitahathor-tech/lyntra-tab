-- =============================================================================
-- 01B_SECURITY_RLS.sql (LYNTRA OS)
-- ENTERPRISE / IDEMPOTENTE / MULTI-TENANT
-- Soporta Super Admin (security_level = 9)
-- Soporta company_id NULL (datos personales)
-- =============================================================================

BEGIN;

SELECT pg_advisory_xact_lock(hashtext('lyntra:ddl:01b_security_rls'));

SET LOCAL lock_timeout = '5min';
SET LOCAL statement_timeout = '15min';
SET LOCAL TIME ZONE 'UTC';

-- -----------------------------------------------------------------------------
-- 0) search_path seguro
-- -----------------------------------------------------------------------------
DO $$
DECLARE sp text := 'public, pg_temp';
BEGIN
  IF EXISTS (SELECT 1 FROM pg_namespace WHERE nspname = 'extensions') THEN
    sp := 'public, extensions, pg_temp';
  END IF;
  PERFORM set_config('search_path', sp, true);
END $$;

-- =============================================================================
-- 1) FUNCIONES SEGURIDAD
-- =============================================================================

CREATE OR REPLACE FUNCTION public.eth_is_super_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, extensions, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.eth_users u
    WHERE u.supabase_user_id = auth.uid()
      AND u.deleted_at IS NULL
      AND u.is_active = true
      AND u.security_level = 9
  );
$$;

CREATE OR REPLACE FUNCTION public.eth_current_user_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, extensions, pg_temp
AS $$
  SELECT u.id
  FROM public.eth_users u
  WHERE u.supabase_user_id = auth.uid()
    AND u.deleted_at IS NULL
    AND u.is_active = true
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.eth_has_company_access(p_company_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, extensions, pg_temp
AS $$
  SELECT
    public.eth_is_super_admin()
    OR (p_company_id IS NULL)
    OR EXISTS (
      SELECT 1
      FROM public.eth_user_companies uc
      WHERE uc.company_id = p_company_id
        AND uc.user_id = public.eth_current_user_id()
        AND uc.deleted_at IS NULL
        AND uc.is_active = true
        AND uc.status = 'ACTIVE'
    );
$$;

CREATE OR REPLACE FUNCTION public.eth_can_manage_company(p_company_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, extensions, pg_temp
AS $$
  SELECT
    public.eth_is_super_admin()
    OR (p_company_id IS NULL)
    OR EXISTS (
      SELECT 1
      FROM public.eth_user_companies uc
      WHERE uc.company_id = p_company_id
        AND uc.user_id = public.eth_current_user_id()
        AND uc.deleted_at IS NULL
        AND uc.is_active = true
        AND uc.status = 'ACTIVE'
        AND uc.role_in_co IN ('OWNER','ADMIN')
    );
$$;

-- =============================================================================
-- 2) ACTIVAR RLS (idempotente real)
-- =============================================================================

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name='eth_users') THEN
    ALTER TABLE public.eth_users ENABLE ROW LEVEL SECURITY;
    ALTER TABLE public.eth_users FORCE ROW LEVEL SECURITY;
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name='eth_companies') THEN
    ALTER TABLE public.eth_companies ENABLE ROW LEVEL SECURITY;
    ALTER TABLE public.eth_companies FORCE ROW LEVEL SECURITY;
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name='eth_user_companies') THEN
    ALTER TABLE public.eth_user_companies ENABLE ROW LEVEL SECURITY;
    ALTER TABLE public.eth_user_companies FORCE ROW LEVEL SECURITY;
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name='eth_departments') THEN
    ALTER TABLE public.eth_departments ENABLE ROW LEVEL SECURITY;
    ALTER TABLE public.eth_departments FORCE ROW LEVEL SECURITY;
  END IF;
END $$;

-- =============================================================================
-- 3) POLICIES ÔÇö ETH_USERS
-- =============================================================================

DROP POLICY IF EXISTS eth_users_select ON public.eth_users;
CREATE POLICY eth_users_select
ON public.eth_users
FOR SELECT
USING (
  public.eth_is_super_admin()
  OR supabase_user_id = auth.uid()
);

DROP POLICY IF EXISTS eth_users_update ON public.eth_users;
CREATE POLICY eth_users_update
ON public.eth_users
FOR UPDATE
USING (
  public.eth_is_super_admin()
  OR supabase_user_id = auth.uid()
)
WITH CHECK (
  public.eth_is_super_admin()
  OR supabase_user_id = auth.uid()
);

DROP POLICY IF EXISTS eth_users_delete ON public.eth_users;
CREATE POLICY eth_users_delete
ON public.eth_users
FOR DELETE
USING ( public.eth_is_super_admin() );

-- =============================================================================
-- 4) POLICIES ÔÇö ETH_COMPANIES
-- =============================================================================

DROP POLICY IF EXISTS eth_companies_select ON public.eth_companies;
CREATE POLICY eth_companies_select
ON public.eth_companies
FOR SELECT
USING ( public.eth_has_company_access(id) );

DROP POLICY IF EXISTS eth_companies_update ON public.eth_companies;
CREATE POLICY eth_companies_update
ON public.eth_companies
FOR UPDATE
USING ( public.eth_can_manage_company(id) )
WITH CHECK ( public.eth_can_manage_company(id) );

DROP POLICY IF EXISTS eth_companies_delete ON public.eth_companies;
CREATE POLICY eth_companies_delete
ON public.eth_companies
FOR DELETE
USING ( public.eth_is_super_admin() );

-- =============================================================================
-- 5) POLICIES ÔÇö ETH_USER_COMPANIES
-- =============================================================================

DROP POLICY IF EXISTS euc_select ON public.eth_user_companies;
CREATE POLICY euc_select
ON public.eth_user_companies
FOR SELECT
USING (
  public.eth_is_super_admin()
  OR user_id = public.eth_current_user_id()
  OR public.eth_has_company_access(company_id)
);

DROP POLICY IF EXISTS euc_modify ON public.eth_user_companies;
CREATE POLICY euc_modify
ON public.eth_user_companies
FOR ALL
USING (
  public.eth_is_super_admin()
  OR public.eth_can_manage_company(company_id)
)
WITH CHECK (
  public.eth_is_super_admin()
  OR public.eth_can_manage_company(company_id)
);

-- =============================================================================
-- 6) POLICIES ÔÇö ETH_DEPARTMENTS
-- =============================================================================

DROP POLICY IF EXISTS eth_departments_all ON public.eth_departments;
CREATE POLICY eth_departments_all
ON public.eth_departments
FOR ALL
USING ( public.eth_has_company_access(company_id) )
WITH CHECK ( public.eth_can_manage_company(company_id) );

NOTIFY pgrst, 'reload schema';

COMMIT;
