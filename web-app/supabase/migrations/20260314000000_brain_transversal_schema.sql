-- ==========================================
-- BRAIN IA - TRANSVERSAL OPERATIONAL SCHEMA
-- ==========================================
-- Objetivo: Habilitar la persistencia real para Workrooms, Grafo, Playbooks e Impacto.

-- 1. ENUMS ADICIONALES
DO $$ BEGIN
    CREATE TYPE public.brain_workroom_type AS ENUM (
        'entity_focus',
        'case_focus',
        'alert_focus',
        'process_focus',
        'document_focus'
    );
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE public.brain_event_severity AS ENUM ('info', 'warning', 'critical', 'success');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE public.brain_impact_type AS ENUM ('block', 'delay', 'risk', 'escalation');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE public.brain_playbook_status AS ENUM ('draft', 'active', 'paused', 'archived');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE public.brain_playbook_run_status AS ENUM (
        'suggested', 'started', 'in_progress', 'blocked', 'completed', 'cancelled', 'escalated'
    );
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE public.brain_memory_type AS ENUM ('case', 'entity', 'playbook', 'tenant');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE public.brain_resolution_outcome AS ENUM (
        'resolved', 'resolved_with_escalation', 'blocked', 'reopened', 'deferred', 'false_positive', 'insufficient_evidence'
    );
EXCEPTION WHEN duplicate_object THEN null; END $$;

-- 2. TABLAS

-- A. WORKROOMS (Espacios operativos)
CREATE TABLE IF NOT EXISTS public.brain_workrooms (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    name text NOT NULL,
    workroom_type public.brain_workroom_type NOT NULL,
    status text NOT NULL DEFAULT 'active',
    
    linked_entity_type text NOT NULL,
    linked_entity_id uuid NOT NULL,
    source_module text NOT NULL,
    
    owner_id uuid REFERENCES public.eth_users(id) ON DELETE SET NULL,
    
    metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
    last_activity_at timestamptz NOT NULL DEFAULT now(),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT brain_workrooms_status_chk CHECK (status IN ('active', 'archived', 'closed'))
);

-- B. WORKROOM LINKS (Recursos vinculados N:M)
CREATE TABLE IF NOT EXISTS public.brain_workroom_links (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workroom_id uuid NOT NULL REFERENCES public.brain_workrooms(id) ON DELETE CASCADE,
    resource_type text NOT NULL,
    resource_id uuid NOT NULL,
    metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE(workroom_id, resource_type, resource_id)
);

-- C. CROSS-MODULE EVENTS (Taxonomía compartida)
CREATE TABLE IF NOT EXISTS public.brain_cross_module_events (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    source_module text NOT NULL,
    event_type text NOT NULL,
    severity public.brain_event_severity NOT NULL DEFAULT 'info',
    
    entity_type text NOT NULL,
    entity_id uuid NOT NULL,
    entity_label text NULL,
    
    thread_id uuid REFERENCES public.brain_threads(id) ON DELETE SET NULL,
    workroom_id uuid REFERENCES public.brain_workrooms(id) ON DELETE SET NULL,
    
    payload_normalized jsonb NOT NULL DEFAULT '{}'::jsonb,
    navigation_target text NULL,
    visibility_scope text NOT NULL DEFAULT 'tenant',
    
    occurred_at timestamptz NOT NULL DEFAULT now(),
    created_by uuid REFERENCES public.eth_users(id) ON DELETE SET NULL,
    created_at timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT brain_cm_events_visibility_chk CHECK (visibility_scope IN ('private', 'tenant', 'global'))
);

-- D. KNOWLEDGE GRAPH (Nodos y Aristas V1)
CREATE TABLE IF NOT EXISTS public.brain_graph_nodes (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    node_type text NOT NULL,
    entity_type text NOT NULL,
    entity_id uuid NOT NULL,
    canonical_label text NOT NULL,
    metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
    last_seen_at timestamptz NOT NULL DEFAULT now(),
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE(company_id, entity_type, entity_id)
);

CREATE TABLE IF NOT EXISTS public.brain_graph_edges (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    source_node_id uuid NOT NULL REFERENCES public.brain_graph_nodes(id) ON DELETE CASCADE,
    target_node_id uuid NOT NULL REFERENCES public.brain_graph_nodes(id) ON DELETE CASCADE,
    edge_type text NOT NULL,
    strength float NOT NULL DEFAULT 1.0,
    metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE(source_node_id, target_node_id, edge_type)
);

-- E. IMPACT ENGINE
CREATE TABLE IF NOT EXISTS public.brain_impact_assessments (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    source_entity_type text NOT NULL,
    source_entity_id uuid NOT NULL,
    source_workroom_id uuid REFERENCES public.brain_workrooms(id) ON DELETE SET NULL,
    
    impact_type public.brain_impact_type NOT NULL,
    impact_score jsonb NOT NULL, -- {score, severity, criticality, factors}
    propagation_payload jsonb NOT NULL DEFAULT '[]'::jsonb,
    
    created_at timestamptz NOT NULL DEFAULT now()
);

-- F. PLAYBOOKS
CREATE TABLE IF NOT EXISTS public.brain_playbooks (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid REFERENCES public.eth_companies(id) ON DELETE CASCADE, -- Null = GLOBAL
    playbook_key text NOT NULL,
    label text NOT NULL,
    domain text NOT NULL,
    description text NULL,
    status public.brain_playbook_status NOT NULL DEFAULT 'draft',
    trigger_patterns text[] NOT NULL DEFAULT '{}',
    applicable_entity_types text[] NOT NULL DEFAULT '{}',
    severity_scope text[] NOT NULL DEFAULT '{}',
    metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE(company_id, playbook_key)
);

CREATE TABLE IF NOT EXISTS public.brain_playbook_steps (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    playbook_id uuid NOT NULL REFERENCES public.brain_playbooks(id) ON DELETE CASCADE,
    step_key text NOT NULL,
    title text NOT NULL,
    description text NULL,
    step_type text NOT NULL,
    is_required boolean NOT NULL DEFAULT true,
    order_index integer NOT NULL,
    action_payload jsonb NOT NULL DEFAULT '{}'::jsonb,
    evidence_required text NULL,
    completion_rules jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE(playbook_id, step_key)
);

CREATE TABLE IF NOT EXISTS public.brain_playbook_runs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    playbook_id uuid NOT NULL REFERENCES public.brain_playbooks(id) ON DELETE PROTECT,
    workroom_id uuid REFERENCES public.brain_workrooms(id) ON DELETE SET NULL,
    entity_type text NOT NULL,
    entity_id uuid NOT NULL,
    status public.brain_playbook_run_status NOT NULL DEFAULT 'started',
    current_step_id uuid REFERENCES public.brain_playbook_steps(id) ON DELETE SET NULL,
    started_by uuid REFERENCES public.eth_users(id) ON DELETE SET NULL,
    context_snapshot jsonb NOT NULL DEFAULT '{}'::jsonb,
    outcome text NULL,
    started_at timestamptz NOT NULL DEFAULT now(),
    completed_at timestamptz NULL,
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.brain_playbook_step_runs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    playbook_run_id uuid NOT NULL REFERENCES public.brain_playbook_runs(id) ON DELETE CASCADE,
    step_id uuid NOT NULL REFERENCES public.brain_playbook_steps(id) ON DELETE PROTECT,
    status text NOT NULL DEFAULT 'pending',
    completed_by uuid REFERENCES public.eth_users(id) ON DELETE SET NULL,
    evidence_payload jsonb NOT NULL DEFAULT '{}'::jsonb,
    decision_payload jsonb NOT NULL DEFAULT '{}'::jsonb,
    notes text NULL,
    completed_at timestamptz NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT brain_pb_step_status_chk CHECK (status IN ('pending', 'completed', 'skipped', 'blocked'))
);

CREATE TABLE IF NOT EXISTS public.brain_decision_records (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    run_id uuid REFERENCES public.brain_playbook_runs(id) ON DELETE SET NULL,
    step_run_id uuid REFERENCES public.brain_playbook_step_runs(id) ON DELETE SET NULL,
    actor_id uuid NOT NULL REFERENCES public.eth_users(id) ON DELETE RESTRICT,
    decision text NOT NULL,
    reason text NOT NULL,
    evidence_summary text NULL,
    impact_mitigated_score integer NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- G. MEMORY & LEARNING
CREATE TABLE IF NOT EXISTS public.brain_memory_records (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    memory_type public.brain_memory_type NOT NULL,
    entity_type text NOT NULL,
    entity_id uuid NOT NULL,
    workroom_id uuid REFERENCES public.brain_workrooms(id) ON DELETE SET NULL,
    source_playbook_run_id uuid REFERENCES public.brain_playbook_runs(id) ON DELETE SET NULL,
    source_ai_run_id uuid REFERENCES public.brain_ai_runs(id) ON DELETE SET NULL,
    summary text NOT NULL,
    memory_payload jsonb NOT NULL DEFAULT '{}'::jsonb,
    outcome public.brain_resolution_outcome NOT NULL,
    resolution_score integer NULL CHECK (resolution_score BETWEEN 0 AND 100),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

-- 3. UPDATED_AT TRIGGERS
CREATE TRIGGER set_brain_workrooms_updated_at BEFORE UPDATE ON public.brain_workrooms FOR EACH ROW EXECUTE FUNCTION public.brain_set_updated_at();
CREATE TRIGGER set_brain_graph_edges_updated_at BEFORE UPDATE ON public.brain_graph_edges FOR EACH ROW EXECUTE FUNCTION public.brain_set_updated_at();
CREATE TRIGGER set_brain_playbooks_updated_at BEFORE UPDATE ON public.brain_playbooks FOR EACH ROW EXECUTE FUNCTION public.brain_set_updated_at();
CREATE TRIGGER set_brain_playbook_runs_updated_at BEFORE UPDATE ON public.brain_playbook_runs FOR EACH ROW EXECUTE FUNCTION public.brain_set_updated_at();
CREATE TRIGGER set_brain_memory_records_updated_at BEFORE UPDATE ON public.brain_memory_records FOR EACH ROW EXECUTE FUNCTION public.brain_set_updated_at();

-- 4. ÍNDICES DE RENDIMIENTO
CREATE INDEX idx_bw_entity ON public.brain_workrooms(company_id, linked_entity_type, linked_entity_id);
CREATE INDEX idx_bcme_entity ON public.brain_cross_module_events(company_id, entity_type, entity_id);
CREATE INDEX idx_bgn_entity ON public.brain_graph_nodes(company_id, entity_type, entity_id);
CREATE INDEX idx_bge_source ON public.brain_graph_edges(source_node_id);
CREATE INDEX idx_bge_target ON public.brain_graph_edges(target_node_id);
CREATE INDEX idx_bmr_entity ON public.brain_memory_records(company_id, entity_type, entity_id);

-- 5. RLS
ALTER TABLE public.brain_workrooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_workroom_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_cross_module_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_graph_nodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_graph_edges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_impact_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_playbooks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_playbook_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_playbook_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_playbook_step_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_decision_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_memory_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Transversal Tenant Isolation" ON public.brain_workrooms FOR ALL USING (company_id IN (SELECT company_id FROM public.eth_team_members WHERE app_user_id = auth.uid()));
CREATE POLICY "Transversal Tenant Isolation" ON public.brain_workroom_links FOR ALL USING (EXISTS (SELECT 1 FROM public.brain_workrooms bw WHERE bw.id = workroom_id));
CREATE POLICY "Transversal Tenant Isolation" ON public.brain_cross_module_events FOR ALL USING (company_id IN (SELECT company_id FROM public.eth_team_members WHERE app_user_id = auth.uid()));
CREATE POLICY "Transversal Tenant Isolation" ON public.brain_graph_nodes FOR ALL USING (company_id IN (SELECT company_id FROM public.eth_team_members WHERE app_user_id = auth.uid()));
CREATE POLICY "Transversal Tenant Isolation" ON public.brain_graph_edges FOR ALL USING (company_id IN (SELECT company_id FROM public.eth_team_members WHERE app_user_id = auth.uid()));
CREATE POLICY "Transversal Tenant Isolation" ON public.brain_impact_assessments FOR ALL USING (company_id IN (SELECT company_id FROM public.eth_team_members WHERE app_user_id = auth.uid()));
CREATE POLICY "Transversal Tenant Isolation" ON public.brain_playbooks FOR SELECT USING (company_id IS NULL OR company_id IN (SELECT company_id FROM public.eth_team_members WHERE app_user_id = auth.uid()));
CREATE POLICY "Transversal Tenant Isolation" ON public.brain_playbook_steps FOR ALL USING (EXISTS (SELECT 1 FROM public.brain_playbooks bp WHERE bp.id = playbook_id));
CREATE POLICY "Transversal Tenant Isolation" ON public.brain_playbook_runs FOR ALL USING (company_id IN (SELECT company_id FROM public.eth_team_members WHERE app_user_id = auth.uid()));
CREATE POLICY "Transversal Tenant Isolation" ON public.brain_playbook_step_runs FOR ALL USING (EXISTS (SELECT 1 FROM public.brain_playbook_runs bpr WHERE bpr.id = playbook_run_id));
CREATE POLICY "Transversal Tenant Isolation" ON public.brain_decision_records FOR ALL USING (company_id IN (SELECT company_id FROM public.eth_team_members WHERE app_user_id = auth.uid()));
CREATE POLICY "Transversal Tenant Isolation" ON public.brain_memory_records FOR ALL USING (company_id IN (SELECT company_id FROM public.eth_team_members WHERE app_user_id = auth.uid()));
