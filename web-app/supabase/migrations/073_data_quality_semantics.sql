-- =============================================================================
-- 073_data_quality_semantics.sql
-- Lyntra OS — Data Quality & Semantic Layer
-- =============================================================================

-- 1. Semantic Layer Views
-- Canonical Liquidity
CREATE OR REPLACE VIEW public.v_canonical_liquidity AS
SELECT 
    company_id,
    id AS account_id,
    currency,
    current_balance,
    updated_at
FROM public.bank_accounts;

-- Canonical Automation Cost (from finops logic)
CREATE OR REPLACE VIEW public.v_canonical_automation_cost AS
SELECT
    company_id,
    job_type,
    COUNT(id) AS execution_count,
    SUM(CASE WHEN status = 'FAILED' THEN 1 ELSE 0 END) as failed_count,
    COUNT(id) * 0.002 AS estimated_cost_eur
FROM public.eth_job_queue
GROUP BY company_id, job_type;

-- 2. Data Quality Engine
CREATE TABLE IF NOT EXISTS public.eth_dq_rules (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    domain varchar(50) NOT NULL CHECK (domain IN ('TREASURY', 'CF', 'FISCAL', 'SYSTEM', 'AUTOMATION')),
    rule_code varchar(100) UNIQUE NOT NULL,
    description text NOT NULL,
    severity varchar(20) NOT NULL DEFAULT 'WARNING' CHECK (severity IN ('INFO', 'WARNING', 'CRITICAL')),
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.eth_dq_incidents (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    rule_code varchar(100) NOT NULL REFERENCES public.eth_dq_rules(rule_code) ON DELETE CASCADE,
    failing_records_count integer NOT NULL DEFAULT 0,
    details jsonb,
    status varchar(20) NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'RESOLVED', 'IGNORED')),
    detected_at timestamptz NOT NULL DEFAULT now(),
    resolved_at timestamptz
);

COMMENT ON TABLE public.eth_dq_incidents IS 'Hallazgos de calidad de datos y discrepancias estructurales intermódulo.';

-- Initialize Canonical Rules
INSERT INTO public.eth_dq_rules (domain, rule_code, description, severity) VALUES
('TREASURY', 'DQ_TR_01', 'Accounts with balances but no recent reconciliations (>30 days)', 'WARNING'),
('SYSTEM', 'DQ_SYS_01', 'Companies with missing default functional currency configuration', 'CRITICAL'),
('AUTOMATION', 'DQ_AUTO_01', 'Orphaned jobs stuck in PENDING status for over 72h', 'WARNING')
ON CONFLICT (rule_code) DO NOTHING;

-- RLS
ALTER TABLE public.eth_dq_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eth_dq_incidents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eth_dq_rules FORCE ROW LEVEL SECURITY;
ALTER TABLE public.eth_dq_incidents FORCE ROW LEVEL SECURITY;

CREATE POLICY p_dq_rules_read ON public.eth_dq_rules FOR SELECT USING (true); -- Global dict
CREATE POLICY p_dq_incidents_isolation ON public.eth_dq_incidents
    FOR ALL USING (
        public.eth_has_company_access(company_id)
        OR current_setting('role', true) = 'service_role'
    );

GRANT SELECT ON public.eth_dq_rules TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.eth_dq_incidents TO authenticated;
GRANT ALL ON public.eth_dq_rules TO service_role;
GRANT ALL ON public.eth_dq_incidents TO service_role;
GRANT SELECT ON public.v_canonical_liquidity TO authenticated;
GRANT SELECT ON public.v_canonical_automation_cost TO authenticated;
