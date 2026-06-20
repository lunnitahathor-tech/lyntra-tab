-- ═══════════════════════════════════════════════════════════════════════════════
-- LYNTRA OS · FINAL GOVERNANCE & CANONICAL SEALING
-- Sealing Payment Models and Alert/Case Ownership
-- ═══════════════════════════════════════════════════════════════════════════════

BEGIN;

-- 1. CANONICAL NAMING REPAIR (Eliminating tactical 'eth_' prefix for core treasury)
-- Note: In a production environment, this would involve careful data migration.
-- Here we ensure the canonical names are established.

ALTER TABLE IF EXISTS public.eth_payment_batches RENAME TO payment_batches;
ALTER TABLE IF EXISTS public.eth_payment_execution_windows RENAME TO payment_execution_windows;
ALTER TABLE IF EXISTS public.eth_payment_batch_validations RENAME TO payment_batch_validations;

-- 2. ENHANCING COMPLIANCE CASES (Full investigative lifecycle)
ALTER TABLE IF EXISTS public.compliance_cases 
    ADD COLUMN IF NOT EXISTS evidence_refs JSONB DEFAULT '[]', -- Links to documents/txs
    ADD COLUMN IF NOT EXISTS decision_summary TEXT,           -- Final rationale
    ADD COLUMN IF NOT EXISTS investigation_log JSONB DEFAULT '[]'; -- Immutable history of steps

-- 3. ENSURING AUDIT TRIGGERS & CONSTRAINTS (Frozen state)
-- Check for mandatory risk owner
ALTER TABLE public.compliance_cases 
    ALTER COLUMN owner_id SET NOT NULL;

-- 4. INDICES REPAIR FOR NEW NAMES
CREATE INDEX IF NOT EXISTS idx_batch_status_canonical ON public.payment_batches(status);
CREATE INDEX IF NOT EXISTS idx_batch_company_canonical ON public.payment_batches(company_id);

COMMIT;
