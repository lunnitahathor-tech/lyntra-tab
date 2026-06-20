-- =============================================================================
-- LYNTRA OS — BUDGETS RESERVES INFRASTRUCTURE
-- =============================================================================
-- Implementation of Contingency and Management Reserves.
-- =============================================================================

BEGIN;

-- 1. EXTEND LINE TYPES
-- We need to add 'RESERVE' to the check constraint of eth_budget_lines.
ALTER TABLE public.eth_budget_lines 
DROP CONSTRAINT IF EXISTS eth_budget_lines_line_type_check;

ALTER TABLE public.eth_budget_lines 
ADD CONSTRAINT eth_budget_lines_line_type_check 
CHECK (line_type IN ('CAPEX', 'OPEX', 'RESERVE'));

-- 2. RESERVE TRANSACTIONS TABLE
-- Tracks movement of funds from a RESERVE line to an operational line.
CREATE TABLE IF NOT EXISTS public.eth_budget_reserve_transactions (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id          UUID NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    reserve_line_id     UUID NOT NULL REFERENCES public.eth_budget_lines(id) ON DELETE CASCADE,
    target_line_id      UUID NOT NULL REFERENCES public.eth_budget_lines(id) ON DELETE CASCADE,
    period_id           UUID NOT NULL REFERENCES public.eth_budget_periods(id) ON DELETE CASCADE,
    transaction_type    TEXT NOT NULL DEFAULT 'ALLOCATION'
                        CHECK (transaction_type IN ('ALLOCATION', 'RELEASE', 'ADJUSTMENT')),
    amount              DECIMAL(20, 2) NOT NULL,
    reason              TEXT,
    actor_id            UUID, -- For audit
    metadata            JSONB DEFAULT '{}',
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indices for performance
CREATE INDEX IF NOT EXISTS idx_reserve_trans_reserve ON public.eth_budget_reserve_transactions(reserve_line_id);
CREATE INDEX IF NOT EXISTS idx_reserve_trans_target ON public.eth_budget_reserve_transactions(target_line_id);
CREATE INDEX IF NOT EXISTS idx_reserve_trans_period ON public.eth_budget_reserve_transactions(period_id);

-- RLS
ALTER TABLE public.eth_budget_reserve_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY eth_budget_reserve_trans_select_policy ON public.eth_budget_reserve_transactions 
FOR SELECT USING (public.eth_user_has_company_access(company_id));

CREATE POLICY eth_budget_reserve_trans_admin_policy ON public.eth_budget_reserve_transactions 
FOR ALL USING (public.eth_current_security_level() >= 7 AND public.eth_user_has_company_access(company_id));

-- 3. AVAILABILITY FUNCTIONS UPDATE (LOGIC)
-- We add a function to calculate the "boost" received by a line from reserves.

CREATE OR REPLACE FUNCTION public.get_budget_line_funding_boost(
    p_line_id UUID,
    p_period_id UUID DEFAULT NULL
)
RETURNS DECIMAL(20, 2) AS $$
DECLARE
    v_total_boost DECIMAL(20, 2);
BEGIN
    SELECT COALESCE(SUM(
        CASE 
            WHEN transaction_type = 'ALLOCATION' THEN amount
            WHEN transaction_type = 'RELEASE' THEN -amount
            ELSE 0
        END
    ), 0) INTO v_total_boost
    FROM public.eth_budget_reserve_transactions
    WHERE target_line_id = p_line_id
    AND (p_period_id IS NULL OR period_id = p_period_id);
    
    RETURN v_total_boost;
END;
$$ LANGUAGE plpgsql;

-- 4. RESERVE CAPACITY FUNCTION
-- Calculates how much a reserve line can still allocate.

CREATE OR REPLACE FUNCTION public.get_budget_reserve_available(
    p_reserve_line_id UUID,
    p_period_id UUID DEFAULT NULL
)
RETURNS DECIMAL(20, 2) AS $$
DECLARE
    v_planned DECIMAL(20, 2);
    v_allocated DECIMAL(20, 2);
BEGIN
    -- 1. Get planned amount in that reserve for the period(s)
    SELECT COALESCE(SUM(amount), 0) INTO v_planned
    FROM public.eth_budget_allocations
    WHERE line_id = p_reserve_line_id
    AND (p_period_id IS NULL OR period_id = p_period_id);
    
    -- 2. Get what has been moved out
    SELECT COALESCE(SUM(
        CASE 
            WHEN transaction_type = 'ALLOCATION' THEN amount
            WHEN transaction_type = 'RELEASE' THEN -amount
            ELSE 0
        END
    ), 0) INTO v_allocated
    FROM public.eth_budget_reserve_transactions
    WHERE reserve_line_id = p_reserve_line_id
    AND (p_period_id IS NULL OR period_id = p_period_id);
    
    RETURN v_planned - v_allocated;
END;
$$ LANGUAGE plpgsql;

COMMIT;
