-- ======================================================
-- BRAIN IA · ANALYTICS & OBSERVABILITY SCHEMA
-- ======================================================

-- 1. Analytics Events Table
CREATE TABLE IF NOT EXISTS public.brain_analytics_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL,
    user_id UUID,
    event_name TEXT NOT NULL,
    entity_type TEXT,
    entity_id TEXT,
    thread_id UUID,
    metadata JSONB DEFAULT '{}'::jsonb,
    occurred_at TIMESTAMPTZ DEFAULT now(),
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Indices for Performance
CREATE INDEX IF NOT EXISTS idx_brain_analytics_company_event ON public.brain_analytics_events (company_id, event_name);
CREATE INDEX IF NOT EXISTS idx_brain_analytics_occurred_at ON public.brain_analytics_events (occurred_at DESC);
CREATE INDEX IF NOT EXISTS idx_brain_analytics_thread ON public.brain_analytics_events (thread_id) WHERE thread_id IS NOT NULL;

-- 3. Row Level Security (RLS)
ALTER TABLE public.brain_analytics_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their company's analytics events" 
    ON public.brain_analytics_events
    FOR SELECT
    USING (company_id = (auth.jwt() ->> 'company_id')::uuid);

CREATE POLICY "Services/Users can insert analytics events" 
    ON public.brain_analytics_events
    FOR INSERT
    WITH CHECK (company_id = (auth.jwt() ->> 'company_id')::uuid);

-- 4. Health Summary View (Aggregated Signal)
-- This facilitates querying the health of the system without complex real-time joins.
CREATE OR REPLACE VIEW public.brain_health_summary AS
SELECT 
    company_id,
    COUNT(*) FILTER (WHERE event_name = 'message_failed') as failed_messages,
    COUNT(*) FILTER (WHERE event_name = 'attachment_upload_failed') as failed_uploads,
    COUNT(*) FILTER (WHERE event_name = 'ai_run_failed') as failed_ai_runs,
    now() as last_calculated
FROM public.brain_analytics_events
WHERE occurred_at > now() - interval '24 hours'
GROUP BY company_id;
