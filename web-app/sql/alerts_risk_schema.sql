-- ═══════════════════════════════════════════════════════════════════════════════
-- LYNTRA OS · ALERTS & RISK CENTER (UNIFIED)
-- Foundation for Operational Triage & Risk Signal Management
-- ═══════════════════════════════════════════════════════════════════════════════

BEGIN;

-- 1. UNIFIED SYSTEM ALERTS
-- Replaces fragmented 'treasury_alerts' or legacy signal tables.
CREATE TABLE IF NOT EXISTS public.system_alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES eth_companies(id),
    
    category TEXT NOT NULL, -- TREASURY, COMPLIANCE, CONNECTIVITY, SECURITY
    severity TEXT NOT NULL DEFAULT 'MEDIUM', -- LOW, MEDIUM, HIGH, CRITICAL
    status TEXT NOT NULL DEFAULT 'PENDING', -- PENDING, ACKNOWLEDGED, ESCALATED, RESOLVED
    
    title TEXT NOT NULL,
    description TEXT,
    payload JSONB DEFAULT '{}', -- Raw event data (e.g. breach details)
    
    assigned_to UUID REFERENCES auth.users(id),
    
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),
    resolved_at TIMESTAMPTZ,
    
    fingerprint TEXT -- To prevent duplication of same alert
);

-- 2. COMPLIANCE CASES (Investigation grouping)
CREATE TABLE IF NOT EXISTS public.compliance_cases (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES eth_companies(id),
    case_number TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    description TEXT,
    status TEXT NOT NULL DEFAULT 'OPEN', -- OPEN, INVESTIGATING, ESCALATED, CLOSED
    severity TEXT NOT NULL DEFAULT 'MEDIUM',
    
    owner_id UUID NOT NULL REFERENCES auth.users(id),
    analyst_id UUID REFERENCES auth.users(id),
    
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),
    closed_at TIMESTAMPTZ
);

-- Link alerts to cases
ALTER TABLE public.system_alerts 
    ADD COLUMN IF NOT EXISTS case_id UUID REFERENCES public.compliance_cases(id) ON DELETE SET NULL;

-- 3. ALERT/CASE ACTIONS (Audit trail)
CREATE TABLE IF NOT EXISTS public.system_alert_actions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    alert_id UUID REFERENCES public.system_alerts(id) ON DELETE CASCADE,
    case_id UUID REFERENCES public.compliance_cases(id) ON DELETE CASCADE,
    performed_by UUID NOT NULL REFERENCES auth.users(id),
    action TEXT NOT NULL, -- ACKNOWLEDGE, ESCALATE, RESOLVE, INVESTIGATE, REASSIGN
    comment TEXT,
    created_at TIMESTAMPTZ DEFAULT now(),
    
    CONSTRAINT one_target_check CHECK (
        (alert_id IS NOT NULL AND case_id IS NULL) OR 
        (alert_id IS NULL AND case_id IS NOT NULL)
    )
);

-- 4. SECURITY (RLS)
ALTER TABLE public.system_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.compliance_cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_alert_actions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "select_cases" ON public.compliance_cases 
    FOR SELECT USING (public.eth_user_has_company_access(company_id));

CREATE POLICY "manage_cases" ON public.compliance_cases 
    FOR ALL USING (public.eth_user_has_company_write_access(company_id));

-- 4. INDICES
CREATE INDEX IF NOT EXISTS idx_alerts_company_status ON system_alerts(company_id, status);
CREATE INDEX IF NOT EXISTS idx_alerts_severity ON system_alerts(severity);
CREATE INDEX IF NOT EXISTS idx_alerts_fingerprint ON system_alerts(fingerprint);

COMMIT;
