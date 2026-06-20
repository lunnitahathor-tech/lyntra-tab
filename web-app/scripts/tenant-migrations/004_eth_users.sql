-- ============================================================================
-- CLIENT TENANT MIGRATION — 004: eth_users
-- Run this in YOUR Supabase project AFTER 003_brain_policy_validations.sql
-- Links to Supabase Auth — auth.users must exist first.
-- ============================================================================

CREATE TABLE IF NOT EXISTS eth_users (
    id              uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,

    -- Identity
    full_name       text,
    email           text UNIQUE,
    avatar_url      text,

    -- Access control
    security_level  integer NOT NULL DEFAULT 1      -- 1-9; 9 = SuperAdmin
                    CHECK (security_level BETWEEN 1 AND 9),

    -- Governance roles and permissions stored as JSONB
    -- Example:
    -- {
    --   "governance_roles": ["Proposer", "Approver"],
    --   "modules": ["treasury", "brain", "compliance"],
    --   "can_export": true
    -- }
    powers          jsonb NOT NULL DEFAULT '{}',

    -- Status
    is_active       boolean NOT NULL DEFAULT true,
    last_login_at   timestamptz,

    created_at      timestamptz NOT NULL DEFAULT now(),
    updated_at      timestamptz NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_eth_users_email          ON eth_users (email);
CREATE INDEX IF NOT EXISTS idx_eth_users_security_level ON eth_users (security_level);
CREATE INDEX IF NOT EXISTS idx_eth_users_is_active      ON eth_users (is_active);

-- Index for querying governance roles within powers JSONB
CREATE INDEX IF NOT EXISTS idx_eth_users_powers_gin ON eth_users USING GIN (powers);

-- Auto-update trigger
DROP TRIGGER IF EXISTS trg_eth_users_updated_at ON eth_users;
CREATE TRIGGER trg_eth_users_updated_at
    BEFORE UPDATE ON eth_users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- RLS
ALTER TABLE eth_users ENABLE ROW LEVEL SECURITY;

-- Users can read their own row
CREATE POLICY "eth_users_self_read" ON eth_users
    FOR SELECT TO authenticated
    USING (auth.uid() = id);

-- SuperAdmins (security_level >= 9) can read all
CREATE POLICY "eth_users_superadmin_read" ON eth_users
    FOR SELECT TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM eth_users u
            WHERE u.id = auth.uid() AND u.security_level >= 9
        )
    );

-- Service role has full access (for admin operations)
CREATE POLICY "eth_users_service_all" ON eth_users
    FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Users can update their own non-sensitive fields
CREATE POLICY "eth_users_self_update" ON eth_users
    FOR UPDATE TO authenticated
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

COMMENT ON TABLE eth_users IS
    'Lyntra user profiles linked to Supabase Auth. Stores governance roles and access levels.';

COMMENT ON COLUMN eth_users.powers IS
    'JSONB object containing governance_roles (array), accessible modules, and feature flags. '
    'governance_roles valid values: Proposer | Approver | DeployOperator | Auditor | Viewer';

COMMENT ON COLUMN eth_users.security_level IS
    '1 = Viewer, 5 = Manager, 7 = Admin, 9 = SuperAdmin. Controls global access gates.';
