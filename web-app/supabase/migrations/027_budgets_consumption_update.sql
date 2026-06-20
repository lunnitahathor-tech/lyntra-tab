-- =============================================================================
-- LYNTRA OS — BUDGETS CONSUMPTION ENHANCEMENT
-- =============================================================================
-- Update aggregation to include reserve funding.
-- =============================================================================

BEGIN;

-- Update the main consumption RPC to include funding_boost
CREATE OR REPLACE FUNCTION public.get_budget_line_consumption(
    p_version_id UUID
)
RETURNS TABLE (
    line_id UUID,
    period_id UUID,
    committed DECIMAL(18,2),
    accrued DECIMAL(18,2),
    paid DECIMAL(18,2),
    funding_boost DECIMAL(18,2)
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        l.id as line_id,
        per.id as period_id,
        COALESCE(SUM(cl.amount) FILTER (WHERE cl.consumption_type = 'COMMITTED'), 0) as committed,
        COALESCE(SUM(cl.amount) FILTER (WHERE cl.consumption_type = 'ACCRUED'), 0) as accrued,
        COALESCE(SUM(cl.amount) FILTER (WHERE cl.consumption_type = 'PAID'), 0) as paid,
        COALESCE(public.get_budget_line_funding_boost(l.id, per.id), 0) as funding_boost
    FROM public.eth_budget_lines l
    CROSS JOIN public.eth_budget_periods per
    LEFT JOIN public.eth_budget_consumption_links cl ON (cl.line_id = l.id AND cl.period_id = per.id)
    WHERE l.version_id = p_version_id 
      AND per.version_id = p_version_id
    GROUP BY l.id, per.id;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

COMMIT;
