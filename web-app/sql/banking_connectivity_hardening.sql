-- ═══════════════════════════════════════════════════════════════════════════════
-- LYNTRA OS · BANKING CONNECTIVITY & INGESTION HARDENING
-- Block: Connections / Statements / Sync Health
-- ═══════════════════════════════════════════════════════════════════════════════

-- 1. CREATE CORE BANKING DOMAIN TABLES (IF NOT EXIST)
CREATE TABLE IF NOT EXISTS bank_connections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES eth_companies(id),
    provider VARCHAR NOT NULL,
    external_connection_id VARCHAR,
    friendly_name VARCHAR NOT NULL,
    institution_id VARCHAR NOT NULL,
    institution_name VARCHAR NOT NULL,
    status VARCHAR DEFAULT 'ACTIVE',
    health VARCHAR DEFAULT 'HEALTHY',
    last_successful_sync TIMESTAMPTZ,
    last_sync_attempt TIMESTAMPTZ,
    last_error_code VARCHAR,
    last_error_message TEXT,
    consecutive_failures INT DEFAULT 0,
    credentials_key VARCHAR,
    metadata JSONB,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),
    created_by UUID,
    deleted_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS bank_sync_runs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES eth_companies(id),
    connection_id UUID NOT NULL REFERENCES bank_connections(id),
    started_at TIMESTAMPTZ DEFAULT now(),
    completed_at TIMESTAMPTZ,
    status VARCHAR NOT NULL, -- RUNNING, COMPLETED, FAILED
    movements_ingested INT DEFAULT 0,
    movements_duplicated INT DEFAULT 0,
    error_log TEXT,
    metadata JSONB
);

-- 2. ENABLE RLS
ALTER TABLE bank_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE bank_sync_runs ENABLE ROW LEVEL SECURITY;

-- 3. POLICIES
CREATE POLICY "Users can only see connections of their companies"
ON bank_connections FOR SELECT
USING (company_id IN (SELECT company_id FROM eth_memberships WHERE user_id = auth.uid()));

CREATE POLICY "Users can only see sync runs of their companies"
ON bank_sync_runs FOR SELECT
USING (company_id IN (SELECT company_id FROM eth_memberships WHERE user_id = auth.uid()));

-- 4. INDICES
-- Optimize deduplication and tracking
CREATE INDEX IF NOT EXISTS idx_bank_conns_company ON bank_connections (company_id);
CREATE INDEX IF NOT EXISTS idx_bank_syncs_conn_date ON bank_sync_runs (connection_id, started_at DESC);

-- 5. FUNCTIONAL CONSTRAINTS
ALTER TABLE bank_connections ADD CONSTRAINT check_conn_status CHECK (status IN ('ACTIVE', 'DEGRADED', 'ERROR', 'REAUTH_REQUIRED', 'DISCONNECTED'));
ALTER TABLE bank_connections ADD CONSTRAINT check_conn_health CHECK (health IN ('HEALTHY', 'WARNING', 'CRITICAL', 'STALE'));
