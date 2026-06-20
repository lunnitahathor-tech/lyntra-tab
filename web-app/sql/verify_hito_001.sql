-- ═══════════════════════════════════════════════════════════════════════════════
-- LYNTRA OS · VERIFICATION SCRIPT (HITO-LYNTRA-BANKING-001)
-- ═══════════════════════════════════════════════════════════════════════════════

-- 1. VERIFY TABLES EXIST
SELECT table_name FROM information_schema.tables 
WHERE table_name IN ('bank_connections', 'bank_sync_runs', 'bank_import_batches', 'bank_raw_records', 'bank_balance_snapshots', 'bank_reconciliation_audit');

-- 2. VERIFY RLS IS ENABLED
SELECT tablename, rowsecurity FROM pg_tables 
WHERE tablename IN ('bank_connections', 'bank_sync_runs', 'bank_import_batches', 'bank_raw_records', 'bank_balance_snapshots', 'bank_reconciliation_audit');

-- 3. VERIFY UNIQUE CONSTRAINT ON FINGERPRINT
SELECT conname, contype 
FROM pg_constraint 
WHERE conname = 'idx_bank_movements_fingerprint_unique';

-- 4. VERIFY COLUMNS ON MOVEMENTS
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'bank_movements' AND column_name IN ('import_batch_id', 'fingerprint', 'reconciled_status');

-- 5. TEST DATA ISOLATION (MANUAL VALIDATION REQUIRED)
-- Expectation: 
-- SELECT count(*) FROM bank_raw_records; 
-- Should return 0 results if run by a user without memberships, or only items belonging to their company_id.
