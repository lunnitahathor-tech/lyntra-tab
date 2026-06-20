-- ==========================================
-- LYNTRA OS: BUDGET CONSUMPTION TRACKING
-- Connecting Budgets with Operational Reality
-- ==========================================

-- 1. Tipos de Consumo
DO $$ BEGIN
    CREATE TYPE public.budget_consumption_type AS ENUM (
        'COMMITTED', -- Comprometido (Orden de Compra, Contrato)
        'ACCRUED',   -- Ejecutado / Devengado (Factura Recibida)
        'PAID'       -- Pagado (Transacción Bancaria Conciliada)
    );
EXCEPTION WHEN duplicate_object THEN null; END $$;

-- 2. Tabla de Vínculos de Consumo
CREATE TABLE IF NOT EXISTS public.eth_budget_consumption_links (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id      UUID NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    line_id         UUID NOT NULL REFERENCES public.eth_budget_lines(id) ON DELETE CASCADE,
    period_id       UUID NOT NULL REFERENCES public.eth_budget_periods(id) ON DELETE CASCADE,
    
    consumption_type public.budget_consumption_type NOT NULL,
    
    amount          DECIMAL(18,2) NOT NULL DEFAULT 0,
    currency        TEXT NOT NULL DEFAULT 'EUR',
    
    -- Vínculo polimórfico a la entidad origen
    entity_type     TEXT NOT NULL, -- 'INVOICE', 'ORDER', 'TRANSACTION', 'CONTRACT'
    entity_id       UUID NOT NULL,
    
    reference_label TEXT, -- Texto para mostrar en drill-down (ej: "INV-2024-001")
    
    metadata        JSONB DEFAULT '{}',
    
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Índices para rendimiento de agregación
CREATE INDEX IF NOT EXISTS idx_budget_consumption_line ON public.eth_budget_consumption_links(line_id);
CREATE INDEX IF NOT EXISTS idx_budget_consumption_period ON public.eth_budget_consumption_links(period_id);
CREATE INDEX IF NOT EXISTS idx_budget_consumption_entity ON public.eth_budget_consumption_links(entity_type, entity_id);

-- 4. RLS
ALTER TABLE public.eth_budget_consumption_links ENABLE ROW LEVEL SECURITY;

CREATE POLICY "budget_consumption_isolation" ON public.eth_budget_consumption_links
FOR ALL USING (
    company_id IN (SELECT company_id FROM public.eth_user_companies WHERE user_id = eth_current_user_id() AND is_active = true)
);

-- 5. Función RPC para resumen de consumo optimizado
CREATE OR REPLACE FUNCTION public.get_budget_line_consumption(
    p_version_id UUID
)
RETURNS TABLE (
    line_id UUID,
    period_id UUID,
    committed DECIMAL(18,2),
    accrued DECIMAL(18,2),
    paid DECIMAL(18,2)
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        l.id as line_id,
        cl.period_id,
        COALESCE(SUM(cl.amount) FILTER (WHERE cl.consumption_type = 'COMMITTED'), 0) as committed,
        COALESCE(SUM(cl.amount) FILTER (WHERE cl.consumption_type = 'ACCRUED'), 0) as accrued,
        COALESCE(SUM(cl.amount) FILTER (WHERE cl.consumption_type = 'PAID'), 0) as paid
    FROM public.eth_budget_lines l
    LEFT JOIN public.eth_budget_consumption_links cl ON cl.line_id = l.id
    WHERE l.version_id = p_version_id
    GROUP BY l.id, cl.period_id;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- 6. Trigger Audit
CREATE TRIGGER tr_audit_budget_consumption
AFTER INSERT OR UPDATE OR DELETE ON public.eth_budget_consumption_links
FOR EACH ROW EXECUTE FUNCTION public.fn_set_updated_at();
