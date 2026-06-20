-- BRAIN V3.0 STRUCTURE
-- Cross-Module Operational Layer

-- 1. Table: brain_cross_module_events
-- Normalization of activity from Treasury, Docs, etc.
CREATE TABLE IF NOT EXISTS public.brain_cross_module_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    source_module TEXT NOT NULL, -- treasury, docs, etc.
    event_type TEXT NOT NULL,    -- alert_generated, conciliation_failed, etc.
    severity TEXT NOT NULL DEFAULT 'info',
    
    -- Entity Reference
    entity_type TEXT NOT NULL,
    entity_id TEXT NOT NULL,
    entity_label TEXT,
    
    -- Context
    thread_id UUID REFERENCES public.brain_threads(id) ON DELETE SET NULL,
    payload_normalized JSONB NOT NULL DEFAULT '{}',
    occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    
    -- Navigation
    navigation_target TEXT,
    visibility_scope TEXT DEFAULT 'tenant',
    
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Table: brain_workrooms
-- Semantic rooms linked to entities/processes
CREATE TABLE IF NOT EXISTS public.brain_workrooms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    workroom_type TEXT NOT NULL, -- entity_focus, case_focus, etc.
    
    -- Target entity link
    linked_entity_type TEXT NOT NULL,
    linked_entity_id TEXT NOT NULL,
    source_module TEXT NOT NULL,
    
    -- State
    status TEXT DEFAULT 'active',
    metadata JSONB NOT NULL DEFAULT '{}',
    
    last_activity_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(company_id, linked_entity_type, linked_entity_id)
);

-- 3. Table: brain_workroom_links (n-to-n)
-- Links a room to multiple resources
CREATE TABLE IF NOT EXISTS public.brain_workroom_links (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workroom_id UUID NOT NULL REFERENCES public.brain_workrooms(id) ON DELETE CASCADE,
    resource_type TEXT NOT NULL, -- alert, document, individual_payment
    resource_id TEXT NOT NULL,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(workroom_id, resource_type, resource_id)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_brain_cm_events_company_occurred ON public.brain_cross_module_events(company_id, occurred_at DESC);
CREATE INDEX IF NOT EXISTS idx_brain_cm_events_entity ON public.brain_cross_module_events(entity_type, entity_id);

-- RLS Policies
ALTER TABLE public.brain_cross_module_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_workrooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_workroom_links ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view CM events for their companies"
ON public.brain_cross_module_events FOR SELECT
USING (company_id IN (SELECT company_id FROM public.user_companies WHERE user_id = auth.uid()));

CREATE POLICY "Users can view workrooms for their companies"
ON public.brain_workrooms FOR SELECT
USING (company_id IN (SELECT company_id FROM public.user_companies WHERE user_id = auth.uid()));

CREATE POLICY "Users can view workroom links for their companies"
ON public.brain_workroom_links FOR SELECT
USING (workroom_id IN (SELECT id FROM public.brain_workrooms WHERE company_id IN (SELECT company_id FROM public.user_companies WHERE user_id = auth.uid())));
