-- ======================================================
-- BRAIN IA · AUTOMATION & WORKFLOWS SCHEMA
-- ======================================================

-- 1. Automation Rules Table (Hardened)
CREATE TABLE IF NOT EXISTS public.brain_automation_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL,
    name TEXT NOT NULL CHECK (char_length(name) > 0),
    description TEXT,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'paused', 'disabled', 'archived')),
    trigger_type TEXT NOT NULL CHECK (trigger_type IN ('event_trigger', 'schedule_trigger', 'manual_trigger', 'external_webhook')),
    event_name TEXT, -- Optional: bank_sync_failed, reconciliation_unmatched, etc.
    condition_payload JSONB DEFAULT '{"conditions": [], "logic": "AND"}'::jsonb,
    action_payload JSONB DEFAULT '[]'::jsonb, -- Array of actions
    cooldown_seconds INTEGER DEFAULT 60 CHECK (cooldown_seconds >= 0),
    max_executions_per_window INTEGER DEFAULT 10 CHECK (max_executions_per_window >= 0),
    created_by UUID,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Automation Schedules Table (NEW)
CREATE TABLE IF NOT EXISTS public.brain_automation_schedules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL,
    rule_id UUID NOT NULL REFERENCES public.brain_automation_rules(id) ON DELETE CASCADE,
    frequency_type TEXT NOT NULL CHECK (frequency_type IN ('once', 'daily', 'weekly', 'monthly', 'cron')),
    cron_expression TEXT,
    next_run_at TIMESTAMPTZ NOT NULL,
    last_run_at TIMESTAMPTZ,
    is_active BOOLEAN DEFAULT true,
    timezone TEXT DEFAULT 'UTC',
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Automation Webhooks Table (NEW - Consolidate Inbound/Outbound)
CREATE TABLE IF NOT EXISTS public.brain_automation_webhooks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL,
    name TEXT NOT NULL,
    direction TEXT NOT NULL CHECK (direction IN ('inbound', 'outbound')),
    url TEXT NOT NULL,
    secret TEXT,
    event_type TEXT, -- For mapping inbound events
    is_active BOOLEAN DEFAULT true,
    auth_config JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 4. Automation Executions Table (History - Hardened)
CREATE TABLE IF NOT EXISTS public.brain_automation_executions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL,
    rule_id UUID NOT NULL REFERENCES public.brain_automation_rules(id) ON DELETE CASCADE,
    trigger_event TEXT NOT NULL,
    trigger_entity_type TEXT,
    trigger_entity_id TEXT,
    thread_id UUID,
    status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'running', 'completed', 'failed', 'skipped', 'cancelled')),
    started_at TIMESTAMPTZ DEFAULT now(),
    completed_at TIMESTAMPTZ,
    failed_at TIMESTAMPTZ,
    result_payload JSONB DEFAULT '{}'::jsonb,
    error_message TEXT,
    attempt_count INTEGER DEFAULT 1,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 5. Execution Logs Table (NEW - Verbose Logs for Observability)
CREATE TABLE IF NOT EXISTS public.brain_automation_execution_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    execution_id UUID NOT NULL REFERENCES public.brain_automation_executions(id) ON DELETE CASCADE,
    level TEXT NOT NULL DEFAULT 'info' CHECK (level IN ('debug', 'info', 'warn', 'error')),
    message TEXT NOT NULL,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 6. Indices (Expanded)
CREATE INDEX IF NOT EXISTS idx_brain_automation_rules_company ON public.brain_automation_rules (company_id);
CREATE INDEX IF NOT EXISTS idx_brain_automation_rules_trigger ON public.brain_automation_rules (trigger_type, event_name) WHERE status = 'active';

CREATE INDEX IF NOT EXISTS idx_brain_automation_schedules_next_run ON public.brain_automation_schedules (next_run_at) WHERE is_active = true;

CREATE INDEX IF NOT EXISTS idx_brain_automation_executions_rule ON public.brain_automation_executions (rule_id);
CREATE INDEX IF NOT EXISTS idx_brain_automation_executions_company_created ON public.brain_automation_executions (company_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_brain_automation_execution_logs_exec ON public.brain_automation_execution_logs (execution_id);

-- 7. Row Level Security (RLS)
ALTER TABLE public.brain_automation_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_automation_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_automation_webhooks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_automation_executions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_automation_execution_logs ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can manage their company's automation rules" ON public.brain_automation_rules FOR ALL USING (company_id = (auth.jwt() ->> 'company_id')::uuid);
CREATE POLICY "Users can manage their company's schedules" ON public.brain_automation_schedules FOR ALL USING (company_id = (auth.jwt() ->> 'company_id')::uuid);
CREATE POLICY "Users can manage their company's webhooks" ON public.brain_automation_webhooks FOR ALL USING (company_id = (auth.jwt() ->> 'company_id')::uuid);
CREATE POLICY "Users can view their executions" ON public.brain_automation_executions FOR SELECT USING (company_id = (auth.jwt() ->> 'company_id')::uuid);
CREATE POLICY "Users can view their execution logs" ON public.brain_automation_execution_logs FOR SELECT USING (execution_id IN (SELECT id FROM public.brain_automation_executions WHERE company_id = (auth.jwt() ->> 'company_id')::uuid));

-- 8. Triggers for updated_at
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tr_brain_automation_rules_updated_at BEFORE UPDATE ON public.brain_automation_rules FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER tr_brain_automation_schedules_updated_at BEFORE UPDATE ON public.brain_automation_schedules FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER tr_brain_automation_webhooks_updated_at BEFORE UPDATE ON public.brain_automation_webhooks FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

