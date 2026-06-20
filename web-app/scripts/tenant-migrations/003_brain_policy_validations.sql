-- ============================================================================
-- CLIENT TENANT MIGRATION — 003: brain_policy_validations
-- Run this in YOUR Supabase project AFTER 002_brain_policy_versions.sql
-- ============================================================================

CREATE TABLE IF NOT EXISTS brain_policy_validations (
    id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    version_id          uuid NOT NULL REFERENCES brain_policy_versions (id) ON DELETE CASCADE,

    -- Validation outcome
    is_valid            boolean NOT NULL DEFAULT false,
    readiness           text NOT NULL DEFAULT 'draft_only'
                        CHECK (readiness IN (
                            'draft_only',
                            'valid_for_review',
                            'valid_for_approval',
                            'valid_for_deployment',
                            'blocked'
                        )),

    -- Detailed result payload (errors, conflicts, reference checks, effect preview)
    result_payload      jsonb NOT NULL DEFAULT '{
        "errors": [],
        "conflicts": [],
        "reference_checks": [],
        "effect_preview": []
    }',

    -- Metadata
    validator_version   text NOT NULL DEFAULT '4.2D',
    validated_at        timestamptz NOT NULL DEFAULT now(),
    validated_by        text DEFAULT 'system'   -- "system" or user_id that triggered it
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_bpval_version_id  ON brain_policy_validations (version_id);
CREATE INDEX IF NOT EXISTS idx_bpval_readiness   ON brain_policy_validations (readiness);
CREATE INDEX IF NOT EXISTS idx_bpval_validated_at ON brain_policy_validations (validated_at DESC);

-- RLS
ALTER TABLE brain_policy_validations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "bpval_authenticated_read" ON brain_policy_validations
    FOR SELECT TO authenticated USING (true);

CREATE POLICY "bpval_service_all" ON brain_policy_validations
    FOR ALL TO service_role USING (true) WITH CHECK (true);

COMMENT ON TABLE brain_policy_validations IS
    'Immutable validation results for each policy version. One row per validation run.';
