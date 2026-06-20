-- =============================================================================
-- LYNTRA OS — BUDGETS ORGANIZATIONAL MAPPING
-- =============================================================================
-- Defines Cost Centers and Projects as key organizational entities for Budgets.
-- =============================================================================

BEGIN;

-- 0. HELPERS
CREATE OR REPLACE FUNCTION public.fn_set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. COST CENTERS
CREATE TABLE IF NOT EXISTS public.eth_cost_centers (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id      UUID NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    department_id   UUID REFERENCES public.eth_departments(id) ON DELETE SET NULL,
    name            TEXT NOT NULL,
    code            TEXT NOT NULL,
    description     TEXT,
    manager_id      UUID REFERENCES public.eth_users(id) ON DELETE SET NULL,
    is_active       BOOLEAN NOT NULL DEFAULT true,
    metadata        JSONB DEFAULT '{}',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(company_id, code)
);

-- 2. PROJECTS
CREATE TABLE IF NOT EXISTS public.eth_projects (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id      UUID NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    name            TEXT NOT NULL,
    code            TEXT NOT NULL,
    description     TEXT,
    status          TEXT NOT NULL DEFAULT 'ACTIVE'
                    CHECK (status IN ('ACTIVE', 'COMPLETED', 'ON_HOLD', 'CANCELLED')),
    is_active       BOOLEAN NOT NULL DEFAULT true,
    start_date      DATE,
    end_date        DATE,
    metadata        JSONB DEFAULT '{}',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(company_id, code)
);

-- 3. UPDATED_AT TRIGGERS
DO $$ 
DECLARE
    tbl TEXT;
BEGIN
    FOREACH tbl IN ARRAY ARRAY['eth_cost_centers', 'eth_projects'] LOOP
        EXECUTE format(
            'DROP TRIGGER IF EXISTS tr_set_updated_at ON public.%I; '
            'CREATE TRIGGER tr_set_updated_at BEFORE UPDATE ON public.%I '
            'FOR EACH ROW EXECUTE FUNCTION public.fn_set_updated_at();',
            tbl, tbl
        );
    END LOOP;
END $$;

-- 4. RLS POLICIES
ALTER TABLE public.eth_cost_centers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eth_projects ENABLE ROW LEVEL SECURITY;

-- 4.1 Cost Centers Policies
DROP POLICY IF EXISTS "cost_center_access" ON public.eth_cost_centers;
CREATE POLICY "cost_center_access" ON public.eth_cost_centers
FOR SELECT USING (
    public.eth_user_has_company_access(company_id)
);

DROP POLICY IF EXISTS "cost_center_admin" ON public.eth_cost_centers;
CREATE POLICY "cost_center_admin" ON public.eth_cost_centers
FOR ALL USING (
    public.eth_current_security_level() >= 7
    AND public.eth_user_has_company_access(company_id)
);

-- 4.2 Projects Policies
DROP POLICY IF EXISTS "project_access" ON public.eth_projects;
CREATE POLICY "project_access" ON public.eth_projects
FOR SELECT USING (
    public.eth_user_has_company_access(company_id)
);

DROP POLICY IF EXISTS "project_admin" ON public.eth_projects;
CREATE POLICY "project_admin" ON public.eth_projects
FOR ALL USING (
    public.eth_current_security_level() >= 7
    AND public.eth_user_has_company_access(company_id)
);

-- 5. INDEXES
CREATE INDEX IF NOT EXISTS idx_eth_cc_company ON public.eth_cost_centers(company_id);
CREATE INDEX IF NOT EXISTS idx_eth_cc_dept ON public.eth_cost_centers(department_id);
CREATE INDEX IF NOT EXISTS idx_eth_proj_company ON public.eth_projects(company_id);
CREATE INDEX IF NOT EXISTS idx_eth_proj_status ON public.eth_projects(status);

COMMIT;
