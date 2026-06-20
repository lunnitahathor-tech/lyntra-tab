-- Migration: 20260316_advanced_recommendations.sql
-- Description: Hardening recommendation domain for prescriptive intelligence (V5.2)

-- 1. Create Enums for Lifecycle status if not exists
DO $$ BEGIN
    CREATE TYPE recommendation_v2_status AS ENUM (
        'pending', 'accepted', 'accepted_with_mod', 'dismissed', 
        'resolved', 'superseded', 'blocked_by_policy', 'snoozed', 'escalated'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 2. Extend/Create Recommendations Table
CREATE TABLE IF NOT EXISTS brain_operational_recommendations_v2 (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    assessment_id UUID REFERENCES brain_impact_assessments(id),
    domain VARCHAR(50) NOT NULL,
    recommendation_type VARCHAR(50) NOT NULL,
    priority_band VARCHAR(20) NOT NULL,
    priority_score JSONB, -- Stores breakdown of factors
    title TEXT NOT NULL,
    description TEXT,
    rationale JSONB NOT NULL,
    action_payload JSONB,
    recommended_owner_id UUID REFERENCES users(id),
    recommended_playbook_id UUID,
    status recommendation_v2_status NOT NULL DEFAULT 'pending',
    review_required BOOLEAN DEFAULT FALSE,
    policy_gate_result JSONB,
    expires_at TIMESTAMPTZ,
    superseded_by UUID REFERENCES brain_operational_recommendations_v2(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Signal Tracking Table
CREATE TABLE IF NOT EXISTS brain_recommendation_signals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recommendation_id UUID NOT NULL REFERENCES brain_operational_recommendations_v2(id) ON DELETE CASCADE,
    signal_key VARCHAR(100) NOT NULL,
    signal_type VARCHAR(20) NOT NULL,
    weight FLOAT NOT NULL,
    payload JSONB,
    occurred_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Decision Log (Audit)
CREATE TABLE IF NOT EXISTS brain_recommendation_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recommendation_id UUID NOT NULL REFERENCES brain_operational_recommendations_v2(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id),
    decision recommendation_v2_status NOT NULL,
    correction_notes TEXT,
    outcome_payload JSONB,
    decided_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. RLS Policies
ALTER TABLE brain_operational_recommendations_v2 ENABLE ROW LEVEL SECURITY;
ALTER TABLE brain_recommendation_signals ENABLE ROW LEVEL SECURITY;
ALTER TABLE brain_recommendation_reviews ENABLE ROW LEVEL SECURITY;

-- Basic Tenant Isolation
CREATE POLICY tenant_isolation_rec_v2 ON brain_operational_recommendations_v2
    FOR ALL USING (company_id = auth.uid_company_id());

CREATE POLICY tenant_isolation_signals ON brain_recommendation_signals
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM brain_operational_recommendations_v2 r 
            WHERE r.id = recommendation_id AND r.company_id = auth.uid_company_id()
        )
    );

-- 6. Indices
CREATE INDEX IF NOT EXISTS idx_rec_v2_company ON brain_operational_recommendations_v2(company_id);
CREATE INDEX IF NOT EXISTS idx_rec_v2_status ON brain_operational_recommendations_v2(status, priority_band);
CREATE INDEX IF NOT EXISTS idx_rec_v2_assessment ON brain_operational_recommendations_v2(assessment_id);
CREATE INDEX IF NOT EXISTS idx_rec_v2_expires ON brain_operational_recommendations_v2(expires_at) WHERE status = 'pending';
