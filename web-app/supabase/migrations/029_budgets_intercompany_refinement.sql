-- =============================================================================
-- LYNTRA OS — BUDGETS INTERCOMPANY REFINEMENT
-- =============================================================================
-- Advanced consumption models and automated impact tracking.
-- =============================================================================

BEGIN;

-- 1. EXTEND INTERCOMPANY RULES
-- Add consumption model to rules.
ALTER TABLE public.eth_budget_intercompany_rules 
ADD COLUMN IF NOT EXISTS consumption_model TEXT NOT NULL DEFAULT 'RECEPTOR'
CHECK (consumption_model IN ('RECEPTOR', 'EMISOR', 'DUAL', 'NONE'));

-- 2. INTERCOMPANY IMPACT CALCULATION
-- Calculates how much intercompany-driven cost affects a specific budget line.
CREATE OR REPLACE FUNCTION public.get_budget_line_intercompany_impact(
    p_line_id UUID,
    p_period_id UUID
)
RETURNS DECIMAL(20, 2) AS $$
DECLARE
    v_impact DECIMAL(20, 2) := 0;
    v_received_impact DECIMAL(20, 2) := 0;
    v_mirror_impact DECIMAL(20, 2) := 0;
BEGIN
    -- A. Impact from incoming charges (where this line is target or belongs to target company)
    -- If a charge is POSTED, it counts towards consumption.
    SELECT COALESCE(SUM(amount), 0)
    INTO v_received_impact
    FROM public.eth_budget_intercompany_charges
    WHERE target_line_id = p_line_id
      AND period_id = p_period_id
      AND status = 'POSTED';

    -- B. Impact from mirror emission (where this line is source and model is EMISOR or DUAL)
    -- This reflects the "negative" availability or committed cost in the emitter side.
    SELECT COALESCE(SUM(c.amount), 0)
    INTO v_mirror_impact
    FROM public.eth_budget_intercompany_charges c
    JOIN public.eth_budget_intercompany_rules r ON c.rule_id = r.id
    WHERE c.source_line_id = p_line_id
      AND c.period_id = p_period_id
      AND r.consumption_model IN ('EMISOR', 'DUAL')
      AND c.status != 'REJECTED';

    v_impact := v_received_impact + v_mirror_impact;
    RETURN v_impact;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- 3. UPDATE CONSUMPTION AGGREGATION
-- Include intercompany impact in the main summary RPC.
CREATE OR REPLACE FUNCTION public.get_budget_line_consumption(
    p_version_id UUID
)
RETURNS TABLE (
    line_id UUID,
    period_id UUID,
    committed DECIMAL(18,2),
    accrued DECIMAL(18,2),
    paid DECIMAL(18,2),
    funding_boost DECIMAL(18,2),
    intercompany_impact DECIMAL(18,2)
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        l.id as line_id,
        per.id as period_id,
        COALESCE(SUM(cl.amount) FILTER (WHERE cl.consumption_type = 'COMMITTED'), 0) as committed,
        COALESCE(SUM(cl.amount) FILTER (WHERE cl.consumption_type = 'ACCRUED'), 0) as accrued,
        COALESCE(SUM(cl.amount) FILTER (WHERE cl.consumption_type = 'PAID'), 0) as paid,
        COALESCE(public.get_budget_line_funding_boost(l.id, per.id), 0) as funding_boost,
        COALESCE(public.get_budget_line_intercompany_impact(l.id, per.id), 0) as intercompany_impact
    FROM public.eth_budget_lines l
    CROSS JOIN public.eth_budget_periods per
    LEFT JOIN public.eth_budget_consumption_links cl ON (cl.line_id = l.id AND cl.period_id = per.id)
    WHERE l.version_id = p_version_id 
      AND per.version_id = p_version_id
    GROUP BY l.id, per.id;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

COMMIT;
