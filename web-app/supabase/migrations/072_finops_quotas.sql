-- =============================================================================
-- 072_finops_quotas.sql
-- Lyntra OS — FinOps Quotas & Policies
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.eth_finops_quotas (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    resource_type varchar(50) NOT NULL CHECK (resource_type IN ('AI_RUNS', 'ASYNC_JOBS', 'AI_REPORTS', 'EXPORT_RECORDS')),
    limit_value integer NOT NULL,
    alert_threshold_percent integer NOT NULL DEFAULT 80, -- e.g. alert at 80%
    is_active boolean NOT NULL DEFAULT true,
    reset_period varchar(20) NOT NULL DEFAULT 'MONTHLY' CHECK (reset_period IN ('DAILY', 'WEEKLY', 'MONTHLY')),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    created_by uuid REFERENCES public.eth_users(id) ON DELETE SET NULL,
    
    UNIQUE(company_id, resource_type)
);

COMMENT ON TABLE public.eth_finops_quotas IS
'Políticas de uso y cuotas para gobierno de consumo (FinOps) por empresa.';

-- RLS
ALTER TABLE public.eth_finops_quotas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eth_finops_quotas FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS p_finops_quotas_isolation ON public.eth_finops_quotas;
CREATE POLICY p_finops_quotas_isolation ON public.eth_finops_quotas
    FOR ALL USING (
        public.eth_has_company_access(company_id)
        OR current_setting('role', true) = 'service_role'
    );

-- Audit Tracking trigger can be added later if needed.
GRANT SELECT, INSERT, UPDATE, DELETE ON public.eth_finops_quotas TO authenticated;
GRANT ALL ON public.eth_finops_quotas TO service_role;
