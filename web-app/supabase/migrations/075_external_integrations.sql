-- =============================================================================
-- 075_external_integrations.sql
-- Lyntra OS — External Integrations & Sync Hub
-- =============================================================================

-- 1. Main Integration Connectors Table
CREATE TABLE IF NOT EXISTS public.eth_integrations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    
    provider_name varchar(100) NOT NULL,
    provider_type varchar(50) NOT NULL CHECK (provider_type IN ('ERP', 'BANKING', 'OCR', 'FISCAL', 'CRM', 'DOC', 'CUSTOM')),
    connection_name varchar(150) NOT NULL,
    
    status varchar(20) NOT NULL DEFAULT 'INACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE', 'ERROR', 'PAUSED')),
    direction varchar(20) NOT NULL DEFAULT 'BIDIRECTIONAL' CHECK (direction IN ('INBOUND', 'OUTBOUND', 'BIDIRECTIONAL')),
    auth_type varchar(30) NOT NULL DEFAULT 'OAUTH2' CHECK (auth_type IN ('OAUTH2', 'API_KEY', 'BASIC', 'CERTIFICATE', 'NONE')),
    
    credentials_ref varchar(255), -- Secure vault ref
    base_url text,
    
    last_sync_at timestamptz,
    last_success_at timestamptz,
    last_error text,
    
    metadata jsonb DEFAULT '{}'::jsonb,
    is_active boolean NOT NULL DEFAULT true,
    
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE(company_id, connection_name)
);

-- 2. Sync Engine History & Logs
CREATE TABLE IF NOT EXISTS public.eth_integration_sync_logs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    integration_id uuid NOT NULL REFERENCES public.eth_integrations(id) ON DELETE CASCADE,
    company_id uuid NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    
    sync_type varchar(30) NOT NULL CHECK (sync_type IN ('FULL', 'INCREMENTAL', 'WEBHOOK', 'MANUAL_RECOVERY', 'HEALTHCHECK')),
    status varchar(20) NOT NULL CHECK (status IN ('PENDING', 'RUNNING', 'SUCCESS', 'FAILED', 'PARTIAL')),
    
    records_processed integer DEFAULT 0,
    records_failed integer DEFAULT 0,
    latency_ms integer,
    
    watermark_cursor text,
    error_details text,
    payload_snapshot jsonb,

    started_at timestamptz NOT NULL DEFAULT now(),
    completed_at timestamptz
);

-- 3. Data Transformation Mappings
CREATE TABLE IF NOT EXISTS public.eth_integration_mappings (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    integration_id uuid NOT NULL REFERENCES public.eth_integrations(id) ON DELETE CASCADE,
    
    source_entity varchar(100) NOT NULL,
    target_entity varchar(100) NOT NULL,
    
    mapping_rules jsonb NOT NULL DEFAULT '{}'::jsonb, -- e.g., {"external_acc": "bank_account.iban"}
    version integer NOT NULL DEFAULT 1,
    
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

-- 4. Inbound Webhooks Configuration
CREATE TABLE IF NOT EXISTS public.eth_integration_webhooks (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    integration_id uuid NOT NULL REFERENCES public.eth_integrations(id) ON DELETE CASCADE,
    company_id uuid NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    
    endpoint_suffix varchar(100) NOT NULL UNIQUE,
    events_subscribed text[], 
    
    secret_verify_token varchar(255),
    is_active boolean NOT NULL DEFAULT true,
    
    last_received_at timestamptz,
    total_received bigint DEFAULT 0,
    
    created_at timestamptz NOT NULL DEFAULT now()
);

-- 5. RLS Policies
ALTER TABLE public.eth_integrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eth_integration_sync_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eth_integration_mappings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eth_integration_webhooks ENABLE ROW LEVEL SECURITY;

CREATE POLICY p_int_iso ON public.eth_integrations FOR ALL USING (public.eth_has_company_access(company_id) OR current_setting('role', true) = 'service_role');
CREATE POLICY p_int_logs_iso ON public.eth_integration_sync_logs FOR ALL USING (public.eth_has_company_access(company_id) OR current_setting('role', true) = 'service_role');
CREATE POLICY p_int_webh_iso ON public.eth_integration_webhooks FOR ALL USING (public.eth_has_company_access(company_id) OR current_setting('role', true) = 'service_role');
CREATE POLICY p_int_map_iso ON public.eth_integration_mappings FOR ALL USING (
    EXISTS (SELECT 1 FROM public.eth_integrations i WHERE i.id = integration_id AND public.eth_has_company_access(i.company_id))
    OR current_setting('role', true) = 'service_role'
);

-- Granular permissions to authenticated
GRANT SELECT, INSERT, UPDATE, DELETE ON public.eth_integrations TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.eth_integration_sync_logs TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.eth_integration_mappings TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.eth_integration_webhooks TO authenticated;

-- Master Role Perms
GRANT ALL ON public.eth_integrations TO service_role;
GRANT ALL ON public.eth_integration_sync_logs TO service_role;
GRANT ALL ON public.eth_integration_mappings TO service_role;
GRANT ALL ON public.eth_integration_webhooks TO service_role;
