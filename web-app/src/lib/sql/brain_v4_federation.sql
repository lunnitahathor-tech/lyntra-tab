-- BRAIN V4.1 FEDERATED OPERATING MODEL
-- Multi-tenant supervision and group governance

-- 1. Table: brain_federated_scopes
CREATE TABLE IF NOT EXISTS public.brain_federated_scopes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    group_id UUID NOT NULL, -- Logical group ID
    type TEXT NOT NULL, -- group, company, unit, domain, exception
    label TEXT NOT NULL,
    parent_id UUID REFERENCES public.brain_federated_scopes(id),
    company_ids UUID[] DEFAULT '{}', -- Affected tenants
    
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Table: brain_federated_incident_cases
CREATE TABLE IF NOT EXISTS public.brain_federated_incident_cases (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    group_id UUID NOT NULL,
    
    title TEXT NOT NULL,
    description TEXT,
    
    affected_companies UUID[] DEFAULT '{}',
    affected_domains TEXT[] DEFAULT '{}',
    
    severity TEXT NOT NULL, -- low, medium, high, critical
    status TEXT NOT NULL DEFAULT 'open', -- open, mitigating, resolved, closed
    
    federated_owner_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    metadata JSONB DEFAULT '{}'
);

-- 3. Table: brain_federated_policies
CREATE TABLE IF NOT EXISTS public.brain_federated_policies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    group_id UUID NOT NULL,
    
    policy_key TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    
    base_payload JSONB NOT NULL DEFAULT '{}',
    is_mandatory BOOLEAN DEFAULT true,
    allowed_overrides TEXT[] DEFAULT '{}',
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Table: brain_federated_policy_overrides
CREATE TABLE IF NOT EXISTS public.brain_federated_policy_overrides (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    policy_id UUID NOT NULL REFERENCES public.brain_federated_policies(id) ON DELETE CASCADE,
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    
    override_payload JSONB NOT NULL DEFAULT '{}',
    reasoning TEXT,
    
    approved_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Table: brain_federated_visibility_rules
CREATE TABLE IF NOT EXISTS public.brain_federated_visibility_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    group_id UUID NOT NULL,
    
    subject_role TEXT NOT NULL, -- Group Admin, Auditor, etc.
    target_company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    
    visibility_level TEXT NOT NULL DEFAULT 'aggregated', -- none, aggregated, executive, operational, full
    is_audit_required BOOLEAN DEFAULT true,
    
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indices
CREATE INDEX IF NOT EXISTS idx_federated_incident_group ON public.brain_federated_incident_cases(group_id);
CREATE INDEX IF NOT EXISTS idx_federated_incident_status ON public.brain_federated_incident_cases(status);
CREATE INDEX IF NOT EXISTS idx_federated_policy_group ON public.brain_federated_policies(group_id);

-- RLS
ALTER TABLE public.brain_federated_scopes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_federated_incident_cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_federated_policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_federated_policy_overrides ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_federated_visibility_rules ENABLE ROW LEVEL SECURITY;

-- FEDERATED POLICIES
-- Only Group Admins or higher can see federated data
CREATE POLICY "Group Admins can view federated scopes"
ON public.brain_federated_scopes FOR SELECT
USING (auth.uid() IN (SELECT user_id FROM public.user_roles WHERE role = 'group_admin'));

CREATE POLICY "Group Admins can manage federated incidents"
ON public.brain_federated_incident_cases FOR ALL
USING (auth.uid() IN (SELECT user_id FROM public.user_roles WHERE role = 'group_admin'));

CREATE POLICY "Users can view overrides affecting their company"
ON public.brain_federated_policy_overrides FOR SELECT
USING (company_id IN (SELECT company_id FROM public.user_companies WHERE user_id = auth.uid()));

-- 6. Table: brain_federated_policy_audit
CREATE TABLE IF NOT EXISTS public.brain_federated_policy_audit (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    policy_id UUID REFERENCES public.brain_federated_policies(id),
    company_id UUID REFERENCES public.companies(id),
    action TEXT NOT NULL, -- evaluation, violation, override, apply
    context JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_federated_audit_policy ON public.brain_federated_policy_audit(policy_id);
CREATE INDEX IF NOT EXISTS idx_federated_audit_company ON public.brain_federated_policy_audit(company_id);

ALTER TABLE public.brain_federated_policy_audit ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Group Admins view all audits"
ON public.brain_federated_policy_audit FOR SELECT
USING (auth.uid() IN (SELECT user_id FROM public.user_roles WHERE role = 'group_admin'));
