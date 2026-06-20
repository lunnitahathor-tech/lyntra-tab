-- BRAIN V3.3 IMPACT & PRESCRIPTIVE LAYER
-- Propagating consequences and suggesting actions

-- 1. Table: brain_impact_assessments
CREATE TABLE IF NOT EXISTS public.brain_impact_assessments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    source_entity_type TEXT NOT NULL,
    source_entity_id TEXT NOT NULL,
    source_workroom_id UUID REFERENCES public.brain_workrooms(id) ON DELETE SET NULL,
    
    impact_type TEXT NOT NULL,    -- block, delay, risk, etc.
    impact_score JSONB NOT NULL DEFAULT '{}', -- { score, severity, criticality, factors }
    
    propagation_payload JSONB NOT NULL DEFAULT '[]', -- Array of paths
    
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Table: brain_operational_recommendations
CREATE TABLE IF NOT EXISTS public.brain_operational_recommendations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    assessment_id UUID REFERENCES public.brain_impact_assessments(id) ON DELETE CASCADE,
    
    copilot_key TEXT,
    domain TEXT NOT NULL,
    recommendation_type TEXT NOT NULL, -- action, alert, task
    priority TEXT DEFAULT 'medium',   -- low, medium, high, urgent
    
    title TEXT NOT NULL,
    description TEXT,
    explanation TEXT,
    action_payload JSONB DEFAULT '{}',
    
    status TEXT DEFAULT 'pending', -- pending, accepted, dismissed, resolved
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_brain_impact_entity ON public.brain_impact_assessments(source_entity_type, source_entity_id);
CREATE INDEX IF NOT EXISTS idx_brain_recs_company ON public.brain_operational_recommendations(company_id, priority DESC);

-- RLS
ALTER TABLE public.brain_impact_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_operational_recommendations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view impact for their companies"
ON public.brain_impact_assessments FOR SELECT
USING (company_id IN (SELECT company_id FROM public.user_companies WHERE user_id = auth.uid()));

CREATE POLICY "Users can view recommendations for their companies"
ON public.brain_operational_recommendations FOR SELECT
USING (company_id IN (SELECT company_id FROM public.user_companies WHERE user_id = auth.uid()));
