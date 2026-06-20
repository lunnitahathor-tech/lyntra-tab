-- ============================================================================
-- CLIENT TENANT MIGRATION — 001: brain_policy_registry
-- Run this in YOUR Supabase project (not Lyntra's database).
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS brain_policy_registry (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    policy_key      text UNIQUE NOT NULL,   -- Machine-readable key, e.g. "cash-concentration"
    label           text NOT NULL,          -- Human-readable name
    policy_type     text NOT NULL,          -- Category: "treasury" | "compliance" | "risk" | etc.
    status          text NOT NULL DEFAULT 'draft'
                    CHECK (status IN ('draft', 'active', 'retired', 'archived')),
    description     text,
    owner_id        uuid,                   -- References eth_users.id
    tags            text[] DEFAULT '{}',
    metadata        jsonb DEFAULT '{}',
    created_at      timestamptz NOT NULL DEFAULT now(),
    updated_at      timestamptz NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_bpr_policy_key  ON brain_policy_registry (policy_key);
CREATE INDEX IF NOT EXISTS idx_bpr_status      ON brain_policy_registry (status);
CREATE INDEX IF NOT EXISTS idx_bpr_policy_type ON brain_policy_registry (policy_type);

-- Auto-update trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_bpr_updated_at ON brain_policy_registry;
CREATE TRIGGER trg_bpr_updated_at
    BEFORE UPDATE ON brain_policy_registry
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- RLS
ALTER TABLE brain_policy_registry ENABLE ROW LEVEL SECURITY;

CREATE POLICY "bpr_authenticated_read" ON brain_policy_registry
    FOR SELECT TO authenticated USING (true);

CREATE POLICY "bpr_service_all" ON brain_policy_registry
    FOR ALL TO service_role USING (true) WITH CHECK (true);

COMMENT ON TABLE brain_policy_registry IS
    'Lyntra governance policy catalog. Each row represents a policy definition.';
