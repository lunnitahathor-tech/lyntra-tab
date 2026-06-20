-- BRAIN EVOLUTION DDL (V16)
-- Support for Learning Loop, Copilot Skills, and Effectiveness Metrics

-- [1] - Copilot Skills (Extension for profile specialization)
CREATE TABLE IF NOT EXISTS public.brain_copilot_skills (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id UUID NOT NULL REFERENCES public.brain_copilot_profiles(id) ON DELETE CASCADE,
    skill_key TEXT NOT NULL,
    label TEXT NOT NULL,
    description TEXT,
    required_context TEXT[] DEFAULT '{}',
    input_schema JSONB NOT NULL DEFAULT '{}',
    output_schema JSONB NOT NULL DEFAULT '{}',
    output_format TEXT DEFAULT 'text',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(profile_id, skill_key)
);

-- [2] - Learning Signals
CREATE TABLE IF NOT EXISTS public.brain_learning_signals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    signal_type TEXT NOT NULL, -- feedback_positive, feedback_negative, outcome_success, etc.
    entity_type TEXT NOT NULL,
    entity_id TEXT NOT NULL,
    recommendation_id UUID REFERENCES public.brain_operational_recommendations(id) ON DELETE SET NULL,
    playbook_id UUID, -- References brain_playbooks if table exists
    copilot_key TEXT NOT NULL,
    weight NUMERIC NOT NULL DEFAULT 1.0,
    payload JSONB NOT NULL DEFAULT '{}',
    processed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- [3] - Copilot Effectiveness Reports
CREATE TABLE IF NOT EXISTS public.brain_copilot_effectiveness_metrics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    report_date DATE NOT NULL DEFAULT CURRENT_DATE,
    copilot_key TEXT NOT NULL,
    total_runs INTEGER DEFAULT 0,
    success_rate NUMERIC DEFAULT 0,
    avg_resolution_time_ms NUMERIC DEFAULT 0,
    accepted_recommendations INTEGER DEFAULT 0,
    dismissed_recommendations INTEGER DEFAULT 0,
    estimated_roi_value NUMERIC DEFAULT 0,
    ai_cost_total NUMERIC DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(company_id, report_date, copilot_key)
);

-- [4] - Post-Go-Live Evolution Backlog (Evidence Traceability)
CREATE TABLE IF NOT EXISTS public.brain_evolution_backlog (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    domain TEXT NOT NULL,
    affected_module TEXT NOT NULL,
    evidence_type TEXT NOT NULL, -- error, feedback, metric, user_request
    evidence_ref TEXT, -- Link to signal or metric id
    impact_level TEXT NOT NULL DEFAULT 'low',
    priority TEXT NOT NULL DEFAULT 'P2',
    status TEXT NOT NULL DEFAULT 'pending',
    recommended_action TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- [5] - Outcome Evidence Linking (ROI Bridge)
CREATE TABLE IF NOT EXISTS public.brain_outcome_evidence_links (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    signal_id UUID NOT NULL REFERENCES public.brain_learning_signals(id) ON DELETE CASCADE,
    recommendation_id UUID REFERENCES public.brain_operational_recommendations(id) ON DELETE SET NULL,
    playbook_run_id UUID,
    outcome_type TEXT NOT NULL, -- accepted, rejected, dismissed, resolved
    impact_value NUMERIC DEFAULT 0,
    evidence_ref TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- [6] - ROI Metrics Store
CREATE TABLE IF NOT EXISTS public.brain_roi_metrics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    period TEXT NOT NULL, -- YYYY-MM
    copilot_key TEXT NOT NULL,
    actual_roi NUMERIC DEFAULT 0,
    estimated_savings NUMERIC DEFAULT 0,
    ai_investment NUMERIC DEFAULT 0,
    efficiency_gain_pct NUMERIC DEFAULT 0,
    is_confirmed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(company_id, period, copilot_key)
);

-- [7] - Context Selection Telemetry (Explicability)
CREATE TABLE IF NOT EXISTS public.brain_context_selection_telemetry (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    run_id UUID NOT NULL,
    source_id TEXT NOT NULL,
    source_type TEXT NOT NULL,
    decision TEXT NOT NULL, -- included, excluded, truncated
    reason TEXT,
    priority INTEGER,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- [8] - Context Token Usage Breakdown
CREATE TABLE IF NOT EXISTS public.brain_context_usage_breakdown (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    run_id UUID NOT NULL,
    source_category TEXT NOT NULL, -- graph, history, entity, doc
    tokens_used INTEGER NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS for remate tables
ALTER TABLE public.brain_outcome_evidence_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_roi_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_context_selection_telemetry ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view outcome links"
ON public.brain_outcome_evidence_links FOR SELECT
USING (signal_id IN (SELECT id FROM public.brain_learning_signals WHERE company_id IN (SELECT company_id FROM public.user_companies WHERE user_id = auth.uid())));

CREATE POLICY "Users can view ROI metrics"
ON public.brain_roi_metrics FOR SELECT
USING (company_id IN (SELECT company_id FROM public.user_companies WHERE user_id = auth.uid()));

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_roi_metrics_period ON public.brain_roi_metrics(period, copilot_key);
CREATE INDEX IF NOT EXISTS idx_context_telemetry_run ON public.brain_context_selection_telemetry(run_id);
