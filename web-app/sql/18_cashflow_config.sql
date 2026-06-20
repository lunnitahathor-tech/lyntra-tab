-- =============================================================================
-- LYNTRA OS — 18.0 "CASH FLOW CONFIG" (SUPABASE / POSTGRES)
-- Infraestructura SQL para configuración del módulo de Cash Flow:
--  - Grupos y Categorías jerárquicas
--  - Reglas de clasificación declarativas
--  - Calendario financiero (eventos recurrentes)
--  - Políticas de liquidez
--  - Escenarios de proyección
--  - Consolidación multiempresa
--  - Auditoría de cambios
--
-- NOTA: Este módulo NO consulta movimientos bancarios reales.
-- Solo define la arquitectura que usará el módulo operativo.
-- =============================================================================

BEGIN;

SELECT pg_advisory_xact_lock(hashtext('lyntra:ddl:18:cashflow-config'));

SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '120s';
SET LOCAL search_path = public;

-- ---------------------------------------------------------------------------
-- 1) GRUPOS DE CASH FLOW
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.cashflow_groups (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id      uuid NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    label           text NOT NULL,
    group_type      text NOT NULL DEFAULT 'OPERATIVO',  -- OPERATIVO | FINANCIERO | INVERSION | EXTRAORDINARIO
    position        int NOT NULL DEFAULT 0,
    is_active       boolean NOT NULL DEFAULT true,
    version_number  int NOT NULL DEFAULT 1,
    created_at      timestamptz NOT NULL DEFAULT now(),
    updated_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS cashflow_groups_company_idx
    ON public.cashflow_groups(company_id, position);

-- ---------------------------------------------------------------------------
-- 2) CATEGORÍAS DE CASH FLOW
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.cashflow_categories (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id      uuid NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    group_id        uuid NOT NULL REFERENCES public.cashflow_groups(id) ON DELETE CASCADE,
    label           text NOT NULL,
    affects         text NOT NULL DEFAULT 'BOTH',  -- REAL | FORECAST | BOTH
    position        int NOT NULL DEFAULT 0,
    is_active       boolean NOT NULL DEFAULT true,
    version_number  int NOT NULL DEFAULT 1,
    created_at      timestamptz NOT NULL DEFAULT now(),
    updated_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS cashflow_categories_group_idx
    ON public.cashflow_categories(group_id, position);

CREATE INDEX IF NOT EXISTS cashflow_categories_company_idx
    ON public.cashflow_categories(company_id);

-- ---------------------------------------------------------------------------
-- 3) REGLAS DE CLASIFICACIÓN
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.cashflow_rules (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id      uuid NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    scope           text NOT NULL DEFAULT 'COMPANY',  -- GLOBAL | HOLDING | COMPANY
    label           text NOT NULL,
    priority        int NOT NULL DEFAULT 10,

    -- Condiciones IF (JSON flexible)
    condition_category      text NULL,         -- Categoría contable
    condition_iban          text NULL,         -- IBAN contraparte
    condition_text_contains text NULL,         -- Texto contiene
    condition_movement_type text NULL,         -- Tipo de movimiento
    condition_is_recurring  boolean NULL,      -- Es recurrente

    -- Acciones THEN
    assign_category_id   uuid NULL REFERENCES public.cashflow_categories(id) ON DELETE SET NULL,
    mark_as              text NULL,           -- INGRESO_OPERATIVO | GASTO_OPERATIVO | FINANCIACION
    exclude_from_ops     boolean NOT NULL DEFAULT false,

    is_active       boolean NOT NULL DEFAULT true,
    version_number  int NOT NULL DEFAULT 1,
    created_at      timestamptz NOT NULL DEFAULT now(),
    updated_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS cashflow_rules_company_idx
    ON public.cashflow_rules(company_id, priority);

CREATE INDEX IF NOT EXISTS cashflow_rules_scope_idx
    ON public.cashflow_rules(scope, priority);

-- ---------------------------------------------------------------------------
-- 4) CALENDARIO FINANCIERO (EVENTOS RECURRENTES)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.cashflow_calendar_events (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id      uuid NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    label           text NOT NULL,
    event_type      text NOT NULL DEFAULT 'EXPENSE',  -- EXPENSE | INCOME
    day_of_month    int NOT NULL CHECK (day_of_month BETWEEN 1 AND 31),
    frequency       text NOT NULL DEFAULT 'MONTHLY',  -- MONTHLY | QUARTERLY | ANNUAL | BIWEEKLY
    amount_fixed    numeric(18,2) NULL,
    amount_variable boolean NOT NULL DEFAULT false,
    calculation_base text NULL,
    category_id     uuid NULL REFERENCES public.cashflow_categories(id) ON DELETE SET NULL,
    is_active       boolean NOT NULL DEFAULT true,
    created_at      timestamptz NOT NULL DEFAULT now(),
    updated_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS cashflow_calendar_company_idx
    ON public.cashflow_calendar_events(company_id, day_of_month);

-- ---------------------------------------------------------------------------
-- 5) POLÍTICAS DE LIQUIDEZ
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.cashflow_liquidity_policies (
    id                      uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id              uuid NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    scope                   text NOT NULL DEFAULT 'COMPANY',  -- HOLDING | COMPANY
    min_cash_threshold      numeric(18,2) NOT NULL DEFAULT 0 CHECK (min_cash_threshold >= 0),
    strategic_cushion_pct   numeric(5,2) NULL CHECK (strategic_cushion_pct IS NULL OR (strategic_cushion_pct >= 0 AND strategic_cushion_pct <= 100)),
    strategic_cushion_fixed numeric(18,2) NULL CHECK (strategic_cushion_fixed IS NULL OR strategic_cushion_fixed >= 0),
    alert_enabled           boolean NOT NULL DEFAULT true,
    alert_days_ahead        int NOT NULL DEFAULT 30,
    alert_threshold_pct     numeric(5,2) NOT NULL DEFAULT 120 CHECK (alert_threshold_pct >= 0),
    is_active               boolean NOT NULL DEFAULT true,
    version_number          int NOT NULL DEFAULT 1,
    created_at              timestamptz NOT NULL DEFAULT now(),
    updated_at              timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS cashflow_liquidity_scope_idx
    ON public.cashflow_liquidity_policies(scope, company_id);

-- ---------------------------------------------------------------------------
-- 6) ESCENARIOS DE PROYECCIÓN
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.cashflow_scenarios (
    id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id          uuid NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    label               text NOT NULL,
    is_default          boolean NOT NULL DEFAULT false,
    is_deletable        boolean NOT NULL DEFAULT true,

    -- Modificadores paramétricos
    income_pct          numeric(8,2) NOT NULL DEFAULT 0,        -- % ajuste ingresos
    expenses_pct        numeric(8,2) NOT NULL DEFAULT 0,        -- % ajuste gastos variables
    collection_delay    int NOT NULL DEFAULT 0,                  -- días retraso cobros
    financial_cost_pct  numeric(8,2) NOT NULL DEFAULT 0,        -- % aumento costes financieros

    is_active           boolean NOT NULL DEFAULT true,
    version_number      int NOT NULL DEFAULT 1,
    created_at          timestamptz NOT NULL DEFAULT now(),
    updated_at          timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS cashflow_scenarios_company_idx
    ON public.cashflow_scenarios(company_id);

-- Prevent deletion of default scenario
CREATE OR REPLACE FUNCTION public.cashflow_protect_default_scenario()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
    IF OLD.is_default = true THEN
        RAISE EXCEPTION 'Cannot delete the default scenario';
    END IF;
    RETURN OLD;
END;
$$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_cashflow_protect_default_scenario') THEN
        CREATE TRIGGER trg_cashflow_protect_default_scenario
        BEFORE DELETE ON public.cashflow_scenarios
        FOR EACH ROW
        EXECUTE FUNCTION public.cashflow_protect_default_scenario();
    END IF;
END $$;

-- ---------------------------------------------------------------------------
-- 7) CONSOLIDACIÓN MULTIEMPRESA
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.cashflow_consolidation_settings (
    id                          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id                  uuid NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    base_currency               text NOT NULL DEFAULT 'EUR',
    fx_auto_update              boolean NOT NULL DEFAULT true,
    eliminate_internal_transfers boolean NOT NULL DEFAULT true,
    consolidate_intercompany_loans boolean NOT NULL DEFAULT false,
    is_active                   boolean NOT NULL DEFAULT true,
    version_number              int NOT NULL DEFAULT 1,
    created_at                  timestamptz NOT NULL DEFAULT now(),
    updated_at                  timestamptz NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- 8) AUDITORÍA DE CONFIGURACIÓN
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.cashflow_config_audit (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id      uuid NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    user_id         uuid NULL,
    user_name       text NULL,
    action          text NOT NULL,          -- CREATE | UPDATE | DELETE | TOGGLE
    section         text NOT NULL,          -- STRUCTURE | CATEGORIES | RULES | CALENDAR | POLICIES | SCENARIOS | CONSOLIDATION
    before_value    text NULL,
    after_value     text NULL,
    entity_id       uuid NULL,
    created_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS cashflow_audit_company_idx
    ON public.cashflow_config_audit(company_id, created_at DESC);

CREATE INDEX IF NOT EXISTS cashflow_audit_section_idx
    ON public.cashflow_config_audit(section, created_at DESC);

-- ---------------------------------------------------------------------------
-- 9) RLS POLICIES
-- ---------------------------------------------------------------------------

-- Groups
ALTER TABLE public.cashflow_groups ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS cashflow_groups_select ON public.cashflow_groups;
CREATE POLICY cashflow_groups_select ON public.cashflow_groups FOR SELECT
    USING (public.eth_is_member_of_company(company_id));
DROP POLICY IF EXISTS cashflow_groups_write ON public.cashflow_groups;
CREATE POLICY cashflow_groups_write ON public.cashflow_groups FOR ALL
    USING (public.eth_is_member_of_company(company_id))
    WITH CHECK (public.eth_is_member_of_company(company_id));

-- Categories
ALTER TABLE public.cashflow_categories ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS cashflow_categories_select ON public.cashflow_categories;
CREATE POLICY cashflow_categories_select ON public.cashflow_categories FOR SELECT
    USING (public.eth_is_member_of_company(company_id));
DROP POLICY IF EXISTS cashflow_categories_write ON public.cashflow_categories;
CREATE POLICY cashflow_categories_write ON public.cashflow_categories FOR ALL
    USING (public.eth_is_member_of_company(company_id))
    WITH CHECK (public.eth_is_member_of_company(company_id));

-- Rules (company_id may be null for GLOBAL scope)
ALTER TABLE public.cashflow_rules ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS cashflow_rules_select ON public.cashflow_rules;
CREATE POLICY cashflow_rules_select ON public.cashflow_rules FOR SELECT
    USING (company_id IS NULL OR public.eth_is_member_of_company(company_id));
DROP POLICY IF EXISTS cashflow_rules_write ON public.cashflow_rules;
CREATE POLICY cashflow_rules_write ON public.cashflow_rules FOR ALL
    USING (company_id IS NULL OR public.eth_is_member_of_company(company_id))
    WITH CHECK (company_id IS NULL OR public.eth_is_member_of_company(company_id));

-- Calendar Events
ALTER TABLE public.cashflow_calendar_events ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS cashflow_calendar_select ON public.cashflow_calendar_events;
CREATE POLICY cashflow_calendar_select ON public.cashflow_calendar_events FOR SELECT
    USING (public.eth_is_member_of_company(company_id));
DROP POLICY IF EXISTS cashflow_calendar_write ON public.cashflow_calendar_events;
CREATE POLICY cashflow_calendar_write ON public.cashflow_calendar_events FOR ALL
    USING (public.eth_is_member_of_company(company_id))
    WITH CHECK (public.eth_is_member_of_company(company_id));

-- Liquidity Policies
ALTER TABLE public.cashflow_liquidity_policies ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS cashflow_liquidity_select ON public.cashflow_liquidity_policies;
CREATE POLICY cashflow_liquidity_select ON public.cashflow_liquidity_policies FOR SELECT
    USING (company_id IS NULL OR public.eth_is_member_of_company(company_id));
DROP POLICY IF EXISTS cashflow_liquidity_write ON public.cashflow_liquidity_policies;
CREATE POLICY cashflow_liquidity_write ON public.cashflow_liquidity_policies FOR ALL
    USING (company_id IS NULL OR public.eth_is_member_of_company(company_id))
    WITH CHECK (company_id IS NULL OR public.eth_is_member_of_company(company_id));

-- Scenarios
ALTER TABLE public.cashflow_scenarios ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS cashflow_scenarios_select ON public.cashflow_scenarios;
CREATE POLICY cashflow_scenarios_select ON public.cashflow_scenarios FOR SELECT
    USING (company_id IS NULL OR public.eth_is_member_of_company(company_id));
DROP POLICY IF EXISTS cashflow_scenarios_write ON public.cashflow_scenarios;
CREATE POLICY cashflow_scenarios_write ON public.cashflow_scenarios FOR ALL
    USING (company_id IS NULL OR public.eth_is_member_of_company(company_id))
    WITH CHECK (company_id IS NULL OR public.eth_is_member_of_company(company_id));

-- Consolidation Settings
ALTER TABLE public.cashflow_consolidation_settings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS cashflow_consolidation_select ON public.cashflow_consolidation_settings;
CREATE POLICY cashflow_consolidation_select ON public.cashflow_consolidation_settings FOR SELECT
    USING (company_id IS NULL OR public.eth_is_member_of_company(company_id));
DROP POLICY IF EXISTS cashflow_consolidation_write ON public.cashflow_consolidation_settings;
CREATE POLICY cashflow_consolidation_write ON public.cashflow_consolidation_settings FOR ALL
    USING (company_id IS NULL OR public.eth_is_member_of_company(company_id))
    WITH CHECK (company_id IS NULL OR public.eth_is_member_of_company(company_id));

-- Audit (read-only for members)
ALTER TABLE public.cashflow_config_audit ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS cashflow_audit_select ON public.cashflow_config_audit;
CREATE POLICY cashflow_audit_select ON public.cashflow_config_audit FOR SELECT
    USING (company_id IS NULL OR public.eth_is_member_of_company(company_id));
DROP POLICY IF EXISTS cashflow_audit_insert ON public.cashflow_config_audit;
CREATE POLICY cashflow_audit_insert ON public.cashflow_config_audit FOR INSERT
    WITH CHECK (company_id IS NULL OR public.eth_is_member_of_company(company_id));

-- ---------------------------------------------------------------------------
-- 10) PREVENT CATEGORY DELETION IF REFERENCED BY RULES
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.cashflow_protect_used_category()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
    v_rule_count int;
BEGIN
    SELECT COUNT(*) INTO v_rule_count
    FROM public.cashflow_rules
    WHERE assign_category_id = OLD.id AND is_active = true;

    IF v_rule_count > 0 THEN
        RAISE EXCEPTION 'Cannot delete category "%": referenced by % active rule(s)', OLD.label, v_rule_count;
    END IF;

    RETURN OLD;
END;
$$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_cashflow_protect_used_category') THEN
        CREATE TRIGGER trg_cashflow_protect_used_category
        BEFORE DELETE ON public.cashflow_categories
        FOR EACH ROW
        EXECUTE FUNCTION public.cashflow_protect_used_category();
    END IF;
END $$;

-- ---------------------------------------------------------------------------
-- 11) UPDATED_AT TRIGGERS
-- ---------------------------------------------------------------------------
DO $$
DECLARE
    t text;
BEGIN
    FOREACH t IN ARRAY ARRAY[
        'cashflow_groups',
        'cashflow_categories',
        'cashflow_rules',
        'cashflow_calendar_events',
        'cashflow_liquidity_policies',
        'cashflow_scenarios',
        'cashflow_consolidation_settings'
    ] LOOP
        IF NOT EXISTS (
            SELECT 1 FROM pg_trigger
            WHERE tgname = 'trg_' || t || '_updated_at'
        ) THEN
            EXECUTE format(
                'CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.eth_set_updated_at()',
                t, t
            );
        END IF;
    END LOOP;
END $$;

COMMIT;
