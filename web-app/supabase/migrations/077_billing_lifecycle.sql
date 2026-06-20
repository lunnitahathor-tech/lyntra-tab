-- =============================================================================
-- 077_billing_lifecycle.sql
-- Lyntra OS — Billing, Subscriptions & Commercial Lifecycle
-- =============================================================================

-- 1. SaaS Commercial Plans Catalog
CREATE TABLE IF NOT EXISTS public.eth_plans (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    code varchar(50) NOT NULL UNIQUE,
    name varchar(100) NOT NULL,
    status varchar(20) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'LEGACY', 'ARCHIVED')),
    
    billing_cycle varchar(20) NOT NULL DEFAULT 'MONTHLY' CHECK (billing_cycle IN ('MONTHLY', 'ANNUAL', 'QUARTERLY')),
    currency varchar(3) NOT NULL DEFAULT 'EUR',
    base_price numeric(10, 2) NOT NULL DEFAULT 0.00,
    
    included_modules text[] NOT NULL DEFAULT '{}',
    included_limits jsonb NOT NULL DEFAULT '{"seats": 1, "api_calls": 1000}'::jsonb,
    metadata jsonb DEFAULT '{}'::jsonb,
    
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

-- 2. Tenant Subscriptions
CREATE TABLE IF NOT EXISTS public.eth_subscriptions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id uuid NOT NULL REFERENCES public.eth_tenants(id) ON DELETE CASCADE,
    plan_id uuid NOT NULL REFERENCES public.eth_plans(id),
    
    status varchar(20) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('TRIAL', 'ACTIVE', 'PAST_DUE', 'GRACE', 'SUSPENDED', 'CANCELLED')),
    
    start_date timestamptz NOT NULL DEFAULT now(),
    renewal_date timestamptz,
    end_date timestamptz,
    
    seats_limit integer NOT NULL DEFAULT 1,
    addons jsonb DEFAULT '[]'::jsonb,
    
    grace_period_days integer DEFAULT 0,
    suspension_reason text,
    metadata jsonb DEFAULT '{}'::jsonb,
    
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE(tenant_id) -- One active subscription record per tenant (history handled via events)
);

-- 3. Commercial Billing Events / Audit History
CREATE TABLE IF NOT EXISTS public.eth_billing_events (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id uuid NOT NULL REFERENCES public.eth_tenants(id) ON DELETE CASCADE,
    
    actor_id uuid REFERENCES public.eth_users(id),
    event_type varchar(50) NOT NULL CHECK (event_type IN ('TRIAL_START', 'ACTIVATION', 'RENEWAL', 'UPGRADE', 'DOWNGRADE', 'SUSPENSION', 'CANCELLATION', 'EXCEED_QUOTA')),
    
    previous_plan_id uuid REFERENCES public.eth_plans(id),
    new_plan_id uuid REFERENCES public.eth_plans(id),
    
    details jsonb DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- RLS Configuration
ALTER TABLE public.eth_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eth_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eth_billing_events ENABLE ROW LEVEL SECURITY;

-- Allow only Platform Operators or System logic to mutate Commercial Data
CREATE POLICY p_plans_read ON public.eth_plans FOR SELECT USING (true);
CREATE POLICY p_plans_write ON public.eth_plans FOR ALL USING (
    current_setting('role', true) = 'service_role' OR 
    (SELECT is_super_admin FROM public.eth_users WHERE id = auth.uid())
);

CREATE POLICY p_subs_read ON public.eth_subscriptions FOR SELECT USING (
    current_setting('role', true) = 'service_role' OR 
    (SELECT is_super_admin FROM public.eth_users WHERE id = auth.uid())
);
CREATE POLICY p_subs_write ON public.eth_subscriptions FOR ALL USING (
    current_setting('role', true) = 'service_role' OR 
    (SELECT is_super_admin FROM public.eth_users WHERE id = auth.uid())
);

CREATE POLICY p_bill_events_read ON public.eth_billing_events FOR SELECT USING (
    current_setting('role', true) = 'service_role' OR 
    (SELECT is_super_admin FROM public.eth_users WHERE id = auth.uid())
);
CREATE POLICY p_bill_events_write ON public.eth_billing_events FOR ALL USING (
    current_setting('role', true) = 'service_role' OR 
    (SELECT is_super_admin FROM public.eth_users WHERE id = auth.uid())
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.eth_plans TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.eth_subscriptions TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.eth_billing_events TO authenticated;

-- Default Seeds
INSERT INTO public.eth_plans (code, name, base_price, included_modules, included_limits) VALUES 
('LYNTRA_CORE_01', 'Enterprise Core Base', 599.00, '{"treasury.core", "operations"}', '{"seats": 5, "finops_tier": "standard"}'),
('LYNTRA_FULL_01', 'Enterprise Full Suite', 1499.00, '{"treasury.core", "operations", "lyntra.ia", "automation.engine", "documents.module"}', '{"seats": 50, "finops_tier": "unlimited"}')
ON CONFLICT (code) DO NOTHING;
