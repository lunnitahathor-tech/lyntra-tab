-- =============================================================================
-- LYNTRA OS — FOUNDATION MIGRATION (CONSOLIDATED)
-- =============================================================================
-- Idempotent: safe to run on existing databases.
-- Creates/ensures all core tables, helpers, RLS policies, and constraints.
-- =============================================================================

BEGIN;

-- ═══════════════════════════════════════════════════════════════════════════════
-- 0. EXTENSIONS
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";    -- trigram fuzzy search

-- ═══════════════════════════════════════════════════════════════════════════════
-- 0.1  HELPER: auto-update updated_at
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE OR REPLACE FUNCTION public.fn_set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ═══════════════════════════════════════════════════════════════════════════════
-- 1. MULTI-TENANT: GROUPS & COMPANIES
-- ═══════════════════════════════════════════════════════════════════════════════

-- 1.1 Business Groups (holdings / grupos empresariales)
CREATE TABLE IF NOT EXISTS public.eth_groups (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            TEXT NOT NULL,
    description     TEXT,
    base_currency   TEXT NOT NULL DEFAULT 'EUR',
    is_intercompany_enabled BOOLEAN NOT NULL DEFAULT false,
    is_active       BOOLEAN NOT NULL DEFAULT true,
    metadata        JSONB DEFAULT '{}',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.2 Companies
CREATE TABLE IF NOT EXISTS public.eth_companies (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    group_id        UUID REFERENCES public.eth_groups(id) ON DELETE SET NULL,
    name            TEXT NOT NULL,
    legal_name      TEXT,
    company_code    TEXT,
    tax_id          TEXT,
    country         TEXT,
    main_currency   TEXT NOT NULL DEFAULT 'EUR',
    status          TEXT NOT NULL DEFAULT 'ACTIVE'
                    CHECK (status IN ('ACTIVE', 'INACTIVE', 'SUSPENDED')),
    metadata        JSONB DEFAULT '{}',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Ensure essential columns exist (idempotent ALTER for pre-existing tables)
DO $$ BEGIN
    ALTER TABLE public.eth_companies ADD COLUMN IF NOT EXISTS group_id UUID REFERENCES public.eth_groups(id) ON DELETE SET NULL;
    ALTER TABLE public.eth_companies ADD COLUMN IF NOT EXISTS company_code TEXT;
    ALTER TABLE public.eth_companies ADD COLUMN IF NOT EXISTS country TEXT;
    ALTER TABLE public.eth_companies ADD COLUMN IF NOT EXISTS main_currency TEXT NOT NULL DEFAULT 'EUR';
    ALTER TABLE public.eth_companies ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'ACTIVE';
    ALTER TABLE public.eth_companies ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
EXCEPTION WHEN others THEN NULL;
END $$;

-- ═══════════════════════════════════════════════════════════════════════════════
-- 2. IAM: USERS
-- ═══════════════════════════════════════════════════════════════════════════════

-- 2.1 Core user table (canonical — replaces legacy public.users)
CREATE TABLE IF NOT EXISTS public.eth_users (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    supabase_user_id UUID UNIQUE,       -- FK to auth.users(id)
    email           TEXT UNIQUE NOT NULL,
    full_name       TEXT,
    avatar_url      TEXT,
    security_level  INTEGER NOT NULL DEFAULT 1
                    CHECK (security_level BETWEEN 1 AND 9),
    role            TEXT,               -- display role label
    is_active       BOOLEAN NOT NULL DEFAULT true,
    preferences     JSONB DEFAULT '{"theme": "dark", "accent_color": "#4F46E5"}',
    metadata        JSONB DEFAULT '{}',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Ensure essential columns on pre-existing table
DO $$ BEGIN
    ALTER TABLE public.eth_users ADD COLUMN IF NOT EXISTS supabase_user_id UUID UNIQUE;
    ALTER TABLE public.eth_users ADD COLUMN IF NOT EXISTS security_level INTEGER NOT NULL DEFAULT 1;
    ALTER TABLE public.eth_users ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT true;
    ALTER TABLE public.eth_users ADD COLUMN IF NOT EXISTS role TEXT;
    ALTER TABLE public.eth_users ADD COLUMN IF NOT EXISTS avatar_url TEXT;
    ALTER TABLE public.eth_users ADD COLUMN IF NOT EXISTS preferences JSONB DEFAULT '{"theme": "dark"}';
    ALTER TABLE public.eth_users ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}';
    ALTER TABLE public.eth_users ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
EXCEPTION WHEN others THEN NULL;
END $$;

-- ═══════════════════════════════════════════════════════════════════════════════
-- 3. MEMBERSHIPS: USER ↔ COMPANY, USER ↔ GROUP
-- ═══════════════════════════════════════════════════════════════════════════════

-- 3.1 User ↔ Company memberships (CANONICAL — 47+ app references)
CREATE TABLE IF NOT EXISTS public.eth_user_companies (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES public.eth_users(id) ON DELETE CASCADE,
    company_id      UUID NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    role_in_company TEXT NOT NULL DEFAULT 'MEMBER'
                    CHECK (role_in_company IN ('owner', 'admin', 'propietario', 'manager', 'operator', 'viewer', 'MEMBER')),
    is_active       BOOLEAN NOT NULL DEFAULT true,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, company_id)
);

-- 3.2 User ↔ Group memberships
CREATE TABLE IF NOT EXISTS public.eth_user_groups (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES public.eth_users(id) ON DELETE CASCADE,
    group_id        UUID NOT NULL REFERENCES public.eth_groups(id) ON DELETE CASCADE,
    role_in_group   TEXT NOT NULL DEFAULT 'MEMBER',
    is_active       BOOLEAN NOT NULL DEFAULT true,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, group_id)
);

-- ═══════════════════════════════════════════════════════════════════════════════
-- 4. IAM: ROLES & PERMISSIONS
-- ═══════════════════════════════════════════════════════════════════════════════

-- 4.1 Role definitions
CREATE TABLE IF NOT EXISTS public.eth_roles (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            TEXT NOT NULL UNIQUE,
    description     TEXT,
    scope           TEXT NOT NULL DEFAULT 'GLOBAL'
                    CHECK (scope IN ('GLOBAL', 'COMPANY')),
    security_level_required INTEGER NOT NULL DEFAULT 1,
    is_active       BOOLEAN NOT NULL DEFAULT true,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4.2 Role ↔ Permission matrix (role × module × action)
CREATE TABLE IF NOT EXISTS public.eth_role_permissions (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    role_id         UUID NOT NULL REFERENCES public.eth_roles(id) ON DELETE CASCADE,
    module          TEXT NOT NULL,          -- 'treasury', 'banks', 'kanban', etc.
    action          TEXT NOT NULL           -- 'view', 'create', 'edit', 'delete', 'approve', 'audit'
                    CHECK (action IN ('view', 'create', 'edit', 'delete', 'approve', 'audit', 'admin')),
    is_allowed      BOOLEAN NOT NULL DEFAULT false,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(role_id, module, action)
);

-- 4.3 User ↔ Role assignments (per company or global)
CREATE TABLE IF NOT EXISTS public.eth_user_roles (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES public.eth_users(id) ON DELETE CASCADE,
    role_id         UUID NOT NULL REFERENCES public.eth_roles(id) ON DELETE CASCADE,
    company_id      UUID REFERENCES public.eth_companies(id) ON DELETE CASCADE,  -- NULL = global
    role_name       TEXT,                  -- denormalized for fast lookups
    is_active       BOOLEAN NOT NULL DEFAULT true,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, role_id, company_id)
);

-- 4.4 User-level permission overrides
CREATE TABLE IF NOT EXISTS public.eth_permissions (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES public.eth_users(id) ON DELETE CASCADE,
    resource_key    TEXT NOT NULL,          -- module or module.sub (e.g. 'treasury', 'banks.export')
    can_view        BOOLEAN NOT NULL DEFAULT false,
    can_create      BOOLEAN NOT NULL DEFAULT false,
    can_edit        BOOLEAN NOT NULL DEFAULT false,
    can_delete      BOOLEAN NOT NULL DEFAULT false,
    enabled         BOOLEAN NOT NULL DEFAULT true,
    origin          TEXT DEFAULT 'DIRECT'
                    CHECK (origin IN ('DIRECT', 'ROLE', 'GROUP', 'POLICY')),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, resource_key)
);

-- ═══════════════════════════════════════════════════════════════════════════════
-- 5. AUDIT & ACTIVITY (UNIFIED)
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.eth_audit_events (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_type      TEXT NOT NULL DEFAULT 'AUDIT'
                    CHECK (event_type IN ('AUDIT', 'ACTIVITY', 'SYSTEM')),
    severity        TEXT NOT NULL DEFAULT 'INFO'
                    CHECK (severity IN ('INFO', 'WARNING', 'CRITICAL')),
    actor_user_id   UUID REFERENCES public.eth_users(id) ON DELETE SET NULL,
    company_id      UUID REFERENCES public.eth_companies(id) ON DELETE SET NULL,
    group_id        UUID REFERENCES public.eth_groups(id) ON DELETE SET NULL,
    action          TEXT NOT NULL,          -- 'CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'EXPORT', etc.
    entity_type     TEXT,                  -- 'bank_accounts', 'bank_movements', 'users', etc.
    entity_id       TEXT,                  -- ID of affected record
    module          TEXT,                  -- 'treasury', 'banks', 'kanban', 'settings', etc.
    before_state    JSONB,
    after_state     JSONB,
    metadata        JSONB DEFAULT '{}',    -- IP, user-agent, request context, etc.
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ═══════════════════════════════════════════════════════════════════════════════
-- 6. SETTINGS & FEATURE FLAGS
-- ═══════════════════════════════════════════════════════════════════════════════

-- 6.1 Settings (key-value per scope)
CREATE TABLE IF NOT EXISTS public.eth_settings (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    scope_type      TEXT NOT NULL
                    CHECK (scope_type IN ('GLOBAL', 'GROUP', 'COMPANY', 'MODULE', 'USER')),
    scope_id        TEXT,                  -- NULL for GLOBAL, else group_id/company_id/module_name/user_id
    key             TEXT NOT NULL,
    value           JSONB NOT NULL,
    description     TEXT,
    is_sensitive     BOOLEAN NOT NULL DEFAULT false,   -- mask in UI if true
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(scope_type, scope_id, key)
);

-- 6.2 Feature Flags
CREATE TABLE IF NOT EXISTS public.eth_feature_flags (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    flag_key        TEXT NOT NULL UNIQUE,
    description     TEXT,
    is_enabled      BOOLEAN NOT NULL DEFAULT false,
    rollout_pct     INTEGER NOT NULL DEFAULT 100
                    CHECK (rollout_pct BETWEEN 0 AND 100),
    allowed_company_ids UUID[],            -- NULL = all companies
    allowed_user_ids    UUID[],            -- NULL = all users
    metadata        JSONB DEFAULT '{}',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ═══════════════════════════════════════════════════════════════════════════════
-- 7. INDEXES
-- ═══════════════════════════════════════════════════════════════════════════════

-- Companies
CREATE INDEX IF NOT EXISTS idx_eth_companies_group ON public.eth_companies(group_id);
CREATE INDEX IF NOT EXISTS idx_eth_companies_status ON public.eth_companies(status);

-- Users
CREATE INDEX IF NOT EXISTS idx_eth_users_email ON public.eth_users(email);
CREATE INDEX IF NOT EXISTS idx_eth_users_supa ON public.eth_users(supabase_user_id);
CREATE INDEX IF NOT EXISTS idx_eth_users_active ON public.eth_users(is_active);

-- Memberships
CREATE INDEX IF NOT EXISTS idx_eth_uc_user ON public.eth_user_companies(user_id);
CREATE INDEX IF NOT EXISTS idx_eth_uc_company ON public.eth_user_companies(company_id);
CREATE INDEX IF NOT EXISTS idx_eth_ug_user ON public.eth_user_groups(user_id);
CREATE INDEX IF NOT EXISTS idx_eth_ug_group ON public.eth_user_groups(group_id);

-- Roles
CREATE INDEX IF NOT EXISTS idx_eth_ur_user ON public.eth_user_roles(user_id);
CREATE INDEX IF NOT EXISTS idx_eth_ur_role ON public.eth_user_roles(role_id);
CREATE INDEX IF NOT EXISTS idx_eth_rp_role ON public.eth_role_permissions(role_id);

-- Permissions
CREATE INDEX IF NOT EXISTS idx_eth_perms_user ON public.eth_permissions(user_id);

-- Audit
CREATE INDEX IF NOT EXISTS idx_eth_audit_actor ON public.eth_audit_events(actor_user_id);
CREATE INDEX IF NOT EXISTS idx_eth_audit_company ON public.eth_audit_events(company_id);
CREATE INDEX IF NOT EXISTS idx_eth_audit_action ON public.eth_audit_events(action);
CREATE INDEX IF NOT EXISTS idx_eth_audit_entity ON public.eth_audit_events(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_eth_audit_created ON public.eth_audit_events(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_eth_audit_type ON public.eth_audit_events(event_type);

-- Settings
CREATE INDEX IF NOT EXISTS idx_eth_settings_scope ON public.eth_settings(scope_type, scope_id);
CREATE INDEX IF NOT EXISTS idx_eth_settings_key ON public.eth_settings(key);

-- Feature flags
CREATE INDEX IF NOT EXISTS idx_eth_ff_key ON public.eth_feature_flags(flag_key);

-- ═══════════════════════════════════════════════════════════════════════════════
-- 8. UPDATED_AT TRIGGERS
-- ═══════════════════════════════════════════════════════════════════════════════

DO $$ 
DECLARE
    tbl TEXT;
BEGIN
    FOREACH tbl IN ARRAY ARRAY[
        'eth_groups', 'eth_companies', 'eth_users', 'eth_roles',
        'eth_settings', 'eth_feature_flags'
    ] LOOP
        EXECUTE format(
            'DROP TRIGGER IF EXISTS tr_set_updated_at ON public.%I; '
            'CREATE TRIGGER tr_set_updated_at BEFORE UPDATE ON public.%I '
            'FOR EACH ROW EXECUTE FUNCTION public.fn_set_updated_at();',
            tbl, tbl
        );
    END LOOP;
END $$;

-- ═══════════════════════════════════════════════════════════════════════════════
-- 9. RLS HELPER FUNCTIONS
-- ═══════════════════════════════════════════════════════════════════════════════

-- 9.1 Resolve current INTERNAL user id from Supabase auth.uid()
CREATE OR REPLACE FUNCTION public.eth_current_user_id()
RETURNS UUID AS $$
    SELECT id FROM public.eth_users 
    WHERE supabase_user_id = auth.uid() 
    LIMIT 1;
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- 9.2 Check if current user has access to a company
CREATE OR REPLACE FUNCTION public.eth_user_has_company_access(target_company_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
    v_user_id UUID;
    v_level   INTEGER;
BEGIN
    SELECT id, security_level INTO v_user_id, v_level
    FROM public.eth_users 
    WHERE supabase_user_id = auth.uid();

    IF v_user_id IS NULL THEN RETURN false; END IF;

    -- Super-admin bypasses
    IF v_level >= 9 THEN RETURN true; END IF;

    -- Direct membership
    IF EXISTS (
        SELECT 1 FROM public.eth_user_companies 
        WHERE user_id = v_user_id AND company_id = target_company_id AND is_active = true
    ) THEN RETURN true; END IF;

    -- Group-based membership
    IF EXISTS (
        SELECT 1 FROM public.eth_user_groups ug
        JOIN public.eth_companies c ON c.group_id = ug.group_id
        WHERE ug.user_id = v_user_id AND c.id = target_company_id AND ug.is_active = true
    ) THEN RETURN true; END IF;

    RETURN false;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- 9.3 Get current user security level
CREATE OR REPLACE FUNCTION public.eth_user_security_level()
RETURNS INTEGER AS $$
    SELECT COALESCE(
        (SELECT security_level FROM public.eth_users WHERE supabase_user_id = auth.uid()),
        0
    );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- 9.4 Auth handshake: sync Supabase auth user → eth_users
CREATE OR REPLACE FUNCTION public.eth_sync_my_profile(p_sec_level INT DEFAULT 1)
RETURNS UUID AS $$
DECLARE
    v_supa_id UUID := auth.uid();
    v_email TEXT := auth.jwt() ->> 'email';
    v_full_name TEXT := auth.jwt() ->> 'full_name';
    v_internal_id UUID;
BEGIN
    IF v_supa_id IS NULL THEN
        RAISE EXCEPTION 'No active JWT identity detected.';
    END IF;

    INSERT INTO public.eth_users (supabase_user_id, email, full_name, security_level, is_active)
    VALUES (v_supa_id, v_email, COALESCE(v_full_name, v_email), p_sec_level, true)
    ON CONFLICT (email) DO UPDATE SET 
        supabase_user_id = EXCLUDED.supabase_user_id,
        security_level = GREATEST(public.eth_users.security_level, EXCLUDED.security_level),
        updated_at = NOW()
    RETURNING id INTO v_internal_id;

    RETURN v_internal_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ═══════════════════════════════════════════════════════════════════════════════
-- 10. RLS POLICIES — FOUNDATION TABLES
-- ═══════════════════════════════════════════════════════════════════════════════

-- Enable RLS on all foundation tables
ALTER TABLE public.eth_companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eth_user_companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eth_user_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eth_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eth_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eth_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eth_audit_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eth_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eth_feature_flags ENABLE ROW LEVEL SECURITY;

-- ── eth_users: users can see themselves; super-admin sees all ──
DROP POLICY IF EXISTS "users_self_read" ON public.eth_users;
CREATE POLICY "users_self_read" ON public.eth_users
FOR SELECT USING (
    supabase_user_id = auth.uid()
    OR eth_user_security_level() >= 9
    OR id IN (
        -- Users in same company
        SELECT uc2.user_id FROM public.eth_user_companies uc1
        JOIN public.eth_user_companies uc2 ON uc1.company_id = uc2.company_id
        WHERE uc1.user_id = eth_current_user_id()
    )
);

DROP POLICY IF EXISTS "users_self_update" ON public.eth_users;
CREATE POLICY "users_self_update" ON public.eth_users
FOR UPDATE USING (
    supabase_user_id = auth.uid()
    OR eth_user_security_level() >= 9
);

-- ── eth_companies: company isolation ──
DROP POLICY IF EXISTS "company_access" ON public.eth_companies;
CREATE POLICY "company_access" ON public.eth_companies
FOR SELECT USING (
    eth_user_has_company_access(id)
);

DROP POLICY IF EXISTS "company_admin_write" ON public.eth_companies;
CREATE POLICY "company_admin_write" ON public.eth_companies
FOR ALL USING (
    eth_user_security_level() >= 7
    AND eth_user_has_company_access(id)
);

-- ── eth_user_companies: see own memberships + same-company colleagues ──
DROP POLICY IF EXISTS "membership_access" ON public.eth_user_companies;
CREATE POLICY "membership_access" ON public.eth_user_companies
FOR SELECT USING (
    user_id = eth_current_user_id()
    OR eth_user_has_company_access(company_id)
);

DROP POLICY IF EXISTS "membership_admin_write" ON public.eth_user_companies;
CREATE POLICY "membership_admin_write" ON public.eth_user_companies
FOR ALL USING (
    eth_user_security_level() >= 7
    AND eth_user_has_company_access(company_id)
);

-- ── eth_user_groups: see own group memberships ──
DROP POLICY IF EXISTS "group_membership_access" ON public.eth_user_groups;
CREATE POLICY "group_membership_access" ON public.eth_user_groups
FOR SELECT USING (
    user_id = eth_current_user_id()
    OR eth_user_security_level() >= 9
);

-- ── eth_roles: visible to all authenticated ──
DROP POLICY IF EXISTS "roles_read" ON public.eth_roles;
CREATE POLICY "roles_read" ON public.eth_roles
FOR SELECT USING (true);

DROP POLICY IF EXISTS "roles_admin_write" ON public.eth_roles;
CREATE POLICY "roles_admin_write" ON public.eth_roles
FOR ALL USING (eth_user_security_level() >= 9);

-- ── eth_permissions: own permissions or admin ──
DROP POLICY IF EXISTS "permissions_access" ON public.eth_permissions;
CREATE POLICY "permissions_access" ON public.eth_permissions
FOR SELECT USING (
    user_id = eth_current_user_id()
    OR eth_user_security_level() >= 7
);

-- ── eth_audit_events: company-scoped or super-admin ──
DROP POLICY IF EXISTS "audit_access" ON public.eth_audit_events;
CREATE POLICY "audit_access" ON public.eth_audit_events
FOR SELECT USING (
    eth_user_security_level() >= 7
    AND (
        company_id IS NULL
        OR eth_user_has_company_access(company_id)
    )
);

DROP POLICY IF EXISTS "audit_insert" ON public.eth_audit_events;
CREATE POLICY "audit_insert" ON public.eth_audit_events
FOR INSERT WITH CHECK (true);  -- Any authenticated user can create audit entries

-- ── eth_settings: scope-based access ──
DROP POLICY IF EXISTS "settings_access" ON public.eth_settings;
CREATE POLICY "settings_access" ON public.eth_settings
FOR SELECT USING (
    scope_type = 'GLOBAL'
    OR (scope_type = 'USER' AND scope_id = eth_current_user_id()::TEXT)
    OR (scope_type = 'COMPANY' AND eth_user_has_company_access(scope_id::UUID))
    OR eth_user_security_level() >= 7
);

DROP POLICY IF EXISTS "settings_admin_write" ON public.eth_settings;
CREATE POLICY "settings_admin_write" ON public.eth_settings
FOR ALL USING (
    eth_user_security_level() >= 7
);

-- ── eth_feature_flags: readable by all, writable by super-admin ──
DROP POLICY IF EXISTS "ff_read" ON public.eth_feature_flags;
CREATE POLICY "ff_read" ON public.eth_feature_flags
FOR SELECT USING (true);

DROP POLICY IF EXISTS "ff_admin_write" ON public.eth_feature_flags;
CREATE POLICY "ff_admin_write" ON public.eth_feature_flags
FOR ALL USING (eth_user_security_level() >= 9);

-- ═══════════════════════════════════════════════════════════════════════════════
-- 11. SEED: DEFAULT ROLES
-- ═══════════════════════════════════════════════════════════════════════════════

INSERT INTO public.eth_roles (name, description, scope, security_level_required) VALUES
    ('SuperAdmin', 'Full system access — all companies, all actions', 'GLOBAL', 9),
    ('Admin',      'Company administrator — full CRUD + user management', 'COMPANY', 7),
    ('Manager',    'Module manager — CRUD + approvals within scope', 'COMPANY', 5),
    ('Operator',   'Day-to-day operations — create + edit', 'COMPANY', 4),
    ('Viewer',     'Read-only access to assigned modules', 'COMPANY', 1),
    ('Auditor',    'Read-only + audit log access', 'GLOBAL', 6)
ON CONFLICT (name) DO NOTHING;

-- Default permissions for each role
DO $$
DECLARE
    v_role_id UUID;
    v_modules TEXT[] := ARRAY['dashboard','treasury','banks','kanban','settings','reports','masters','chat'];
    v_module TEXT;
BEGIN
    -- SuperAdmin: everything
    SELECT id INTO v_role_id FROM public.eth_roles WHERE name = 'SuperAdmin';
    IF v_role_id IS NOT NULL THEN
        FOREACH v_module IN ARRAY v_modules LOOP
            INSERT INTO public.eth_role_permissions (role_id, module, action, is_allowed)
            VALUES 
                (v_role_id, v_module, 'view', true),
                (v_role_id, v_module, 'create', true),
                (v_role_id, v_module, 'edit', true),
                (v_role_id, v_module, 'delete', true),
                (v_role_id, v_module, 'approve', true),
                (v_role_id, v_module, 'audit', true),
                (v_role_id, v_module, 'admin', true)
            ON CONFLICT (role_id, module, action) DO NOTHING;
        END LOOP;
    END IF;

    -- Admin: all except admin
    SELECT id INTO v_role_id FROM public.eth_roles WHERE name = 'Admin';
    IF v_role_id IS NOT NULL THEN
        FOREACH v_module IN ARRAY v_modules LOOP
            INSERT INTO public.eth_role_permissions (role_id, module, action, is_allowed)
            VALUES 
                (v_role_id, v_module, 'view', true),
                (v_role_id, v_module, 'create', true),
                (v_role_id, v_module, 'edit', true),
                (v_role_id, v_module, 'delete', true),
                (v_role_id, v_module, 'approve', true),
                (v_role_id, v_module, 'audit', true)
            ON CONFLICT (role_id, module, action) DO NOTHING;
        END LOOP;
    END IF;

    -- Viewer: view only
    SELECT id INTO v_role_id FROM public.eth_roles WHERE name = 'Viewer';
    IF v_role_id IS NOT NULL THEN
        FOREACH v_module IN ARRAY v_modules LOOP
            INSERT INTO public.eth_role_permissions (role_id, module, action, is_allowed)
            VALUES (v_role_id, v_module, 'view', true)
            ON CONFLICT (role_id, module, action) DO NOTHING;
        END LOOP;
    END IF;
END $$;

COMMIT;

-- ═══════════════════════════════════════════════════════════════════════════════
-- POST-COMMIT VERIFICATION
-- ═══════════════════════════════════════════════════════════════════════════════
-- Run these SELECT queries to verify the migration:
-- SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename LIKE 'eth_%' ORDER BY tablename;
-- SELECT proname FROM pg_proc WHERE proname LIKE 'eth_%';
-- SELECT tablename, policyname FROM pg_policies WHERE schemaname = 'public' AND tablename LIKE 'eth_%';
