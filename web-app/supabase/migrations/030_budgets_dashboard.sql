-- =============================================================================
-- LYNTRA OS — BUDGETS EXECUTIVE DASHBOARD ENGINE
-- =============================================================================
-- High-performance aggregation for executive KPIs and monitoring.
-- =============================================================================

BEGIN;

-- 1. EXECUTIVE SUMMARY FUNCTION
-- Consolidates data for a specific scope (GROUP, COMPANY, DEPT, CC, PROJECT)
CREATE OR REPLACE FUNCTION public.fn_budget_executive_summary(
    p_scope_type TEXT, -- 'GROUP', 'COMPANY', 'DEPARTMENT', 'COST_CENTER', 'PROJECT'
    p_scope_id UUID,   -- ID of company, dept, etc. (NULL for GROUP)
    p_version_id UUID
)
RETURNS TABLE (
    total_planned DECIMAL(20, 2),
    total_committed DECIMAL(20, 2),
    total_accrued DECIMAL(20, 2),
    total_paid DECIMAL(20, 2),
    total_available DECIMAL(20, 2),
    intercompany_net DECIMAL(20, 2),
    reserves_usage DECIMAL(20, 2),
    forecast_gap DECIMAL(20, 2),
    capex_total DECIMAL(20, 2),
    opex_total DECIMAL(20, 2),
    critical_alerts_count INTEGER
) AS $$
DECLARE
    v_total_planned DECIMAL(20, 2) := 0;
    v_total_accrued DECIMAL(20, 2) := 0;
    v_total_ic DECIMAL(20, 2) := 0;
    v_total_boost DECIMAL(20, 2) := 0;
BEGIN
    RETURN QUERY
    WITH base_lines AS (
        SELECT l.id, l.line_type, l.company_id, l.department_id, l.cost_center_id, l.project_id
        FROM public.eth_budget_lines l
        WHERE l.version_id = p_version_id
          AND (
            p_scope_type = 'GROUP' OR
            (p_scope_type = 'COMPANY' AND l.company_id = p_scope_id) OR
            (p_scope_type = 'DEPARTMENT' AND l.department_id = p_scope_id) OR
            (p_scope_type = 'COST_CENTER' AND l.cost_center_id = p_scope_id) OR
            (p_scope_type = 'PROJECT' AND l.project_id = p_scope_id)
          )
    ),
    line_consumption AS (
        SELECT 
            bl.id as line_id,
            bl.line_type,
            SUM(c.committed) as committed,
            SUM(c.accrued) as accrued,
            SUM(c.paid) as paid,
            SUM(c.funding_boost) as funding_boost,
            SUM(c.intercompany_impact) as ic_impact
        FROM base_lines bl
        JOIN public.get_budget_line_consumption(p_version_id) c ON c.line_id = bl.id
        GROUP BY bl.id, bl.line_type
    ),
    line_planned AS (
        SELECT 
            bl.id as line_id,
            SUM(a.amount) as planned
        FROM base_lines bl
        JOIN public.eth_budget_allocations a ON a.line_id = bl.id
        JOIN public.eth_budget_scenarios s ON a.scenario_id = s.id
        WHERE s.code = 'BASE' -- Default to base scenario for executive summary
        GROUP BY bl.id
    )
    SELECT 
        COALESCE(SUM(lp.planned), 0) as total_planned,
        COALESCE(SUM(lc.committed), 0) as total_committed,
        COALESCE(SUM(lc.accrued), 0) as total_accrued,
        COALESCE(SUM(lc.paid), 0) as total_paid,
        COALESCE(SUM(lp.planned + lc.funding_boost - (lc.accrued + lc.ic_impact)), 0) as total_available,
        COALESCE(SUM(lc.ic_impact), 0) as intercompany_net,
        COALESCE(SUM(lc.funding_boost), 0) as reserves_usage,
        0.00 as forecast_gap, -- To be linked with forecast tables if needed
        COALESCE(SUM(CASE WHEN lc.line_type = 'CAPEX' THEN lp.planned ELSE 0 END), 0) as capex_total,
        COALESCE(SUM(CASE WHEN lc.line_type = 'OPEX' THEN lp.planned ELSE 0 END), 0) as opex_total,
        0 as critical_alerts_count -- Calculated in client or separate RPC for simplicity
    FROM line_planned lp
    LEFT JOIN line_consumption lc ON lp.line_id = lc.line_id;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- 2. TREND ANALYSIS FUNCTION
-- Returns monthly data points for charts
CREATE OR REPLACE FUNCTION public.fn_budget_trend_analysis(
    p_scope_type TEXT,
    p_scope_id UUID,
    p_version_id UUID
)
RETURNS TABLE (
    period_id UUID,
    period_label TEXT,
    start_date DATE,
    planned DECIMAL(20, 2),
    accrued DECIMAL(20, 2),
    intercompany DECIMAL(20, 2),
    forecast DECIMAL(20, 2)
) AS $$
BEGIN
    RETURN QUERY
    WITH base_lines AS (
        SELECT l.id
        FROM public.eth_budget_lines l
        WHERE l.version_id = p_version_id
          AND (
            p_scope_type = 'GROUP' OR
            (p_scope_type = 'COMPANY' AND l.company_id = p_scope_id) OR
            (p_scope_type = 'DEPARTMENT' AND l.department_id = p_scope_id)
          )
    )
    SELECT 
        per.id as period_id,
        per.label as period_label,
        per.start_date,
        COALESCE(SUM(a.amount), 0) as planned,
        COALESCE(SUM(cl.amount) FILTER (WHERE cl.consumption_type = 'ACCRUED'), 0) as accrued,
        COALESCE(public.get_budget_line_intercompany_impact(bl.id, per.id), 0) as intercompany,
        0.00 as forecast -- Logic for forecast blending if available
    FROM public.eth_budget_periods per
    CROSS JOIN base_lines bl
    LEFT JOIN public.eth_budget_allocations a ON (a.line_id = bl.id AND a.period_id = per.id)
    LEFT JOIN public.eth_budget_consumption_links cl ON (cl.line_id = bl.id AND cl.period_id = per.id)
    WHERE per.version_id = p_version_id
    GROUP BY per.id, per.label, per.start_date
    ORDER BY per.start_date;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- 3. RISK ANALYSIS FUNCTION
-- Identifies top areas with deviations
CREATE OR REPLACE FUNCTION public.fn_budget_risk_analysis(
    p_scope_type TEXT,
    p_scope_id UUID,
    p_version_id UUID,
    p_limit INTEGER DEFAULT 5
)
RETURNS TABLE (
    entity_id UUID,
    entity_name TEXT,
    entity_type TEXT, -- 'DEPARTMENT', 'LINE'
    planned DECIMAL(20, 2),
    real DECIMAL(20, 2),
    variance_pct DECIMAL(10, 2),
    risk_level TEXT
) AS $$
BEGIN
    -- This version focuses on departments for the scope
    RETURN QUERY
    WITH dept_stats AS (
        SELECT 
            d.id as dept_id,
            d.name as dept_name,
            SUM(lp.planned) as p_total,
            SUM(lc.accrued + lc.ic_impact) as r_total
        FROM public.eth_departments d
        JOIN public.eth_budget_lines l ON l.department_id = d.id
        JOIN (
            SELECT bl.id, SUM(a.amount) as planned
            FROM public.eth_budget_lines bl
            JOIN public.eth_budget_allocations a ON a.line_id = bl.id
            JOIN public.eth_budget_scenarios s ON a.scenario_id = s.id
            WHERE s.code = 'BASE' AND bl.version_id = p_version_id
            GROUP BY bl.id
        ) lp ON lp.id = l.id
        JOIN public.get_budget_line_consumption(p_version_id) lc ON lc.line_id = l.id
        WHERE l.version_id = p_version_id
          AND (p_scope_type = 'GROUP' OR (p_scope_type = 'COMPANY' AND d.company_id = p_scope_id))
        GROUP BY d.id, d.name
    )
    SELECT 
        dept_id as entity_id,
        dept_name as entity_name,
        'DEPARTMENT'::TEXT as entity_type,
        p_total as planned,
        r_total as real,
        CASE 
            WHEN p_total > 0 THEN ((r_total - p_total) / p_total) * 100 
            ELSE 0 
        END as variance_pct,
        CASE 
            WHEN r_total > p_total THEN 'CRITICAL'
            WHEN r_total > p_total * 0.9 THEN 'WARNING'
            ELSE 'NORMAL'
        END as risk_level
    FROM dept_stats
    WHERE r_total > 0
    ORDER BY variance_pct DESC
    LIMIT p_limit;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

COMMIT;
