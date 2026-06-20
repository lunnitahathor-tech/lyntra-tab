-- LYNTRA V5+ STRATEGIC TRACKING (HARDENING)
-- Support for Trust Model, Confidence Routing, and Strategy Cockpits

-- [1] - Strategic Initiatives Registry
CREATE TABLE IF NOT EXISTS public.strategic_initiatives (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    key TEXT UNIQUE NOT NULL,
    label TEXT NOT NULL,
    domain TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'preparing', -- preparing, active, paused, archived
    readiness_score NUMERIC DEFAULT 0,
    owner_id UUID REFERENCES auth.users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- [2] - Entity Trust Evolution (Confidence Routing)
CREATE TABLE IF NOT EXISTS public.strategic_trust_scores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    entity_key TEXT NOT NULL, -- copilot:procurement, user:uuid, component:id
    trust_level TEXT NOT NULL DEFAULT 'unverified',
    score_numerical NUMERIC NOT NULL DEFAULT 0.5,
    factors JSONB NOT NULL DEFAULT '{}',
    evidence_trail_refs TEXT[], 
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(company_id, entity_key)
);

-- [3] - Strategic Decision Gates (Impact Control)
CREATE TABLE IF NOT EXISTS public.strategic_execution_gates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    initiative_id UUID REFERENCES public.strategic_initiatives(id) ON DELETE CASCADE,
    gate_key TEXT NOT NULL,
    label TEXT NOT NULL,
    is_unlocked BOOLEAN DEFAULT FALSE,
    criteria_snapshot JSONB NOT NULL DEFAULT '{}',
    unlocked_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- [NEW] - COPILOT V2: HUMAN-IN-THE-LOOP & QUALITY (Chat 18)

DO $$ BEGIN
    CREATE TYPE public.brain_review_status AS ENUM (
        'PENDING',
        'APPROVED',
        'CORRECTED',
        'REJECTED',
        'ESCALATED'
    );
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE public.brain_confidence_band AS ENUM (
        'HIGH',
        'MEDIUM',
        'LOW',
        'UNCERTAIN'
    );
EXCEPTION WHEN duplicate_object THEN null; END $$;

CREATE TABLE IF NOT EXISTS public.brain_human_review_queue (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    ai_run_id UUID REFERENCES public.brain_ai_runs(id),
    status public.brain_review_status DEFAULT 'PENDING',
    priority TEXT DEFAULT 'normal', -- normal, urgent, blocker
    
    assigned_role_id UUID,
    assigned_user_id UUID REFERENCES public.eth_users(id),
    
    request_payload JSONB NOT NULL,
    decision_payload JSONB,
    
    decided_by UUID REFERENCES public.eth_users(id),
    decided_at TIMESTAMPTZ,
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.brain_copilot_quality_metrics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    copilot_key TEXT NOT NULL,
    metric_name TEXT NOT NULL,
    metric_value NUMERIC NOT NULL,
    dimensions JSONB DEFAULT '{}', -- mode, tenant_type, etc.
    recorded_at TIMESTAMPTZ DEFAULT NOW()
);

-- Extended AI Run Metadata (Confidence & Routing Traces)
ALTER TABLE public.brain_ai_runs ADD COLUMN IF NOT EXISTS confidence_score NUMERIC;
ALTER TABLE public.brain_ai_runs ADD COLUMN IF NOT EXISTS confidence_band public.brain_confidence_band;
ALTER TABLE public.brain_ai_runs ADD COLUMN IF NOT EXISTS routing_decision JSONB DEFAULT '{}';
ALTER TABLE public.brain_ai_runs ADD COLUMN IF NOT EXISTS response_envelope TEXT;

-- RLS Update
ALTER TABLE public.brain_human_review_queue ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_copilot_quality_metrics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view review queue for their company"
ON public.brain_human_review_queue FOR SELECT
USING (company_id IN (SELECT company_id FROM public.user_companies WHERE user_id = auth.uid()));

-- [4] - Aggregated Strategy Cockpit Snapshots
CREATE TABLE IF NOT EXISTS public.strategic_cockpit_snapshots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    snapshot_date DATE NOT NULL DEFAULT CURRENT_DATE,
    cockpit_type TEXT NOT NULL, -- executive_risk, cash_strategy, vendor_intel
    aggregated_data JSONB NOT NULL DEFAULT '{}',
    confidence_level NUMERIC DEFAULT 0,
    recommendation_summary TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS
ALTER TABLE public.strategic_initiatives ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.strategic_trust_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.strategic_execution_gates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.strategic_cockpit_snapshots ENABLE ROW LEVEL SECURITY;

-- Default Policies (Company Level)
CREATE POLICY "Users can view strategic data for their company"
ON public.strategic_trust_scores FOR SELECT
USING (company_id IN (SELECT company_id FROM public.user_companies WHERE user_id = auth.uid()));

-- Indexes
CREATE INDEX IF NOT EXISTS idx_trust_scores_lookup ON public.strategic_trust_scores(company_id, entity_key);
CREATE INDEX IF NOT EXISTS idx_cockpit_history ON public.strategic_cockpit_snapshots(company_id, cocktail_type, snapshot_date);
