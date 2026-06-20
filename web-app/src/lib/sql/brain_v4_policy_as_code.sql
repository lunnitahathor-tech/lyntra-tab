/*
  Lyntra Brain IA - Phase V4.2 - Policy-as-Code & Declarative Governance
  ----------------------------------------------------------------------
  Centralized registry and versioning system for operative policies.
*/

-- 1. Policy Registry (Central Index)
CREATE TABLE IF NOT EXISTS brain_policy_registry (
    id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
    policy_key TEXT NOT NULL UNIQUE,
    label TEXT NOT NULL,
    policy_type TEXT NOT NULL, -- visibility_policy, escalation_policy, etc.
    owner_scope UUID, -- brain_federated_scopes id
    status TEXT NOT NULL DEFAULT 'draft',
    current_version_id UUID,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Policy Versions (Immutable Snapshots)
CREATE TABLE IF NOT EXISTS brain_policy_versions (
    id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
    registry_id UUID REFERENCES brain_policy_registry(id) ON DELETE CASCADE,
    version_number INTEGER NOT NULL,
    policy_document JSONB NOT NULL, -- The declarative document
    schema_version TEXT NOT NULL DEFAULT '1.0',
    status TEXT NOT NULL DEFAULT 'draft', -- draft, proposed, validated, approved, active, retired
    change_summary TEXT,
    created_by UUID,
    approved_by UUID,
    approved_at TIMESTAMPTZ,
    activated_at TIMESTAMPTZ,
    retired_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(registry_id, version_number)
);

-- 3. Policy Deployments (Rollout Tracking)
CREATE TABLE IF NOT EXISTS brain_policy_deployments (
    id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
    version_id UUID REFERENCES brain_policy_versions(id) ON DELETE CASCADE,
    deployment_scope TEXT NOT NULL, -- group, company, unit, or specific IDs
    deployment_status TEXT NOT NULL DEFAULT 'pending', -- simulated, active, rolled_back
    dry_run_result JSONB,
    activated_by UUID,
    activated_at TIMESTAMPTZ,
    rolled_back_at TIMESTAMPTZ,
    rollback_of UUID REFERENCES brain_policy_deployments(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Policy Simulations (Impact Estimation)
CREATE TABLE IF NOT EXISTS brain_policy_simulations (
    id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
    version_id UUID REFERENCES brain_policy_versions(id) ON DELETE CASCADE,
    simulator_id UUID,
    simulation_context JSONB NOT NULL,
    result_summary JSONB NOT NULL, -- { impacted_resources: 12, conflicts: [], severity: 'low' }
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Policy Validations (Hardened Track)
CREATE TABLE IF NOT EXISTS brain_policy_validations (
    id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
    version_id UUID REFERENCES brain_policy_versions(id) ON DELETE CASCADE,
    is_valid BOOLEAN NOT NULL,
    readiness TEXT NOT NULL, -- draft_only, valid_for_review, etc.
    result_payload JSONB NOT NULL, -- { errors: [], conflicts: [], reference_checks: [], effect_preview: [] }
    validator_version TEXT NOT NULL DEFAULT '1.0',
    validated_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indices
CREATE INDEX idx_policy_registry_key ON brain_policy_registry(policy_key);
CREATE INDEX idx_policy_versions_registry ON brain_policy_versions(registry_id);
CREATE INDEX idx_policy_deployments_version ON brain_policy_deployments(version_id);
CREATE INDEX idx_policy_simulations_version ON brain_policy_simulations(version_id);
CREATE INDEX idx_policy_validations_version ON brain_policy_validations(version_id);

-- RLS
ALTER TABLE brain_policy_registry ENABLE ROW LEVEL SECURITY;
ALTER TABLE brain_policy_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE brain_policy_deployments ENABLE ROW LEVEL SECURITY;
ALTER TABLE brain_policy_simulations ENABLE ROW LEVEL SECURITY;
ALTER TABLE brain_policy_validations ENABLE ROW LEVEL SECURITY;

-- Governance Policies (Example: Admin only writes, others read)
CREATE POLICY "View policies" ON brain_policy_registry FOR SELECT USING (true);
CREATE POLICY "Manage policies" ON brain_policy_registry FOR ALL USING (
    EXISTS (SELECT 1 FROM auth.users WHERE id = auth.uid() AND (raw_app_meta_data->>'role')::text = 'admin')
);

CREATE POLICY "View versions" ON brain_policy_versions FOR SELECT USING (true);
CREATE POLICY "Manage versions" ON brain_policy_versions FOR ALL USING (
    EXISTS (SELECT 1 FROM auth.users WHERE id = auth.uid() AND (raw_app_meta_data->>'role')::text = 'admin')
);

CREATE POLICY "View validations" ON brain_policy_validations FOR SELECT USING (true);
CREATE POLICY "Manage validations" ON brain_policy_validations FOR ALL USING (
    EXISTS (SELECT 1 FROM auth.users WHERE id = auth.uid() AND (raw_app_meta_data->>'role')::text = 'admin')
);
