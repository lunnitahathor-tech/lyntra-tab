-- BRAIN V3.4 DECISION LAYER & PLAYBOOKS
-- Standardized resolution guided by Brain

-- 1. Table: brain_playbooks
CREATE TABLE IF NOT EXISTS public.brain_playbooks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE, -- Null means global/system playbook
    playbook_key TEXT NOT NULL UNIQUE,
    label TEXT NOT NULL,
    domain TEXT NOT NULL,
    description TEXT,
    status TEXT DEFAULT 'active', -- draft, active, archived
    
    trigger_patterns TEXT[] DEFAULT '{}',
    applicable_entity_types TEXT[] DEFAULT '{}',
    severity_scope TEXT[] DEFAULT '{}', -- low, medium, high, critical
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    metadata JSONB DEFAULT '{}'
);

-- 2. Table: brain_playbook_steps
CREATE TABLE IF NOT EXISTS public.brain_playbook_steps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    playbook_id UUID NOT NULL REFERENCES public.brain_playbooks(id) ON DELETE CASCADE,
    step_key TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    step_type TEXT NOT NULL, -- review_context, check_evidence, etc.
    is_required BOOLEAN DEFAULT true,
    order_index INTEGER NOT NULL,
    
    action_payload JSONB DEFAULT '{}',
    evidence_required TEXT,
    completion_rules JSONB DEFAULT '{}',
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Table: brain_playbook_runs
CREATE TABLE IF NOT EXISTS public.brain_playbook_runs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    playbook_id UUID NOT NULL REFERENCES public.brain_playbooks(id) ON DELETE CASCADE,
    workroom_id UUID REFERENCES public.brain_workrooms(id) ON DELETE SET NULL,
    
    entity_type TEXT NOT NULL,
    entity_id TEXT NOT NULL,
    status TEXT DEFAULT 'suggested', -- started, in_progress, blocked, completed
    
    current_step_id UUID REFERENCES public.brain_playbook_steps(id) ON DELETE SET NULL,
    started_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    outcome TEXT,
    context_snapshot JSONB DEFAULT '{}',
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Table: brain_playbook_step_runs
CREATE TABLE IF NOT EXISTS public.brain_playbook_step_runs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    playbook_run_id UUID NOT NULL REFERENCES public.brain_playbook_runs(id) ON DELETE CASCADE,
    step_id UUID NOT NULL REFERENCES public.brain_playbook_steps(id) ON DELETE CASCADE,
    
    status TEXT DEFAULT 'pending', -- completed, skipped, blocked
    completed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    completed_at TIMESTAMPTZ,
    
    evidence_payload JSONB DEFAULT '{}',
    decision_payload JSONB DEFAULT '{}',
    notes TEXT,
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Table: brain_decision_records
CREATE TABLE IF NOT EXISTS public.brain_decision_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    run_id UUID REFERENCES public.brain_playbook_runs(id) ON DELETE SET NULL,
    step_run_id UUID REFERENCES public.brain_playbook_step_runs(id) ON DELETE SET NULL,
    
    actor_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    decision TEXT NOT NULL,
    reason TEXT,
    evidence_summary TEXT,
    impact_mitigated_score INTEGER,
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    metadata JSONB DEFAULT '{}'
);

-- Indices
CREATE INDEX IF NOT EXISTS idx_playbook_domain ON public.brain_playbooks(domain, status);
CREATE INDEX IF NOT EXISTS idx_playbook_run_entity ON public.brain_playbook_runs(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_playbook_run_status ON public.brain_playbook_runs(status);

-- RLS
ALTER TABLE public.brain_playbooks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_playbook_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_playbook_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_playbook_step_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_decision_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view playbooks"
ON public.brain_playbooks FOR SELECT
USING (company_id IS NULL OR company_id IN (SELECT company_id FROM public.user_companies WHERE user_id = auth.uid()));

CREATE POLICY "Users can view playbook steps"
ON public.brain_playbook_steps FOR SELECT
USING (playbook_id IN (SELECT id FROM public.brain_playbooks));

CREATE POLICY "Users can view and manage runs for their company"
ON public.brain_playbook_runs FOR ALL
USING (company_id IN (SELECT company_id FROM public.user_companies WHERE user_id = auth.uid()));

CREATE POLICY "Users can view and manage step runs for their company"
ON public.brain_playbook_step_runs FOR ALL
USING (playbook_run_id IN (SELECT id FROM public.brain_playbook_runs WHERE company_id IN (SELECT company_id FROM public.user_companies WHERE user_id = auth.uid())));

CREATE POLICY "Users can view and manage decisions for their company"
ON public.brain_decision_records FOR ALL
USING (company_id IN (SELECT company_id FROM public.user_companies WHERE user_id = auth.uid()));
