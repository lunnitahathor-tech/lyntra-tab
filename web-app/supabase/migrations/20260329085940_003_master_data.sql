-- ==============================================================================
-- 🚨 LYNTRA OS - TREASURY ALERTS & COMPLIANCE INBOX v1.0
-- Módulo independiente para el Centro de Triaje Financiero
-- ==============================================================================

-- 1. TIPOS ESTRICTOS (ENUMS) PARA CONTROL DE ESTADOS
-- Previene que se inserten estados o severidades inventadas en la base de datos.
CREATE TYPE public.alert_severity AS ENUM ('CRITICAL', 'WARNING', 'OPERATIONAL');
CREATE TYPE public.alert_status AS ENUM ('PENDING', 'POSTPONED', 'ESCALATED', 'RESOLVED');

-- 2. TABLA PRINCIPAL DE ALERTAS FINANCIERAS
CREATE TABLE IF NOT EXISTS public.treasury_alerts (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    -- company_id uuid REFERENCES public.companies(id) ON DELETE CASCADE, -- Descomenta si tienes tabla de empresas global
    
    title text NOT NULL,
    description text,
    
    -- Telemetría Financiera y Riesgo
    severity public.alert_severity DEFAULT 'OPERATIONAL',
    status public.alert_status DEFAULT 'PENDING',
    amount decimal(15,2), -- Impacto económico (puede ser positivo o negativo)
    due_date timestamptz, -- El Deadline / Fecha límite de compliance
    bank_account_id uuid, -- Referencia a la cuenta bancaria afectada (opcional)
    
    -- Asignación y Auditoría SRE
    assigned_to uuid REFERENCES public.eth_users(id) ON DELETE SET NULL,
    resolved_by uuid REFERENCES public.eth_users(id) ON DELETE SET NULL,
    resolved_at timestamptz,
    
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- 3. TABLA DEL FEED DE RESOLUCIÓN (HISTORIAL DE TRIAJE)
-- Fundamental para que quede por escrito quién aprobó o pospuso un pago.
CREATE TABLE IF NOT EXISTS public.alert_comments (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    alert_id uuid REFERENCES public.treasury_alerts(id) ON DELETE CASCADE,
    user_id uuid REFERENCES public.eth_users(id) ON DELETE CASCADE,
    
    -- action_type permite diferenciar si es una nota manual ('NOTE') 
    -- o un log del sistema ('STATUS_CHANGE', 'ESCALATED')
    action_type varchar(50) DEFAULT 'NOTE', 
    content text NOT NULL,
    
    created_at timestamptz DEFAULT now()
);

-- 4. AUTOMATIZACIÓN DE AUDITORÍA (UPDATED_AT)
CREATE OR REPLACE FUNCTION public.auto_update_alert_timestamp()
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = now();
   RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_update_alert_timestamp ON public.treasury_alerts;
CREATE TRIGGER trigger_update_alert_timestamp
BEFORE UPDATE ON public.treasury_alerts
FOR EACH ROW
EXECUTE FUNCTION public.auto_update_alert_timestamp();

-- 5. ACTIVACIÓN DE TIEMPO REAL (WEB SOCKETS)
-- Vital para que una alerta de descubierto bancario aparezca instantáneamente en la pantalla del Tesorero.
ALTER PUBLICATION supabase_realtime ADD TABLE public.treasury_alerts;
ALTER PUBLICATION supabase_realtime ADD TABLE public.alert_comments;