-- ==========================================
-- LYNTRA OS: BUDGET WORKFLOW INFRASTRUCTURE
-- Workflow Tracking & Audit Logs
-- ==========================================

-- 1. Tabla de Logs de Workflow
CREATE TABLE IF NOT EXISTS eth_budget_workflow_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    version_id UUID NOT NULL REFERENCES eth_budget_versions(id) ON DELETE CASCADE,
    company_id UUID NOT NULL,
    from_status VARCHAR(50),
    to_status VARCHAR(50) NOT NULL,
    actor_id UUID REFERENCES auth.users(id),
    comment TEXT,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Índices de consulta rápida
CREATE INDEX IF NOT EXISTS idx_budget_workflow_version ON eth_budget_workflow_logs(version_id);
CREATE INDEX IF NOT EXISTS idx_budget_workflow_company ON eth_budget_workflow_logs(company_id);

-- 2. RLS Policies
ALTER TABLE eth_budget_workflow_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view workflow logs of their company"
    ON eth_budget_workflow_logs FOR SELECT
    USING (company_id::text = (auth.jwt() ->> 'company_id'));

CREATE POLICY "Admins and privileged users can insert logs"
    ON eth_budget_workflow_logs FOR INSERT
    WITH CHECK (
        company_id::text = (auth.jwt() ->> 'company_id') AND
        (auth.jwt() ->> 'security_level')::int >= 7
    );

-- 3. Trigger para Bloqueo Automático (Opcional, pero recomendado por seguridad)
-- Nota: El campo is_locked ya existe en eth_budget_versions. 
-- Podemos automatizar su activación cuando el estado no es DRAFT.

CREATE OR REPLACE FUNCTION fn_update_budget_lock_on_status()
RETURNS TRIGGER AS $$
BEGIN
    -- Si el estado pasa a REVIEW o APPROVED, bloqueamos
    IF NEW.status IN ('REVIEW', 'APPROVED', 'ARCHIVED') THEN
        NEW.is_locked := true;
    -- Si vuelve a DRAFT o REJECTED, desbloqueamos (si el proceso lo permite)
    ELSIF NEW.status IN ('DRAFT', 'REJECTED') THEN
        NEW.is_locked := false;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_budget_version_lock ON eth_budget_versions;
CREATE TRIGGER trg_budget_version_lock
    BEFORE UPDATE OF status ON eth_budget_versions
    FOR EACH ROW
    EXECUTE FUNCTION fn_update_budget_lock_on_status();

COMMENT ON TABLE eth_budget_workflow_logs IS 'Trazabilidad de cambios de estado en presupuestos.';
