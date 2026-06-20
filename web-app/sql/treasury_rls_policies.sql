-- =============================================================================
-- LYNTRA OS — NATIVE TREASURY RLS POLICIES (DOMAIN HARDENING)
-- =============================================================================

BEGIN;

-- ═══════════════════════════════════════════════════════════════════════════════
-- 1. BLOQUE BANKS: ACCOUNTS, MOVEMENTS, CONNECTIONS, PRODUCTS
-- ═══════════════════════════════════════════════════════════════════════════════

DO $$ 
DECLARE
    tbl TEXT;
BEGIN
    FOREACH tbl IN ARRAY ARRAY[
        'eth_bank_accounts', 
        'eth_bank_transactions', 
        'eth_bank_connections', 
        'eth_bank_products',
        'cf_scenarios', 
        'cf_forecast_lines', 
        'cf_snapshots', 
        'cf_categories', 
        'cf_rules'
    ] LOOP
        IF EXISTS (SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = tbl) THEN
            EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', tbl);
            EXECUTE format('ALTER TABLE public.%I FORCE ROW LEVEL SECURITY;', tbl);
            
            -- SELECT: Membresía o Superadmin
            EXECUTE format('DROP POLICY IF EXISTS "select_%I" ON public.%I;', tbl, tbl);
            EXECUTE format('CREATE POLICY "select_%I" ON public.%I FOR SELECT USING (public.eth_user_has_company_access(company_id));', tbl, tbl);
            
            -- INSERT/UPDATE/DELETE: Write Access
            EXECUTE format('DROP POLICY IF EXISTS "write_%I" ON public.%I;', tbl, tbl);
            EXECUTE format('CREATE POLICY "write_%I" ON public.%I FOR ALL USING (public.eth_user_has_company_write_access(company_id));', tbl, tbl);
        END IF;
    END LOOP;
END $$;

-- ═══════════════════════════════════════════════════════════════════════════════
-- 3. BLOQUE GOVERNANCE: POLICIES, REQUESTS, STEPS
-- ═══════════════════════════════════════════════════════════════════════════════

-- Policies: Company owned
ALTER TABLE public.eth_treasury_approval_policies ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_approval_policies" ON public.eth_treasury_approval_policies;
CREATE POLICY "select_approval_policies" ON public.eth_treasury_approval_policies 
FOR SELECT USING (public.eth_user_has_company_access(company_id));

-- Requests: Company owned + Group visible
ALTER TABLE public.eth_treasury_approval_requests ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_approval_requests" ON public.eth_treasury_approval_requests;
CREATE POLICY "select_approval_requests" ON public.eth_treasury_approval_requests 
FOR SELECT USING (
    public.eth_user_has_company_access(company_id) 
    OR public.eth_user_has_group_access(group_id)
);

-- Steps: Inherited from Request (EXISTS)
ALTER TABLE public.eth_treasury_approval_steps ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_approval_steps" ON public.eth_treasury_approval_steps;
CREATE POLICY "select_approval_steps" ON public.eth_treasury_approval_steps 
FOR SELECT USING (
    EXISTS (
        SELECT 1 FROM public.eth_treasury_approval_requests req 
        WHERE req.id = eth_treasury_approval_steps.approval_request_id 
          AND (public.eth_user_has_company_access(req.company_id) OR public.eth_user_has_group_access(req.group_id))
    )
);

-- ═══════════════════════════════════════════════════════════════════════════════
-- 4. BLOQUE INTERCOMPANY: DUAL COMPANY ACCESS
-- ═══════════════════════════════════════════════════════════════════════════════

ALTER TABLE public.eth_intercompany_operations ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_intercompany_ops" ON public.eth_intercompany_operations;
CREATE POLICY "select_intercompany_ops" ON public.eth_intercompany_operations 
FOR SELECT USING (
    public.eth_user_has_company_access(source_company_id) 
    OR public.eth_user_has_company_access(target_company_id)
    OR public.eth_user_has_group_access(group_id)
);

COMMIT;
