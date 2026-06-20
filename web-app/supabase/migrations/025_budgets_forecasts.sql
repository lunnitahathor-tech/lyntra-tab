-- =============================================================================
-- LYNTRA OS — BUDGETS FORECASTS & REVISIONS
-- =============================================================================
-- Extends budget versions to support forecasting and revisions baseline.
-- =============================================================================

BEGIN;

-- 1. VERSION TYPE ENUM
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'eth_budget_version_type') THEN
        CREATE TYPE public.eth_budget_version_type AS ENUM ('BUDGET', 'FORECAST');
    END IF;
END $$;

-- 2. EXTENSIONS TO eth_budget_versions
ALTER TABLE public.eth_budget_versions 
ADD COLUMN IF NOT EXISTS version_type public.eth_budget_version_type NOT NULL DEFAULT 'BUDGET',
ADD COLUMN IF NOT EXISTS parent_version_id UUID REFERENCES public.eth_budget_versions(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS forecast_month INTEGER CHECK (forecast_month BETWEEN 1 AND 12);

-- 3. INDEXES FOR PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_budget_versions_parent ON public.eth_budget_versions(parent_version_id);
CREATE INDEX IF NOT EXISTS idx_budget_versions_type ON public.eth_budget_versions(version_type);

-- 4. HELPER TO CHECK IF A VERSION IS A BASELINE
COMMENT ON COLUMN public.eth_budget_versions.forecast_month IS 'Defining the split point: Months <= forecast_month use ACTUALS, Months > forecast_month use FORECAST values.';

COMMIT;
