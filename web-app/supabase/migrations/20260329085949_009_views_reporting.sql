-- =============================================================================
-- 009_views_reporting.sql
-- Lyntra OS — Views / Reporting / Business Intelligence Layer
-- =============================================================================
-- Propósito:
--   - Capa analítica y de reporting sobre dominios ya existentes
--   - KPIs de liquidez, concentración bancaria, runway y eficiencia operativa
--   - Materialized view para dashboards mensuales
--
-- Requiere:
--   - public.eth_has_company_access(uuid)
--   - public.bank_accounts
--   - public.bank_transactions
--   - public.eth_kanban_tasks
--
-- Notas:
--   - No define tablas core de negocio
--   - No instala extensiones (eso vive en 000)
--   - No mezcla infraestructura transaccional (eso vive en 007 / 004)
-- =============================================================================

BEGIN;

-- Evita ejecuciones concurrentes del mismo script
SELECT pg_advisory_xact_lock(hashtext('lyntra:migration:009_views_reporting'));

-- Timeouts razonables
SET LOCAL lock_timeout = '60s';
SET LOCAL statement_timeout = '300s';
SET LOCAL TIME ZONE 'UTC';

-- =============================================================================
-- 1) NORMALIZACIÓN ANALÍTICA DE TRANSACCIONES BANCARIAS
-- =============================================================================

CREATE OR REPLACE VIEW public.eth_v_bank_tx_normalized AS
WITH src AS (
  SELECT bt.*, to_jsonb(bt) AS j
  FROM public.bank_transactions bt
)
SELECT
  (j->>'company_id')::uuid AS company_id,

  COALESCE(
    NULLIF(j->>'booked_at','')::timestamptz,
    NULLIF(j->>'posted_at','')::timestamptz,
    NULLIF(j->>'value_date','')::timestamptz,
    NULLIF(j->>'created_at','')::timestamptz
  ) AS tx_date,

  COALESCE(
    NULLIF(j->>'smart_tag',''),
    NULLIF(j->>'category_tag','')
  ) AS smart_tag,

  NULLIF(j->>'account_id','')::uuid AS account_id,

  COALESCE(
    NULLIF(j->>'description',''),
    NULLIF(j->>'memo',''),
    NULLIF(j->>'concept','')
  ) AS description,

  COALESCE(
    NULLIF(j->>'signed_amount','')::numeric,
    NULLIF(j->>'amount_signed','')::numeric,

    CASE
      WHEN j ? 'amount' THEN
        CASE
          WHEN lower(coalesce(j->>'direction','')) LIKE 'out%' THEN -abs((j->>'amount')::numeric)
          WHEN lower(coalesce(j->>'direction','')) LIKE 'debit%' THEN -abs((j->>'amount')::numeric)
          WHEN lower(coalesce(j->>'direction','')) LIKE 'expense%' THEN -abs((j->>'amount')::numeric)
          WHEN coalesce((j->>'is_debit')::boolean, false) IS TRUE THEN -abs((j->>'amount')::numeric)
          ELSE abs((j->>'amount')::numeric)
        END

      WHEN j ? 'amount_cents' THEN
        CASE
          WHEN lower(coalesce(j->>'direction','')) LIKE 'out%' THEN -(abs((j->>'amount_cents')::numeric) / 100)
          WHEN lower(coalesce(j->>'direction','')) LIKE 'debit%' THEN -(abs((j->>'amount_cents')::numeric) / 100)
          WHEN coalesce((j->>'is_debit')::boolean, false) IS TRUE THEN -(abs((j->>'amount_cents')::numeric) / 100)
          ELSE (abs((j->>'amount_cents')::numeric) / 100)
        END
    END
  ) AS amount_signed
FROM src;

GRANT SELECT ON public.eth_v_bank_tx_normalized TO authenticated;

-- =============================================================================
-- 2) TOTAL DE CAJA Y CONCENTRACIÓN BANCARIA
-- =============================================================================

CREATE OR REPLACE VIEW public.eth_v_cash_total AS
WITH src AS (
  SELECT ba.*, to_jsonb(ba) AS j
  FROM public.bank_accounts ba
)
SELECT
  (j->>'company_id')::uuid AS company_id,
  SUM(
    COALESCE(
      NULLIF(j->>'current_balance','')::numeric,
      NULLIF(j->>'balance_current','')::numeric,
      NULLIF(j->>'balance','')::numeric,
      0
    )
  ) AS total_cash
FROM src
GROUP BY 1;

GRANT SELECT ON public.eth_v_cash_total TO authenticated;

CREATE OR REPLACE VIEW public.eth_v_bank_concentration AS
WITH src AS (
  SELECT ba.*, to_jsonb(ba) AS j
  FROM public.bank_accounts ba
),
per_bank AS (
  SELECT
    (j->>'company_id')::uuid AS company_id,
    COALESCE(
      NULLIF(j->>'bank_name',''),
      NULLIF(j->>'provider_name',''),
      NULLIF(j->>'entity_name',''),
      'UNKNOWN'
    ) AS bank_name,
    SUM(
      COALESCE(
        NULLIF(j->>'current_balance','')::numeric,
        NULLIF(j->>'balance','')::numeric,
        0
      )
    ) AS bank_cash
  FROM src
  GROUP BY 1,2
),
totals AS (
  SELECT company_id, SUM(bank_cash) AS total_cash
  FROM per_bank
  GROUP BY 1
)
SELECT
  pb.company_id,
  pb.bank_name,
  pb.bank_cash,
  t.total_cash,
  pb.bank_cash / NULLIF(t.total_cash, 0) AS concentration_ratio,
  ((pb.bank_cash / NULLIF(t.total_cash, 0)) >= 0.90) AS is_alert
FROM per_bank pb
JOIN totals t USING (company_id);

GRANT SELECT ON public.eth_v_bank_concentration TO authenticated;

-- =============================================================================
-- 3) CASH RUNWAY
-- =============================================================================

CREATE OR REPLACE VIEW public.eth_v_cash_runway AS
WITH daily AS (
  SELECT
    company_id,
    date_trunc('day', tx_date)::date AS d,
    SUM(amount_signed) AS net_amount
  FROM public.eth_v_bank_tx_normalized
  WHERE tx_date >= timezone('utc', now()) - interval '90 days'
  GROUP BY 1,2
),
burn AS (
  SELECT
    company_id,
    GREATEST(0, -AVG(net_amount)) AS burn_per_day
  FROM daily
  GROUP BY 1
)
SELECT
  c.company_id,
  c.total_cash,
  b.burn_per_day,
  c.total_cash / NULLIF(b.burn_per_day, 0) AS runway_days,
  CASE
    WHEN NULLIF(b.burn_per_day, 0) IS NULL THEN NULL
    ELSE current_date + CEIL(c.total_cash / NULLIF(b.burn_per_day, 0))::int
  END AS runway_date,
  ((c.total_cash / NULLIF(b.burn_per_day, 0)) <= 30) AS is_alert_30d
FROM public.eth_v_cash_total c
LEFT JOIN burn b USING (company_id);

GRANT SELECT ON public.eth_v_cash_runway TO authenticated;

-- =============================================================================
-- 4) KANBAN BUSINESS INTELLIGENCE
-- =============================================================================
-- Normalizado para el canon actual: public.eth_kanban_tasks
-- Se usa extracción tolerante desde JSON para no romper si alguna columna varía.

CREATE OR REPLACE VIEW public.eth_v_kanban_bi AS
WITH src AS (
  SELECT kt.*, to_jsonb(kt) AS j
  FROM public.eth_kanban_tasks kt
),
picked AS (
  SELECT
    (j->>'company_id')::uuid AS company_id,
    COALESCE(
      NULLIF(j->>'department',''),
      NULLIF(j->>'department_name',''),
      NULLIF(j->>'board',''),
      NULLIF(j->>'board_name',''),
      'GENERAL'
    ) AS department,
    COALESCE(
      NULLIF(j->>'created_at','')::timestamptz,
      NULLIF(j->>'inserted_at','')::timestamptz
    ) AS created_at,
    COALESCE(
      NULLIF(j->>'completed_at','')::timestamptz,
      NULLIF(j->>'done_at','')::timestamptz,
      NULLIF(j->>'closed_at','')::timestamptz
    ) AS completed_at,
    COALESCE(
      NULLIF(j->>'due_at','')::timestamptz,
      NULLIF(j->>'due_date','')::timestamptz,
      NULLIF(j->>'deadline_at','')::timestamptz
    ) AS due_at,
    lower(
      COALESCE(
        j->>'status',
        j->>'task_status',
        j->>'state',
        ''
      )
    ) AS status
  FROM src
)
SELECT
  company_id,
  department,

  (
    AVG(EXTRACT(EPOCH FROM (completed_at - created_at)) / 3600.0)
    FILTER (WHERE completed_at IS NOT NULL AND created_at IS NOT NULL)
  )::numeric AS avg_hours_to_complete,

  COUNT(*) FILTER (
    WHERE completed_at >= timezone('utc', now()) - interval '30 days'
  ) AS completed_tasks_30d,

  COUNT(*) FILTER (
    WHERE completed_at IS NULL
      AND status NOT LIKE 'done%'
      AND status NOT LIKE 'completed%'
      AND status NOT LIKE 'closed%'
  ) AS open_tasks,

  COUNT(*) FILTER (
    WHERE completed_at IS NULL
      AND due_at IS NOT NULL
      AND due_at < timezone('utc', now())
  ) AS overdue_tasks
FROM picked
GROUP BY company_id, department;

GRANT SELECT ON public.eth_v_kanban_bi TO authenticated;

-- =============================================================================
-- 5) SMART TAG SPENDING
-- =============================================================================

CREATE OR REPLACE VIEW public.eth_v_smart_tag_spend AS
SELECT
  company_id,
  COALESCE(smart_tag, 'Uncategorized') AS smart_tag,
  SUM(CASE WHEN amount_signed < 0 THEN -amount_signed ELSE 0 END)
    FILTER (WHERE tx_date >= timezone('utc', now()) - interval '30 days') AS spend_30d,
  SUM(CASE WHEN amount_signed < 0 THEN -amount_signed ELSE 0 END)
    FILTER (WHERE tx_date >= timezone('utc', now()) - interval '90 days') AS spend_90d
FROM public.eth_v_bank_tx_normalized
GROUP BY company_id, smart_tag;

GRANT SELECT ON public.eth_v_smart_tag_spend TO authenticated;

-- =============================================================================
-- 6) EVOLUCIÓN DE LIQUIDEZ DIARIA
-- =============================================================================

CREATE OR REPLACE VIEW public.eth_v_bi_liquidity_trend AS
WITH RECURSIVE daily_series AS (
  SELECT DISTINCT
    company_id,
    (timezone('utc', now())::date - interval '90 days')::date AS day
  FROM public.eth_v_bank_tx_normalized

  UNION ALL

  SELECT
    company_id,
    (day + interval '1 day')::date
  FROM daily_series
  WHERE day < timezone('utc', now())::date
),
daily_tx AS (
  SELECT
    company_id,
    date_trunc('day', tx_date)::date AS d,
    SUM(amount_signed) AS net_daily
  FROM public.eth_v_bank_tx_normalized
  GROUP BY 1,2
),
starting_balances AS (
  SELECT
    c.company_id,
    (c.total_cash - COALESCE(SUM(t.amount_signed), 0)) AS start_bal
  FROM public.eth_v_cash_total c
  LEFT JOIN public.eth_v_bank_tx_normalized t
    ON c.company_id = t.company_id
   AND t.tx_date >= timezone('utc', now()) - interval '90 days'
  GROUP BY 1, c.total_cash
)
SELECT
  ds.company_id,
  ds.day,
  (
    sb.start_bal
    + COALESCE(
        SUM(dt.net_daily) OVER (
          PARTITION BY ds.company_id
          ORDER BY ds.day
          ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
        ),
        0
      )
  ) AS liquidity_snapshot
FROM daily_series ds
JOIN starting_balances sb
  ON ds.company_id = sb.company_id
LEFT JOIN daily_tx dt
  ON ds.company_id = dt.company_id
 AND ds.day = dt.d;

GRANT SELECT ON public.eth_v_bi_liquidity_trend TO authenticated;

-- =============================================================================
-- 7) MATERIALIZED VIEW MENSUAL PARA DASHBOARDS
-- =============================================================================

DROP MATERIALIZED VIEW IF EXISTS public.eth_bi_monthly_cashflow_mv CASCADE;

CREATE MATERIALIZED VIEW public.eth_bi_monthly_cashflow_mv AS
SELECT
  company_id,
  date_trunc('month', tx_date)::date AS month_start,
  COALESCE(smart_tag, 'Uncategorized') AS smart_tag,
  SUM(CASE WHEN amount_signed >= 0 THEN amount_signed ELSE 0 END) AS inflow,
  SUM(CASE WHEN amount_signed < 0 THEN -amount_signed ELSE 0 END) AS outflow,
  SUM(amount_signed) AS net_amount
FROM public.eth_v_bank_tx_normalized
WHERE tx_date >= date_trunc('month', timezone('utc', now()) - interval '11 months')
GROUP BY 1,2,3;

CREATE INDEX IF NOT EXISTS idx_bi_mv_company_month
  ON public.eth_bi_monthly_cashflow_mv(company_id, month_start);

CREATE INDEX IF NOT EXISTS idx_bi_mv_company_month_tag
  ON public.eth_bi_monthly_cashflow_mv(company_id, month_start, smart_tag);

-- No se puede activar RLS sobre materialized views.
-- Exponemos una view de seguridad encima.
CREATE OR REPLACE VIEW public.eth_bi_monthly_cashflow AS
SELECT *
FROM public.eth_bi_monthly_cashflow_mv
WHERE public.eth_has_company_access(company_id);

GRANT SELECT ON public.eth_bi_monthly_cashflow TO authenticated;

-- =============================================================================
-- 8) REFRESH DE MATERIALIZED VIEW
-- =============================================================================

CREATE OR REPLACE FUNCTION public.eth_bi_refresh_monthly_cashflow()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  REFRESH MATERIALIZED VIEW public.eth_bi_monthly_cashflow_mv;
END;
$$;

REVOKE ALL ON FUNCTION public.eth_bi_refresh_monthly_cashflow() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.eth_bi_refresh_monthly_cashflow() TO authenticated;

-- =============================================================================
-- 9) DASHBOARD HEADER KPI CONSOLIDADO
-- =============================================================================

CREATE OR REPLACE FUNCTION public.eth_fn_get_dashboard_header(p_company_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_total_cash numeric;
  v_runway numeric;
  v_inflow_month numeric;
  v_outflow_month numeric;
BEGIN
  IF p_company_id IS NULL THEN
    RAISE EXCEPTION 'p_company_id cannot be null';
  END IF;

  IF NOT public.eth_has_company_access(p_company_id) THEN
    RAISE EXCEPTION 'access denied to company %', p_company_id;
  END IF;

  SELECT total_cash
    INTO v_total_cash
  FROM public.eth_v_cash_total
  WHERE company_id = p_company_id;

  SELECT runway_days
    INTO v_runway
  FROM public.eth_v_cash_runway
  WHERE company_id = p_company_id;

  SELECT
    SUM(inflow),
    SUM(outflow)
    INTO v_inflow_month, v_outflow_month
  FROM public.eth_bi_monthly_cashflow_mv
  WHERE company_id = p_company_id
    AND month_start = date_trunc('month', timezone('utc', now()))::date;

  RETURN jsonb_build_object(
    'total_liquidity', COALESCE(v_total_cash, 0),
    'runway_days', COALESCE(v_runway, 0),
    'month_inflow', COALESCE(v_inflow_month, 0),
    'month_outflow', COALESCE(v_outflow_month, 0),
    'health_score',
      CASE
        WHEN COALESCE(v_runway, 0) > 180 THEN 'OPTIMAL'
        WHEN COALESCE(v_runway, 0) > 90 THEN 'STABLE'
        ELSE 'CRITICAL'
      END
  );
END;
$$;

REVOKE ALL ON FUNCTION public.eth_fn_get_dashboard_header(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.eth_fn_get_dashboard_header(uuid) TO authenticated;

-- =============================================================================
-- 10) COMENTARIOS
-- =============================================================================

COMMENT ON VIEW public.eth_v_bank_tx_normalized IS
'Vista analítica normalizada de transacciones bancarias con amount_signed y fecha unificada.';

COMMENT ON VIEW public.eth_v_cash_total IS
'Total de liquidez por empresa calculado desde bank_accounts.';

COMMENT ON VIEW public.eth_v_bank_concentration IS
'Concentración bancaria por entidad financiera y empresa.';

COMMENT ON VIEW public.eth_v_cash_runway IS
'Runway estimado en días según burn medio diario de los últimos 90 días.';

COMMENT ON VIEW public.eth_v_kanban_bi IS
'Métricas operativas de Kanban por empresa y departamento.';

COMMENT ON VIEW public.eth_v_smart_tag_spend IS
'Gasto agregado por smart_tag en ventanas de 30 y 90 días.';

COMMENT ON VIEW public.eth_v_bi_liquidity_trend IS
'Evolución diaria estimada de la liquidez para los últimos 90 días.';

COMMENT ON MATERIALIZED VIEW public.eth_bi_monthly_cashflow_mv IS
'Materialized view mensual de cashflow para dashboards.';

COMMENT ON VIEW public.eth_bi_monthly_cashflow IS
'Vista segura sobre la materialized view mensual de cashflow filtrada por acceso tenant.';

COMMENT ON FUNCTION public.eth_bi_refresh_monthly_cashflow() IS
'Refresca la materialized view mensual de cashflow.';

COMMENT ON FUNCTION public.eth_fn_get_dashboard_header(uuid) IS
'Devuelve KPIs consolidados de cabecera de dashboard para una empresa.';

NOTIFY pgrst, 'reload schema';

COMMIT;