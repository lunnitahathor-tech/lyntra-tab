-- =============================================================================
-- 076_platform_lifecycle.sql
-- Lyntra OS — Tenant Provisioning, Environments & Platform Lifecycle
-- =============================================================================

-- 1. Tenants (Global layer above companies, governing the legal or operational entity bound to the infrastructure)
CREATE TABLE IF NOT EXISTS public.eth_tenants (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name varchar(150) NOT NULL UNIQUE,
    slug varchar(100) NOT NULL UNIQUE,
    status varchar(20) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('BOOTSTRAPPING', 'ACTIVE', 'PAUSED', 'SUSPENDED', 'ARCHIVED')),
    
    tier varchar(50) NOT NULL DEFAULT 'ENTERPRISE' CHECK (tier IN ('STARTER', 'PROFESSIONAL', 'ENTERPRISE')),
    region varchar(50) NOT NULL DEFAULT 'EU',
    
    metadata jsonb DEFAULT '{}'::jsonb,
    
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

-- Backport relation: Link existing companies to a default Main Tenant if not mapped
ALTER TABLE public.eth_companies ADD COLUMN IF NOT EXISTS tenant_id uuid REFERENCES public.eth_tenants(id) ON DELETE CASCADE;

-- 2. Environments tracking
CREATE TABLE IF NOT EXISTS public.eth_environments (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id uuid NOT NULL REFERENCES public.eth_tenants(id) ON DELETE CASCADE,
    name varchar(50) NOT NULL CHECK (name IN ('DEV', 'STAGING', 'PROD', 'DR')),
    
    status varchar(20) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('PROVISIONING', 'ACTIVE', 'DEGRADED', 'MAINTENANCE')),
    version_tag varchar(50) NOT NULL DEFAULT 'v1.0.0',
    
    db_schema_version varchar(50),
    last_backup_at timestamptz,
    
    is_protected boolean NOT NULL DEFAULT false, -- Prevents direct mutations if Prod
    
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE(tenant_id, name)
);

-- 3. Provisioning & Bootstrap Logs
CREATE TABLE IF NOT EXISTS public.eth_provisioning_logs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id uuid NOT NULL REFERENCES public.eth_tenants(id) ON DELETE CASCADE,
    environment_id uuid REFERENCES public.eth_environments(id) ON DELETE SET NULL,
    
    actor_id uuid REFERENCES public.eth_users(id),
    action_type varchar(50) NOT NULL CHECK (action_type IN ('BOOTSTRAP', 'APPLY_TEMPLATE', 'MIGRATION', 'RESTORE')),
    
    status varchar(20) NOT NULL CHECK (status IN ('PENDING', 'RUNNING', 'SUCCESS', 'FAILED', 'ROLLBACK')),
    details jsonb DEFAULT '{}'::jsonb,
    
    started_at timestamptz NOT NULL DEFAULT now(),
    completed_at timestamptz
);

-- RLS
ALTER TABLE public.eth_tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eth_environments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eth_provisioning_logs ENABLE ROW LEVEL SECURITY;

-- Platform roles are extremely restricted. Only globally privileged users or Service Role can interact.
CREATE POLICY p_tenant_superadmin ON public.eth_tenants FOR ALL USING (
    current_setting('role', true) = 'service_role' OR 
    (SELECT is_super_admin FROM public.eth_users WHERE id = auth.uid())
);

CREATE POLICY p_env_superadmin ON public.eth_environments FOR ALL USING (
    current_setting('role', true) = 'service_role' OR 
    (SELECT is_super_admin FROM public.eth_users WHERE id = auth.uid())
);

CREATE POLICY p_prov_superadmin ON public.eth_provisioning_logs FOR ALL USING (
    current_setting('role', true) = 'service_role' OR 
    (SELECT is_super_admin FROM public.eth_users WHERE id = auth.uid())
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.eth_tenants TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.eth_environments TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.eth_provisioning_logs TO authenticated;
GRANT ALL ON public.eth_tenants TO service_role;
GRANT ALL ON public.eth_environments TO service_role;
GRANT ALL ON public.eth_provisioning_logs TO service_role;

-- Seed default global Tenant to not break existing data
INSERT INTO public.eth_tenants (name, slug, status) VALUES ('Lyntra OS Operations', 'lyntra-ops', 'ACTIVE') ON CONFLICT (name) DO NOTHING;
UPDATE public.eth_companies SET tenant_id = (SELECT id FROM public.eth_tenants WHERE slug = 'lyntra-ops' LIMIT 1) WHERE tenant_id IS NULL;
