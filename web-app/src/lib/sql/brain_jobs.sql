-- Brain IA: Advanced Automation & Jobs System (V2.9)
-- Persistencia para ejecución asíncrona, colas y runners.

-- 1. Tabla de Jobs
CREATE TABLE IF NOT EXISTS brain_jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    queue_name TEXT NOT NULL DEFAULT 'default',
    job_type TEXT NOT NULL,
    priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('high', 'normal', 'low')),
    status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'leased', 'running', 'completed', 'failed', 'retry_scheduled', 'dead_letter', 'cancelled', 'skipped')),
    
    payload JSONB NOT NULL DEFAULT '{}',
    context_payload JSONB NOT NULL DEFAULT '{}',
    dedupe_key TEXT,
    
    attempt_count INTEGER NOT NULL DEFAULT 0,
    max_attempts INTEGER NOT NULL DEFAULT 5,
    
    lease_token UUID,
    leased_at TIMESTAMPTZ,
    lease_expires_at TIMESTAMPTZ,
    
    scheduled_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    failed_at TIMESTAMPTZ,
    dead_lettered_at TIMESTAMPTZ,
    
    error_message TEXT,
    result_payload JSONB,
    
    created_by TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Tabla de Eventos de Jobs (Intentos y Logs)
CREATE TABLE IF NOT EXISTS brain_job_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id UUID NOT NULL REFERENCES brain_jobs(id) ON DELETE CASCADE,
    attempt_number INTEGER NOT NULL,
    event_type TEXT NOT NULL,
    message TEXT,
    metadata JSONB NOT NULL DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Índices de Rendimiento
CREATE INDEX IF NOT EXISTS idx_brain_jobs_polling ON brain_jobs (queue_name, status, scheduled_at) WHERE status IN ('queued', 'retry_scheduled');
CREATE INDEX IF NOT EXISTS idx_brain_jobs_company ON brain_jobs (company_id);
CREATE INDEX IF NOT EXISTS idx_brain_jobs_dedupe ON brain_jobs (dedupe_key) WHERE dedupe_key IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_brain_job_events_job ON brain_job_events (job_id);

-- 4. Seguridad RLS
ALTER TABLE brain_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE brain_job_events ENABLE ROW LEVEL SECURITY;

-- Acceso por tenant
CREATE POLICY "Tenants can see their own jobs" ON brain_jobs
    FOR SELECT USING (company_id = auth.get_company_id());

CREATE POLICY "Tenants can see events of their own jobs" ON brain_job_events
    FOR SELECT USING (job_id IN (SELECT id FROM brain_jobs WHERE company_id = auth.get_company_id()));

-- 5. Trigger de Updated At
CREATE TRIGGER tr_brain_jobs_updated_at
    BEFORE UPDATE ON brain_jobs
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 6. Auditoría Básica
COMMENT ON TABLE brain_jobs IS 'Cola de trabajos asíncronos para el motor de Brain IA.';
COMMENT ON TABLE brain_job_events IS 'Historial de intentos y eventos granulares de cada job.';

-- 7. Función de Leasing Atómico
CREATE OR REPLACE FUNCTION lease_brain_jobs(
    p_queue_name TEXT,
    p_batch_size INTEGER,
    p_lease_token UUID,
    p_lease_duration_ms INTEGER
)
RETURNS SETOF brain_jobs AS $$
DECLARE
    v_now TIMESTAMPTZ := now();
    v_lease_expires_at TIMESTAMPTZ := v_now + (p_lease_duration_ms || ' milliseconds')::interval;
BEGIN
    RETURN QUERY
    WITH eligible_jobs AS (
        SELECT id
        FROM brain_jobs
        WHERE queue_name = p_queue_name
          AND status IN ('queued', 'retry_scheduled')
          AND scheduled_at <= v_now
          AND (lease_token IS NULL OR lease_expires_at <= v_now)
        ORDER BY priority DESC, scheduled_at ASC
        LIMIT p_batch_size
        FOR UPDATE SKIP LOCKED
    )
    UPDATE brain_jobs
    SET 
        status = 'leased',
        lease_token = p_lease_token,
        leased_at = v_now,
        lease_expires_at = v_lease_expires_at,
        updated_at = v_now
    FROM eligible_jobs
    WHERE brain_jobs.id = eligible_jobs.id
    RETURNING brain_jobs.*;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
