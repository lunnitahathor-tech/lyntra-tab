-- ============================================================================
-- CLIENT TENANT MIGRATION — 002: brain_policy_versions
-- Run this in YOUR Supabase project AFTER 001_brain_policy_registry.sql
-- ============================================================================

CREATE TABLE IF NOT EXISTS brain_policy_versions (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    registry_id     uuid NOT NULL REFERENCES brain_policy_registry (id) ON DELETE CASCADE,
    version_number  integer NOT NULL,

    -- The declarative policy document (JSON schema validated by Lyntra engine)
    policy_document jsonb NOT NULL DEFAULT '{}',

    status          text NOT NULL DEFAULT 'proposed'
                    CHECK (status IN ('proposed', 'approved', 'active', 'retired', 'simulated')),

    -- Authoring
    change_summary  text,
    created_by      uuid,           -- References eth_users.id
    approved_by     uuid,           -- References eth_users.id (SoD: must differ from created_by)
    approved_at     timestamptz,
    activated_at    timestamptz,

    -- Unique version per policy
    UNIQUE (registry_id, version_number),

    created_at      timestamptz NOT NULL DEFAULT now(),
    updated_at      timestamptz NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_bpv_registry_id ON brain_policy_versions (registry_id);
CREATE INDEX IF NOT EXISTS idx_bpv_status      ON brain_policy_versions (status);
CREATE INDEX IF NOT EXISTS idx_bpv_created_by  ON brain_policy_versions (created_by);

-- Auto-update trigger (reuses function from 001)
DROP TRIGGER IF EXISTS trg_bpv_updated_at ON brain_policy_versions;
CREATE TRIGGER trg_bpv_updated_at
    BEFORE UPDATE ON brain_policy_versions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- RLS
ALTER TABLE brain_policy_versions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "bpv_authenticated_read" ON brain_policy_versions
    FOR SELECT TO authenticated USING (true);

CREATE POLICY "bpv_service_all" ON brain_policy_versions
    FOR ALL TO service_role USING (true) WITH CHECK (true);

COMMENT ON TABLE brain_policy_versions IS
    'Versioned policy documents. Each registry entry can have multiple versions with full SoD enforcement.';
