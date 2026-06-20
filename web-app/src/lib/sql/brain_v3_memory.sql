-- BRAIN V3.5 OPERATIONAL MEMORY & LEARNING
-- Enabling Brain to learn from outcomes and human feedback

-- 1. Table: brain_memory_records
CREATE TABLE IF NOT EXISTS public.brain_memory_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    memory_type TEXT NOT NULL, -- case, entity, playbook, tenant
    
    entity_type TEXT NOT NULL,
    entity_id TEXT NOT NULL,
    workroom_id UUID REFERENCES public.brain_workrooms(id) ON DELETE SET NULL,
    
    source_playbook_run_id UUID REFERENCES public.brain_playbook_runs(id) ON DELETE SET NULL,
    source_ai_run_id UUID REFERENCES public.brain_ai_runs(id) ON DELETE SET NULL,
    
    summary TEXT NOT NULL,
    memory_payload JSONB DEFAULT '{}',
    outcome TEXT NOT NULL, -- resolved, blocked, etc.
    resolution_score INTEGER CHECK (resolution_score >= 0 AND resolution_score <= 100),
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    metadata JSONB DEFAULT '{}'
);

-- 2. Table: brain_resolution_outcomes
CREATE TABLE IF NOT EXISTS public.brain_resolution_outcomes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    
    case_type TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id TEXT NOT NULL,
    
    playbook_id UUID REFERENCES public.brain_playbooks(id) ON DELETE SET NULL,
    playbook_run_id UUID REFERENCES public.brain_playbook_runs(id) ON DELETE SET NULL,
    
    outcome TEXT NOT NULL,
    time_to_resolution INTEGER, -- seconds
    escalated BOOLEAN DEFAULT false,
    resolution_notes TEXT,
    
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Table: brain_recommendation_feedback
CREATE TABLE IF NOT EXISTS public.brain_recommendation_feedback (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    
    recommendation_id UUID, -- Legacy or external reference
    ai_run_id UUID REFERENCES public.brain_ai_runs(id) ON DELETE SET NULL,
    copilot_key TEXT,
    
    feedback_type TEXT NOT NULL, -- helpful, not_helpful, irrelevant, inaccurate
    feedback_score INTEGER CHECK (feedback_score >= 1 AND feedback_score <= 5),
    feedback_notes TEXT,
    
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Table: brain_learning_signals
CREATE TABLE IF NOT EXISTS public.brain_learning_signals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    
    signal_key TEXT NOT NULL,
    domain TEXT NOT NULL,
    context_patterns JSONB DEFAULT '{}',
    weight_adjustment FLOAT DEFAULT 0.0,
    reasoning TEXT,
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    metadata JSONB DEFAULT '{}'
);

-- Indices for retrieval
CREATE INDEX IF NOT EXISTS idx_memory_entity ON public.brain_memory_records(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_memory_type ON public.brain_memory_records(memory_type);
CREATE INDEX IF NOT EXISTS idx_outcome_case_type ON public.brain_resolution_outcomes(case_type);
CREATE INDEX IF NOT EXISTS idx_feedback_ai_run ON public.brain_recommendation_feedback(ai_run_id);

-- RLS
ALTER TABLE public.brain_memory_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_resolution_outcomes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_recommendation_feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_learning_signals ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can view memory records of their company"
ON public.brain_memory_records FOR SELECT
USING (company_id IN (SELECT company_id FROM public.user_companies WHERE user_id = auth.uid()));

CREATE POLICY "Users can manage outcomes of their company"
ON public.brain_resolution_outcomes FOR ALL
USING (company_id IN (SELECT company_id FROM public.user_companies WHERE user_id = auth.uid()));

CREATE POLICY "Users can manage feedback of their company"
ON public.brain_recommendation_feedback FOR ALL
USING (company_id IN (SELECT company_id FROM public.user_companies WHERE user_id = auth.uid()));

CREATE POLICY "Users can view learning signals of their company"
ON public.brain_learning_signals FOR SELECT
USING (company_id IN (SELECT company_id FROM public.user_companies WHERE user_id = auth.uid()));
