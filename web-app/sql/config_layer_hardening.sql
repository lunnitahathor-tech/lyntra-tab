-- =============================================================================
-- LYNTRA OS — CONFIGURATION LAYER HARDENING (CHAT 3A - REFINED)
-- =============================================================================
-- Establishes the 'config' schema for Parameter Engine & Dynamic Catalogs.
-- Strict Registry Model: No assignments without definitions.
-- =============================================================================

BEGIN;

-- ═══════════════════════════════════════════════════════════════════════════════
-- 1. SCHEMA & AUDIT TRAIL
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE SCHEMA IF NOT EXISTS config;

-- 1.1 Dedicated Configuration Audit Table
CREATE TABLE IF NOT EXISTS config.config_change_audit (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_type     TEXT NOT NULL,          -- 'definition', 'assignment', 'catalog'
    entity_id       UUID NOT NULL,
    change_type     TEXT NOT NULL,          -- 'CREATE', 'UPDATE', 'DELETE'
    namespace       TEXT,
    key             TEXT,
    before_json     JSONB,
    after_json      JSONB,
    changed_by      UUID REFERENCES public.eth_users(id),
    changed_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    reason          TEXT,
    correlation_id  TEXT,
    metadata        JSONB DEFAULT '{}'
);

-- ═══════════════════════════════════════════════════════════════════════════════
-- 2. SETTINGS REGISTRY (DEFINITIONS)
-- ═══════════════════════════════════════════════════════════════════════════════

-- 2.1 Setting Definitions (The Canonical Registry)
CREATE TABLE IF NOT EXISTS config.setting_definitions (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    key             TEXT NOT NULL,
    namespace       TEXT NOT NULL DEFAULT 'core', -- 'treasury', 'payments', 'risk', etc.
    module_code     TEXT,                         -- 'recon', 'forecast', 'matching'
    description     TEXT,
    value_type      TEXT NOT NULL CHECK (value_type IN ('string', 'number', 'boolean', 'json', 'array')),
    json_schema     JSONB DEFAULT '{}',           -- Mandatory validation for complex types
    default_value   JSONB NOT NULL,
    allowed_scopes  TEXT[] NOT NULL DEFAULT '{GLOBAL,GROUP,COMPANY,MODULE,USER}',
    is_sensitive    BOOLEAN NOT NULL DEFAULT false,
    is_overrideable BOOLEAN NOT NULL DEFAULT true,
    edit_policy     TEXT NOT NULL DEFAULT 'ADMIN_ONLY' 
                    CHECK (edit_policy IN ('GOVERNANCE_ONLY', 'ADMIN_ONLY', 'MANAGER_ONLY', 'SELF')),
    status          TEXT NOT NULL DEFAULT 'ACTIVE' 
                    CHECK (status IN ('ACTIVE', 'DEPRECATED', 'DELETED')),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(namespace, key)
);

-- ═══════════════════════════════════════════════════════════════════════════════
-- 3. SETTINGS ASSIGNMENTS (VALUES)
-- ═══════════════════════════════════════════════════════════════════════════════

-- 3.1 Setting Assignments (Strictly linked to definitions)
CREATE TABLE IF NOT EXISTS config.setting_assignments (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    definition_id   UUID NOT NULL REFERENCES config.setting_definitions(id) ON DELETE CASCADE,
    scope_type      TEXT NOT NULL CHECK (scope_type IN ('GLOBAL', 'GROUP', 'COMPANY', 'MODULE', 'USER')),
    group_id        UUID,                   -- REFERENCES eth_groups(id)
    company_id      UUID,                   -- REFERENCES eth_companies(id)
    module_code     TEXT,                   -- Used if scope is MODULE
    user_id         UUID,                   -- REFERENCES eth_users(id)
    assigned_value  JSONB NOT NULL,
    is_enabled      BOOLEAN NOT NULL DEFAULT true,
    version         INTEGER NOT NULL DEFAULT 1,
    valid_from      TIMESTAMPTZ,
    valid_to        TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(definition_id, scope_type, group_id, company_id, module_code, user_id)
);

-- ═══════════════════════════════════════════════════════════════════════════════
-- 4. FUNCTIONAL CATALOGS (Dynamic Enums)
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS config.functional_catalogs (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code            TEXT NOT NULL UNIQUE,   -- 'RECON_STATUS', 'PAYMENT_TYPE'
    namespace       TEXT NOT NULL DEFAULT 'core',
    description     TEXT,
    scope_type      TEXT NOT NULL DEFAULT 'GLOBAL' CHECK (scope_type IN ('GLOBAL', 'GROUP', 'COMPANY')),
    module_code     TEXT,
    owner_type      TEXT NOT NULL DEFAULT 'SYSTEM' CHECK (owner_type IN ('SYSTEM', 'GOVERNANCE', 'USER')),
    status          TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'DEPRECATED')),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS config.functional_catalog_entries (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    catalog_id      UUID NOT NULL REFERENCES config.functional_catalogs(id) ON DELETE CASCADE,
    code            TEXT NOT NULL,          -- 'PENDING', 'APPROVED'
    label           TEXT NOT NULL,          -- 'Pendiente', 'Aprobado'
    description     TEXT,
    sort_order      INTEGER NOT NULL DEFAULT 0,
    metadata_json   JSONB DEFAULT '{}',
    color_token     TEXT,
    icon_token      TEXT,
    is_default      BOOLEAN NOT NULL DEFAULT false,
    status          TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE', 'DEPRECATED')),
    effective_from  TIMESTAMPTZ,
    effective_to    TIMESTAMPTZ,
    UNIQUE(catalog_id, code)
);

-- ═══════════════════════════════════════════════════════════════════════════════
-- 5. AUDIT TRIGGERS (SPECIALIZED)
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE OR REPLACE FUNCTION config.fn_audit_config_change()
RETURNS TRIGGER AS $$
DECLARE
    v_user_id UUID;
    v_key TEXT;
    v_namespace TEXT;
BEGIN
    -- Attempt to get key/namespace from definitions if available
    IF TG_TABLE_NAME = 'setting_assignments' THEN
        SELECT key, namespace INTO v_key, v_namespace FROM config.setting_definitions WHERE id = NEW.definition_id;
    ELSIF TG_TABLE_NAME = 'setting_definitions' THEN
        v_key := NEW.key;
        v_namespace := NEW.namespace;
    END IF;

    INSERT INTO config.config_change_audit (
        entity_type, entity_id, change_type, namespace, key,
        before_json, after_json, changed_by
    ) VALUES (
        TG_TABLE_NAME, 
        NEW.id, 
        TG_OP, 
        v_namespace, 
        v_key,
        CASE WHEN TG_OP = 'UPDATE' THEN row_to_json(OLD) ELSE NULL END,
        CASE WHEN TG_OP <> 'DELETE' THEN row_to_json(NEW) ELSE NULL END,
        public.eth_current_user_id()
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tr_audit_definitions
AFTER INSERT OR UPDATE OR DELETE ON config.setting_definitions
FOR EACH ROW EXECUTE FUNCTION config.fn_audit_config_change();

CREATE TRIGGER tr_audit_assignments
AFTER INSERT OR UPDATE OR DELETE ON config.setting_assignments
FOR EACH ROW EXECUTE FUNCTION config.fn_audit_config_change();

-- ═══════════════════════════════════════════════════════════════════════════════
-- 6. RLS POLICIES (REFINED)
-- ═══════════════════════════════════════════════════════════════════════════════

ALTER TABLE config.setting_definitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE config.setting_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE config.functional_catalogs ENABLE ROW LEVEL SECURITY;
ALTER TABLE config.functional_catalog_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE config.config_change_audit ENABLE ROW LEVEL SECURITY;

-- 6.1 Definitions
-- Visible to all; Edit Restricted to SuperAdmin (Level 9)
CREATE POLICY "def_read" ON config.setting_definitions FOR SELECT USING (true);
CREATE POLICY "def_write" ON config.setting_definitions FOR ALL USING (public.eth_user_security_level() >= 9);

-- 6.2 Assignments (SENSITIVITY AWARE)
-- Non-sensitive or High-Level roles can read
CREATE POLICY "assign_read" ON config.setting_assignments FOR SELECT USING (
    (
        NOT EXISTS (SELECT 1 FROM config.setting_definitions d WHERE d.id = definition_id AND d.is_sensitive = true)
        OR public.eth_user_security_level() >= 7
    )
    AND (
        scope_type = 'GLOBAL'
        OR (scope_type = 'COMPANY' AND public.eth_user_has_company_access(company_id))
        OR (scope_type = 'USER' AND user_id = public.eth_current_user_id())
        OR public.eth_user_security_level() >= 7
    )
);

-- Writing assignments: Restricted to Admin+ (Level 7)
CREATE POLICY "assign_write" ON config.setting_assignments FOR ALL USING (
    public.eth_user_security_level() >= 7
);

-- 6.3 Catalogs & Audit
CREATE POLICY "catalog_all_read" ON config.functional_catalogs FOR SELECT USING (true);
CREATE POLICY "entry_all_read" ON config.functional_catalog_entries FOR SELECT USING (true);
CREATE POLICY "audit_restricted_read" ON config.config_change_audit FOR SELECT USING (public.eth_user_security_level() >= 7);

COMMIT;
