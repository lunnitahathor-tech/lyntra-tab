-- BRAIN V3.0 & V3.1 UNIFIED STRUCTURE
-- Coordinating Fabric & Vertical Copilots

-- [PHASE V3.0A] - Event Taxonomy
CREATE TABLE IF NOT EXISTS public.brain_cross_module_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    source_module TEXT NOT NULL,
    event_type TEXT NOT NULL,
    severity TEXT NOT NULL DEFAULT 'info',
    entity_type TEXT NOT NULL,
    entity_id TEXT NOT NULL,
    entity_label TEXT,
    thread_id UUID REFERENCES public.brain_threads(id) ON DELETE SET NULL,
    payload_normalized JSONB NOT NULL DEFAULT '{}',
    occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    navigation_target TEXT,
    visibility_scope TEXT DEFAULT 'tenant',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- [PHASE V3.0B] - Workrooms
CREATE TABLE IF NOT EXISTS public.brain_workrooms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    workroom_type TEXT NOT NULL,
    linked_entity_type TEXT NOT NULL,
    linked_entity_id TEXT NOT NULL,
    source_module TEXT NOT NULL,
    status TEXT DEFAULT 'active',
    metadata JSONB NOT NULL DEFAULT '{}',
    last_activity_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(company_id, linked_entity_type, linked_entity_id)
);

-- [PHASE V3.1A] - Copilot Profiles
CREATE TABLE IF NOT EXISTS public.brain_copilot_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE, -- NULL means global
    copilot_key TEXT NOT NULL,
    label TEXT NOT NULL,
    domain TEXT NOT NULL,
    description TEXT,
    supported_commands TEXT[] DEFAULT '{}',
    supported_actions TEXT[] DEFAULT '{}',
    risk_level TEXT DEFAULT 'low',
    context_strategy TEXT DEFAULT 'shallow',
    ui_mode TEXT DEFAULT 'chat',
    status TEXT DEFAULT 'active',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(company_id, copilot_key)
);

-- [PHASE V3.1F] - AI Run Extension (Conceptual)
-- ALTER TABLE public.brain_ai_runs ADD COLUMN IF NOT EXISTS copilot_key TEXT;
-- ALTER TABLE public.brain_ai_runs ADD COLUMN IF NOT EXISTS skill_key TEXT;

-- RLS & Indexes
ALTER TABLE public.brain_cross_module_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_workrooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_copilot_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view CM events for their companies"
ON public.brain_cross_module_events FOR SELECT
USING (company_id IN (SELECT company_id FROM public.user_companies WHERE user_id = auth.uid()));

CREATE POLICY "Users can view workrooms for their companies"
ON public.brain_workrooms FOR SELECT
USING (company_id IN (SELECT company_id FROM public.user_companies WHERE user_id = auth.uid()));

CREATE POLICY "Users can view copilot profiles"
ON public.brain_copilot_profiles FOR SELECT
USING (company_id IS NULL OR company_id IN (SELECT company_id FROM public.user_companies WHERE user_id = auth.uid()));

-- Global Copilot Profiles Seed
INSERT INTO public.brain_copilot_profiles (copilot_key, label, domain, description, supported_commands, risk_level)
VALUES 
('treasury_copilot', 'Treasury & Liquidity Expert', 'treasury', 'Expert in cash flow, pools, and financial risk.', '{/treasury-summary, /cash-risks}', 'medium'),
('document_copilot', 'Document & Compliance Expert', 'document_management', 'Expert in files, contracts, and retention rules.', '{/document-summary, /classify-docs}', 'low'),
('risk_copilot', 'Risk & Alert Expert', 'risk', 'Expert in critical signals and compliance auditing.', '{/risk-summary, /open-alerts}', 'high')
ON CONFLICT DO NOTHING;
