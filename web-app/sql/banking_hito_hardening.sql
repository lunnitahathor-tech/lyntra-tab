-- ═══════════════════════════════════════════════════════════════════════════════
-- LYNTRA OS · BANKING HITO HARDENING (HITO-LYNTRA-BANKING-001)
-- Block: Traceability / Raw vs Normalized / Balance Snapshots
-- ═══════════════════════════════════════════════════════════════════════════════

-- 1. IMPORT BATCHES (Header for every ingestion session)
CREATE TABLE IF NOT EXISTS bank_import_batches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES eth_companies(id),
    connection_id UUID REFERENCES bank_connections(id),
    source_type VARCHAR NOT NULL, -- 'FILE_UPLOAD', 'API_SYNC', 'MANUAL'
    filename VARCHAR,
    file_size INT,
    status VARCHAR DEFAULT 'PENDING', -- 'PENDING', 'PROCESSING', 'COMPLETED', 'FAILED'
    record_count INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT now(),
    created_by UUID,
    metadata JSONB
);

-- 2. RAW RECORDS (JSON exactly as received from provider)
CREATE TABLE IF NOT EXISTS bank_raw_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES eth_companies(id),
    import_batch_id UUID NOT NULL REFERENCES bank_import_batches(id),
    external_id VARCHAR, -- Original tx ID from bank
    raw_payload JSONB NOT NULL,
    fingerprint VARCHAR, -- For early deduplication
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. BALANCE SNAPSHOTS (Point-in-time account position)
CREATE TABLE IF NOT EXISTS bank_balance_snapshots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES eth_companies(id),
    bank_account_id UUID NOT NULL REFERENCES bank_accounts(id),
    sync_run_id UUID REFERENCES bank_sync_runs(id),
    balance_date TIMESTAMPTZ NOT NULL,
    amount NUMERIC(20, 2) NOT NULL,
    currency VARCHAR(3) NOT NULL,
    balance_type VARCHAR DEFAULT 'BOOKING', -- 'BOOKING', 'AVAILABLE', 'INTERIM'
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 4. RECONCILIATION AUDIT (Explicit log of match events)
CREATE TABLE IF NOT EXISTS bank_reconciliation_audit (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES eth_companies(id),
    movement_id UUID NOT NULL REFERENCES bank_movements(id),
    candidate_id UUID, -- Optional link to forecast/invoice
    action VARCHAR NOT NULL, -- 'MATCHED', 'UNMATCHED', 'IGNORED', 'REJECTED'
    performed_by UUID,
    reason TEXT,
    confidence NUMERIC(5, 2),
    created_at TIMESTAMPTZ DEFAULT now(),
    metadata JSONB
);

-- 5. HARDEN BANK MOVEMENTS
-- Add traceability to batch and ensure absolute fingerprint unicity
ALTER TABLE bank_movements ADD COLUMN IF NOT EXISTS import_batch_id UUID REFERENCES bank_import_batches(id);

DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'idx_bank_movements_fingerprint_unique') THEN
        ALTER TABLE bank_movements ADD CONSTRAINT idx_bank_movements_fingerprint_unique UNIQUE (fingerprint);
    END IF;
END $$;

-- 6. ENABLE RLS
ALTER TABLE bank_import_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE bank_raw_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE bank_balance_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE bank_reconciliation_audit ENABLE ROW LEVEL SECURITY;

-- 7. POLICIES
CREATE POLICY "Users can only see batches of their companies" ON bank_import_batches
    FOR SELECT USING (company_id IN (SELECT company_id FROM eth_memberships WHERE user_id = auth.uid()));

CREATE POLICY "Users can only see raw records of their companies" ON bank_raw_records
    FOR SELECT USING (company_id IN (SELECT company_id FROM eth_memberships WHERE user_id = auth.uid()));

CREATE POLICY "Users can only see balance snapshots of their companies" ON bank_balance_snapshots
    FOR SELECT USING (company_id IN (SELECT company_id FROM eth_memberships WHERE user_id = auth.uid()));

CREATE POLICY "Users can only see reconciliation audit of their companies" ON bank_reconciliation_audit
    FOR SELECT USING (company_id IN (SELECT company_id FROM eth_memberships WHERE user_id = auth.uid()));

-- 8. PERFORMANCE INDICES
CREATE INDEX IF NOT EXISTS idx_raw_records_batch ON bank_raw_records (import_batch_id);
CREATE INDEX IF NOT EXISTS idx_balance_snapshots_account ON bank_balance_snapshots (bank_account_id, balance_date DESC);
CREATE INDEX IF NOT EXISTS idx_reconcil_audit_movement ON bank_reconciliation_audit (movement_id);
