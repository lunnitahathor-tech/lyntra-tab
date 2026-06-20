-- =============================================================================
-- 079_executive_reporting.sql
-- Lyntra OS — Executive Reporting Engine
-- =============================================================================

-- 1. Report Templates Catalog
CREATE TABLE IF NOT EXISTS public.eth_report_templates (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    code varchar(100) UNIQUE NOT NULL,
    name varchar(150) NOT NULL,
    description text,
    
    category varchar(50) NOT NULL CHECK (category IN ('EXECUTIVE', 'FINANCIAL', 'TREASURY', 'FISCAL', 'OPERATIONS', 'PLATFORM')),
    audience_roles text[] NOT NULL DEFAULT '{}', -- E.g., ['CFO', 'CEO', 'TREASURER']
    
    is_active boolean NOT NULL DEFAULT true,
    metadata jsonb DEFAULT '{}'::jsonb,
    
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

-- 2. Report Runs (Historical / Audit of execution)
CREATE TABLE IF NOT EXISTS public.eth_report_runs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id uuid NOT NULL REFERENCES public.eth_tenants(id) ON DELETE CASCADE,
    company_id uuid REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    
    template_id uuid NOT NULL REFERENCES public.eth_report_templates(id),
    generated_by uuid REFERENCES public.eth_users(id),
    
    status varchar(20) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'GENERATING', 'SUCCESS', 'FAILED')),
    artifact_type varchar(20) CHECK (artifact_type IN ('PDF', 'XLSX', 'CSV', 'JSON')),
    artifact_reference text, -- URL to Blob Storage / Zero Binaries local path
    
    data_snapshot jsonb, -- Frozen semantic data if requested for historic compare
    ai_summary text,     -- Narrative produced by Lyntra IA
    
    started_at timestamptz NOT NULL DEFAULT now(),
    completed_at timestamptz,
    error_details text
);

-- RLS
ALTER TABLE public.eth_report_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eth_report_runs ENABLE ROW LEVEL SECURITY;

-- Templates are global but usage governed by RBAC
CREATE POLICY p_templates_read ON public.eth_report_templates FOR SELECT USING (true);
CREATE POLICY p_templates_write ON public.eth_report_templates FOR ALL USING (
    current_setting('role', true) = 'service_role' OR 
    (SELECT is_super_admin FROM public.eth_users WHERE id = auth.uid())
);

-- Reports Isolation (Cross-Company and Cross-Tenant protected)
CREATE POLICY p_runs_read ON public.eth_report_runs FOR SELECT USING (
    current_setting('role', true) = 'service_role' OR 
    (company_id IS NULL AND (SELECT is_super_admin FROM public.eth_users WHERE id = auth.uid())) OR
    public.eth_has_company_access(company_id)
);

CREATE POLICY p_runs_insert ON public.eth_report_runs FOR INSERT WITH CHECK (
    current_setting('role', true) = 'service_role' OR 
    (company_id IS NULL AND (SELECT is_super_admin FROM public.eth_users WHERE id = auth.uid())) OR
    public.eth_has_company_access(company_id)
);

GRANT SELECT ON public.eth_report_templates TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.eth_report_runs TO authenticated;
GRANT ALL ON public.eth_report_templates TO service_role;
GRANT ALL ON public.eth_report_runs TO service_role;

-- Seeds
INSERT INTO public.eth_report_templates (code, name, category, description, audience_roles) VALUES 
('EXEC_BOARD_01', 'Board Executive Summary', 'EXECUTIVE', 'Consolidated liquidity, runway, AI analysis and FinOps health across entities.', '{"CFO", "CEO", "SUPERADMIN"}'),
('TREASURY_POS_01', 'Treasury Position Snapshot', 'TREASURY', 'Detail of all banking accounts, limits and operational balances.', '{"TREASURER", "CFO"}'),
('FISCAL_Q_CLOSE_01', 'Fiscal Quarter Closure', 'FISCAL', 'Consolidated VAT logs, retentions and reconciled journal integrity.', '{"ACCOUNTANT", "CFO", "COMPLIANCE"}')
ON CONFLICT (code) DO NOTHING;
