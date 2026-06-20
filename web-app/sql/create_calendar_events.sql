-- Crear la tabla base eth_calendar_events
-- La vista eth_v_calendar_events probablemente hace SELECT sobre esta tabla
CREATE TABLE IF NOT EXISTS public.eth_calendar_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    event_type TEXT NOT NULL DEFAULT 'meeting'
        CHECK (event_type IN ('meeting', 'reminder', 'deadline', 'task', 'finance', 'compliance', 'custom')),
    status TEXT NOT NULL DEFAULT 'scheduled'
        CHECK (status IN ('pending', 'scheduled', 'done', 'cancelled', 'overdue')),
    priority TEXT NOT NULL DEFAULT 'medium'
        CHECK (priority IN ('low', 'medium', 'high', 'critical')),
    start_date TIMESTAMPTZ NOT NULL,
    end_date TIMESTAMPTZ,
    all_day BOOLEAN NOT NULL DEFAULT false,
    assigned_user_id UUID REFERENCES public.eth_users(id) ON DELETE SET NULL,
    tags TEXT[],
    color TEXT,
    created_by UUID REFERENCES public.eth_users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Índices de rendimiento
CREATE INDEX IF NOT EXISTS idx_eth_calendar_events_company ON public.eth_calendar_events(company_id);
CREATE INDEX IF NOT EXISTS idx_eth_calendar_events_start ON public.eth_calendar_events(start_date);
CREATE INDEX IF NOT EXISTS idx_eth_calendar_events_status ON public.eth_calendar_events(status);

-- Trigger para updated_at
CREATE OR REPLACE FUNCTION update_eth_calendar_events_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_eth_calendar_events_updated_at ON public.eth_calendar_events;
CREATE TRIGGER trg_eth_calendar_events_updated_at
    BEFORE UPDATE ON public.eth_calendar_events
    FOR EACH ROW EXECUTE FUNCTION update_eth_calendar_events_updated_at();

-- RLS básico (abierto para service_role)
ALTER TABLE public.eth_calendar_events ENABLE ROW LEVEL SECURITY;

-- Política para service_role (backend)
DROP POLICY IF EXISTS "service_role_all" ON public.eth_calendar_events;
CREATE POLICY "service_role_all" ON public.eth_calendar_events
    FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Política para usuarios autenticados (acceso a sus empresas)
DROP POLICY IF EXISTS "authenticated_select" ON public.eth_calendar_events;
CREATE POLICY "authenticated_select" ON public.eth_calendar_events
    FOR SELECT TO authenticated
    USING (
        company_id IN (
            SELECT company_id FROM public.eth_user_companies WHERE user_id = auth.uid()
        )
    );

DROP POLICY IF EXISTS "authenticated_insert" ON public.eth_calendar_events;
CREATE POLICY "authenticated_insert" ON public.eth_calendar_events
    FOR INSERT TO authenticated
    WITH CHECK (
        company_id IN (
            SELECT company_id FROM public.eth_user_companies WHERE user_id = auth.uid()
        )
    );

DROP POLICY IF EXISTS "authenticated_update" ON public.eth_calendar_events;
CREATE POLICY "authenticated_update" ON public.eth_calendar_events
    FOR UPDATE TO authenticated
    USING (
        company_id IN (
            SELECT company_id FROM public.eth_user_companies WHERE user_id = auth.uid()
        )
    );

DROP POLICY IF EXISTS "authenticated_delete" ON public.eth_calendar_events;
CREATE POLICY "authenticated_delete" ON public.eth_calendar_events
    FOR DELETE TO authenticated
    USING (
        company_id IN (
            SELECT company_id FROM public.eth_user_companies WHERE user_id = auth.uid()
        )
    );

-- Notificar a PostgREST para que recargue el schema cache
NOTIFY pgrst, 'reload schema';

SELECT 'eth_calendar_events created successfully' AS result;
