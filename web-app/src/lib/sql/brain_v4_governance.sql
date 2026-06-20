-- BRAIN V4.0 ENTERPRISE ORCHESTRATION & GOVERNANCE
-- Transforming Brain into the Operating Layer of Lyntra

-- 1. Table: brain_orchestration_cases
CREATE TABLE IF NOT EXISTS public.brain_orchestration_cases (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    case_key TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    
    modules_involved TEXT[] DEFAULT '{}', -- Treasury, Documental, etc.
    entities_involved JSONB DEFAULT '[]', -- [{type, id}]
    
    status TEXT NOT NULL DEFAULT 'open', -- open, active, blocked, escalated, resolved, closed
    priority INTEGER DEFAULT 50, -- 0-100
    severity TEXT NOT NULL, -- low, medium, high, critical
    
    owner_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    metadata JSONB DEFAULT '{}'
);

-- 2. Table: brain_orchestration_steps
CREATE TABLE IF NOT EXISTS public.brain_orchestration_steps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    orchestration_case_id UUID NOT NULL REFERENCES public.brain_orchestration_cases(id) ON DELETE CASCADE,
    
    target_module TEXT NOT NULL,
    title TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending', -- pending, in_progress, completed, blocked, failed
    dependencies UUID[] DEFAULT '{}', -- brain_orchestration_steps(id)
    
    action_payload JSONB DEFAULT '{}',
    result_payload JSONB DEFAULT '{}',
    
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    metadata JSONB DEFAULT '{}'
);

-- 3. Table: brain_governance_policies
CREATE TABLE IF NOT EXISTS public.brain_governance_policies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE, -- Null means global Lyntra policy
    
    policy_key TEXT NOT NULL,
    domain TEXT NOT NULL DEFAULT 'global',
    
    title TEXT NOT NULL,
    description TEXT,
    
    trigger_conditions JSONB NOT NULL DEFAULT '{}',
    effect_type TEXT NOT NULL, -- prioritize, block_autos, activate_playbook, route_to_command, mark_degraded
    effect_payload JSONB NOT NULL DEFAULT '{}',
    
    priority INTEGER DEFAULT 10,
    is_active BOOLEAN DEFAULT true,
    
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Table: brain_governance_policy_runs
CREATE TABLE IF NOT EXISTS public.brain_governance_policy_runs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    policy_id UUID NOT NULL REFERENCES public.brain_governance_policies(id) ON DELETE CASCADE,
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    
    triggered_at TIMESTAMPTZ DEFAULT NOW(),
    trigger_context JSONB DEFAULT '{}',
    effect_applied JSONB DEFAULT '{}',
    
    audit_id UUID DEFAULT gen_random_uuid()
);

-- 5. Table: brain_global_escalation_routes
CREATE TABLE IF NOT EXISTS public.brain_global_escalation_routes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    
    condition_type TEXT NOT NULL, -- high_risk, blocked_playbook, delayed_resolution
    target_group_id UUID NOT NULL, -- Links to auth/roles group
    
    sla_seconds INTEGER,
    is_active BOOLEAN DEFAULT true,
    
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indices for rapid control plane loading
CREATE INDEX IF NOT EXISTS idx_orchestration_status ON public.brain_orchestration_cases(status);
CREATE INDEX IF NOT EXISTS idx_orchestration_company ON public.brain_orchestration_cases(company_id);
CREATE INDEX IF NOT EXISTS idx_policies_active ON public.brain_governance_policies(is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_policies_domain ON public.brain_governance_policies(domain);

-- RLS
ALTER TABLE public.brain_orchestration_cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_orchestration_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_governance_policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_governance_policy_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_global_escalation_routes ENABLE ROW LEVEL SECURITY;

-- Policies (Enterprise Control Plane requires high-level visibility)
CREATE POLICY "Admins can view all orchestration cases of their company"
ON public.brain_orchestration_cases FOR SELECT
USING (company_id IN (SELECT company_id FROM public.user_companies WHERE user_id = auth.uid()));

CREATE POLICY "Admins can manage policies of their company"
ON public.brain_governance_policies FOR ALL
USING (company_id IS NULL OR company_id IN (SELECT company_id FROM public.user_companies WHERE user_id = auth.uid()));

CREATE POLICY "Users can view escalation routes of their company"
ON public.brain_global_escalation_routes FOR SELECT
USING (company_id IN (SELECT company_id FROM public.user_companies WHERE user_id = auth.uid()));
