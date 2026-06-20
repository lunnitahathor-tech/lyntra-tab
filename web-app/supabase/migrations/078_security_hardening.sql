-- =============================================================================
-- 078_security_hardening.sql
-- Lyntra OS — Final RLS & Security Hardening
-- =============================================================================

-- 1. Global RLS Enforcement Validation
-- Ensure eth_activity_log cannot be mutated or deleted by front-end clients, only appended.
ALTER TABLE public.eth_activity_log ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS p_activity_log_select ON public.eth_activity_log;
DROP POLICY IF EXISTS p_activity_log_insert ON public.eth_activity_log;
DROP POLICY IF EXISTS p_activity_log_update ON public.eth_activity_log;
DROP POLICY IF EXISTS p_activity_log_delete ON public.eth_activity_log;

CREATE POLICY p_activity_log_select ON public.eth_activity_log FOR SELECT USING (
     current_setting('role', true) = 'service_role' OR 
     (SELECT is_super_admin FROM public.eth_users WHERE id = auth.uid()) OR
     public.eth_has_company_access(company_id)
);
-- Allow inserts from authenticated users (the backend route handles validation)
CREATE POLICY p_activity_log_insert ON public.eth_activity_log FOR INSERT WITH CHECK (
     current_setting('role', true) = 'service_role' OR auth.uid() IS NOT NULL
);
-- Explicitly forbid Updates and Deletions
CREATE POLICY p_activity_log_update ON public.eth_activity_log FOR UPDATE USING (false);
CREATE POLICY p_activity_log_delete ON public.eth_activity_log FOR DELETE USING (false);

-- 2. Secret Redaction View for Auditors (Abstracting KMS refs)
CREATE OR REPLACE VIEW public.vw_secure_integrations AS
SELECT 
    id, company_id, provider_name, provider_type, connection_name, status, direction, auth_type, 
    '***REDACTED***' as credentials_ref, 
    base_url, last_sync_at, last_success_at, last_error, is_active, created_at
FROM public.eth_integrations;

-- 3. Lock down Users Table
ALTER TABLE public.eth_users ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS p_users_select ON public.eth_users;
CREATE POLICY p_users_select ON public.eth_users FOR SELECT USING (
    id = auth.uid() OR
    current_setting('role', true) = 'service_role'
);

-- 4. FinOps & Config Isolation Hardening
ALTER TABLE public.eth_finops_quotas ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS p_finops_iso ON public.eth_finops_quotas;
CREATE POLICY p_finops_iso ON public.eth_finops_quotas FOR ALL USING (
    current_setting('role', true) = 'service_role' OR 
    public.eth_has_company_access(company_id)
);

-- 5. Revoke ALL default privileges for public role
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM PUBLIC;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM PUBLIC;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA public FROM PUBLIC;

-- 6. Setup cross-tenant prevention for core functions
CREATE OR REPLACE FUNCTION public.eth_guard_tenant()
RETURNS trigger AS $$
BEGIN
   -- If current user is modifying a tenant string, ensure they have SuperAdmin
   IF current_setting('role', true) != 'service_role' THEN
      RAISE EXCEPTION 'CROSS_TENANT_VIOLATION: Direct tenant identity modification is forbidden for user scopes.';
   END IF;
   RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS t_guard_tenant ON public.eth_companies;
CREATE TRIGGER t_guard_tenant 
BEFORE UPDATE OF tenant_id ON public.eth_companies
FOR EACH ROW EXECUTE FUNCTION public.eth_guard_tenant();
