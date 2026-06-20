-- =============================================================================
-- LYNTRA OS — BUDGETS CORE INFRASTRUCTURE
-- =============================================================================
-- Core tables for budget planning, versioning, and allocation.
-- =============================================================================

BEGIN;

-- 0. HELPERS (Already defined in 22, but keeping it idempotent)
CREATE OR REPLACE FUNCTION public.fn_set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. BUDGET PLANS
-- Basic container for a budget (e.g., "Fiscal Year 2026", "Expansion Project X")
CREATE TABLE IF NOT EXISTS public.eth_budget_plans (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id      UUID NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    name            TEXT NOT NULL,
    description     TEXT,
    fiscal_year     INTEGER NOT NULL,
    currency        TEXT NOT NULL DEFAULT 'EUR',
    status          TEXT NOT NULL DEFAULT 'DRAFT'
                    CHECK (status IN ('DRAFT', 'ACTIVE', 'ARCHIVED')),
    metadata        JSONB DEFAULT '{}',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. BUDGET VERSIONS
-- Specific editions of a plan (e.g., "V1 - Original", "V2 - Q1 Forecast")
CREATE TABLE IF NOT EXISTS public.eth_budget_versions (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    plan_id         UUID NOT NULL REFERENCES public.eth_budget_plans(id) ON DELETE CASCADE,
    company_id      UUID NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    label           TEXT NOT NULL,
    status          TEXT NOT NULL DEFAULT 'DRAFT'
                    CHECK (status IN ('DRAFT', 'REVIEW', 'APPROVED', 'REJECTED', 'ARCHIVED')),
    is_locked       BOOLEAN NOT NULL DEFAULT false,
    version_number  INTEGER NOT NULL DEFAULT 1,
    metadata        JSONB DEFAULT '{}',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. BUDGET SCENARIOS
-- Variations within a version (e.g., "Base Case", "Pessimistic", "Aggressive")
CREATE TABLE IF NOT EXISTS public.eth_budget_scenarios (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    version_id      UUID NOT NULL REFERENCES public.eth_budget_versions(id) ON DELETE CASCADE,
    company_id      UUID NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    label           TEXT NOT NULL, -- e.g., 'BASE', 'UPPER', 'LOWER'
    code            TEXT NOT NULL,
    metadata        JSONB DEFAULT '{}',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(version_id, code)
);

-- 4. BUDGET PERIODS
-- Discrete time buckets for a version (usually monthly)
CREATE TABLE IF NOT EXISTS public.eth_budget_periods (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    version_id      UUID NOT NULL REFERENCES public.eth_budget_versions(id) ON DELETE CASCADE,
    company_id      UUID NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    label           TEXT NOT NULL, -- e.g., 'Jan 2026'
    start_date      DATE NOT NULL,
    end_date        DATE NOT NULL,
    metadata        JSONB DEFAULT '{}',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (start_date <= end_date)
);

-- 5. BUDGET LINES
-- What are we budgeting for? (Category + Org Entity)
CREATE TABLE IF NOT EXISTS public.eth_budget_lines (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    version_id      UUID NOT NULL REFERENCES public.eth_budget_versions(id) ON DELETE CASCADE,
    company_id      UUID NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    category_id     UUID REFERENCES public.cf_categories(id) ON DELETE SET NULL,
    cost_center_id  UUID REFERENCES public.eth_cost_centers(id) ON DELETE SET NULL,
    project_id      UUID REFERENCES public.eth_projects(id) ON DELETE SET NULL,
    name            TEXT NOT NULL,
    code            TEXT,
    line_type       TEXT NOT NULL DEFAULT 'OPEX'
                    CHECK (line_type IN ('CAPEX', 'OPEX')),
    metadata        JSONB DEFAULT '{}',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. BUDGET ASSUMPTIONS
-- Key drivers or variables for the budget version
CREATE TABLE IF NOT EXISTS public.eth_budget_assumptions (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    version_id      UUID NOT NULL REFERENCES public.eth_budget_versions(id) ON DELETE CASCADE,
    company_id      UUID NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    label           TEXT NOT NULL,
    description     TEXT,
    value_type      TEXT NOT NULL DEFAULT 'NUMBER', -- NUMBER, PERCENT, TEXT
    value           TEXT NOT NULL,
    metadata        JSONB DEFAULT '{}',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. BUDGET ALLOCATIONS
-- The core data: How much money for Line X, Period Y, Scenario Z
CREATE TABLE IF NOT EXISTS public.eth_budget_allocations (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    line_id         UUID NOT NULL REFERENCES public.eth_budget_lines(id) ON DELETE CASCADE,
    period_id       UUID NOT NULL REFERENCES public.eth_budget_periods(id) ON DELETE CASCADE,
    scenario_id     UUID NOT NULL REFERENCES public.eth_budget_scenarios(id) ON DELETE CASCADE,
    company_id      UUID NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    amount          DECIMAL(20, 2) NOT NULL DEFAULT 0,
    metadata        JSONB DEFAULT '{}',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(line_id, period_id, scenario_id)
);

-- 8. TRIGGERS
DO $$ 
DECLARE
    tbl TEXT;
BEGIN
    FOREACH tbl IN ARRAY ARRAY[
        'eth_budget_plans', 'eth_budget_versions', 'eth_budget_scenarios', 
        'eth_budget_periods', 'eth_budget_lines', 'eth_budget_assumptions', 
        'eth_budget_allocations'
    ] LOOP
        EXECUTE format(
            'DROP TRIGGER IF EXISTS tr_set_updated_at ON public.%I; '
            'CREATE TRIGGER tr_set_updated_at BEFORE UPDATE ON public.%I '
            'FOR EACH ROW EXECUTE FUNCTION public.fn_set_updated_at();',
            tbl, tbl
        );
    END LOOP;
END $$;

-- 9. RLS
DO $$ 
DECLARE
    tbl TEXT;
BEGIN
    FOREACH tbl IN ARRAY ARRAY[
        'eth_budget_plans', 'eth_budget_versions', 'eth_budget_scenarios', 
        'eth_budget_periods', 'eth_budget_lines', 'eth_budget_assumptions', 
        'eth_budget_allocations'
    ] LOOP
        EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', tbl);
        
        -- SELECT access
        EXECUTE format(
            'DROP POLICY IF EXISTS %I_select_policy ON public.%I; '
            'CREATE POLICY %I_select_policy ON public.%I FOR SELECT '
            'USING (public.eth_user_has_company_access(company_id));',
            tbl, tbl, tbl, tbl
        );
        
        -- ALL access (Admin)
        EXECUTE format(
            'DROP POLICY IF EXISTS %I_admin_policy ON public.%I; '
            'CREATE POLICY %I_admin_policy ON public.%I FOR ALL '
            'USING (public.eth_current_security_level() >= 7 AND public.eth_user_has_company_access(company_id));',
            tbl, tbl, tbl, tbl
        );
    END LOOP;
END $$;

-- 10. INDEXES
CREATE INDEX IF NOT EXISTS idx_budget_plans_company ON public.eth_budget_plans(company_id);
CREATE INDEX IF NOT EXISTS idx_budget_versions_plan ON public.eth_budget_versions(plan_id);
CREATE INDEX IF NOT EXISTS idx_budget_alloc_line ON public.eth_budget_allocations(line_id);
CREATE INDEX IF NOT EXISTS idx_budget_alloc_period ON public.eth_budget_allocations(period_id);
CREATE INDEX IF NOT EXISTS idx_budget_lines_version ON public.eth_budget_lines(version_id);

COMMIT;
