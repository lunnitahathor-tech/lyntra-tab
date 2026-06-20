-- =============================================================================
-- 070_business_rules.sql
-- Lyntra OS — Business Rules Engine
-- Configurable automation rules per company
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.eth_business_rules (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id      uuid NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,

    name            text NOT NULL,
    description     text DEFAULT '',

    trigger_event   text NOT NULL,
    condition       jsonb NOT NULL DEFAULT '{}'::jsonb,

    action          text NOT NULL CHECK (action IN (
        'CREATE_TASK', 'CREATE_ALERT', 'CREATE_NOTIFICATION',
        'CREATE_APPROVAL', 'LOG_AUDIT', 'ENQUEUE_JOB'
    )),
    action_config   jsonb NOT NULL DEFAULT '{}'::jsonb,

    severity        text NOT NULL DEFAULT 'MEDIUM' CHECK (severity IN ('LOW','MEDIUM','HIGH','CRITICAL')),
    is_active       boolean NOT NULL DEFAULT true,

    created_by      uuid REFERENCES public.eth_users(id) ON DELETE SET NULL,
    created_at      timestamptz NOT NULL DEFAULT now(),
    updated_at      timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.eth_business_rules IS
'Reglas de negocio configurables para automatizaciones Lyntra OS.';

CREATE INDEX IF NOT EXISTS ix_rules_company_trigger
    ON public.eth_business_rules(company_id, trigger_event, is_active);

-- RLS
ALTER TABLE public.eth_business_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eth_business_rules FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS p_rules_isolation ON public.eth_business_rules;
CREATE POLICY p_rules_isolation ON public.eth_business_rules
    FOR ALL USING (
        public.eth_has_company_access(company_id)
        OR current_setting('role', true) = 'service_role'
    );

-- Grants
GRANT SELECT, INSERT, UPDATE, DELETE ON public.eth_business_rules TO authenticated;
GRANT ALL ON public.eth_business_rules TO service_role;
