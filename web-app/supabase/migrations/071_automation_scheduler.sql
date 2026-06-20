-- =============================================================================
-- 071_automation_scheduler.sql
-- Lyntra OS — Scheduler Engine
-- Scheduled and recurring jobs per company
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.eth_scheduled_jobs (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id      uuid NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,

    name            text NOT NULL,
    description     text DEFAULT '',

    job_type        text NOT NULL,
    payload         jsonb NOT NULL DEFAULT '{}'::jsonb,

    schedule_type   text NOT NULL CHECK (schedule_type IN ('ONCE', 'RECURRING')),
    cron_expression text, -- "daily", "weekly", "monthly", "hourly", or pure CRON string
    
    run_at          timestamptz, -- Exact time for ONCE
    last_run_at     timestamptz,
    next_run_at     timestamptz,

    is_active       boolean NOT NULL DEFAULT true,

    created_by      uuid REFERENCES public.eth_users(id) ON DELETE SET NULL,
    created_at      timestamptz NOT NULL DEFAULT now(),
    updated_at      timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.eth_scheduled_jobs IS
'Tareas programadas (recurrentes o one-off) del motor de automatización Lyntra OS.';

CREATE INDEX IF NOT EXISTS ix_scheduled_jobs_next_run 
    ON public.eth_scheduled_jobs(company_id, is_active, next_run_at);

-- RLS
ALTER TABLE public.eth_scheduled_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eth_scheduled_jobs FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS p_scheduled_jobs_isolation ON public.eth_scheduled_jobs;
CREATE POLICY p_scheduled_jobs_isolation ON public.eth_scheduled_jobs
    FOR ALL USING (
        public.eth_has_company_access(company_id)
        OR current_setting('role', true) = 'service_role'
    );

-- Grants
GRANT SELECT, INSERT, UPDATE, DELETE ON public.eth_scheduled_jobs TO authenticated;
GRANT ALL ON public.eth_scheduled_jobs TO service_role;
