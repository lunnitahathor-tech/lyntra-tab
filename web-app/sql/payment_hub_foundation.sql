-- ═══════════════════════════════════════════════════════════════════════════════
-- LYNTRA OS · PAYMENT HUB FOUNDATION (PHASE 3)
-- ═══════════════════════════════════════════════════════════════════════════════

-- 1. PAYMENT BATCHES
CREATE TABLE IF NOT EXISTS payment_batches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL,
    name TEXT,
    description TEXT,
    status TEXT NOT NULL DEFAULT 'DRAFT',
    total_amount DECIMAL(20, 4) NOT NULL DEFAULT 0,
    currency TEXT NOT NULL DEFAULT 'EUR',
    execution_date DATE NOT NULL DEFAULT CURRENT_DATE,
    
    authorized_by UUID,
    authorized_at TIMESTAMPTZ,
    
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

-- 2. PAYMENT INSTRUCTIONS
CREATE TABLE IF NOT EXISTS payment_instructions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    batch_id UUID NOT NULL REFERENCES payment_batches(id) ON DELETE CASCADE,
    company_id UUID NOT NULL,
    status TEXT NOT NULL DEFAULT 'DRAFT',
    
    recipient_name TEXT NOT NULL,
    recipient_iban TEXT NOT NULL,
    recipient_bic TEXT,
    
    amount DECIMAL(20, 4) NOT NULL,
    currency TEXT NOT NULL,
    
    reference TEXT NOT NULL,
    remittance_info TEXT,
    
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

-- 3. PAYMENT AUTHORIZATIONS (AUDIT LOG)
CREATE TABLE IF NOT EXISTS payment_authorizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    batch_id UUID NOT NULL REFERENCES payment_batches(id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    action TEXT NOT NULL, -- APPROVE, REJECT
    timestamp TIMESTAMPTZ DEFAULT NOW(),
    signature_hash TEXT,
    comment TEXT
);

-- 4. SECURITY (RLS)
ALTER TABLE payment_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_instructions ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_authorizations ENABLE ROW LEVEL SECURITY;

-- 5. POLICIES
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'user_access_own_company_batches') THEN
        CREATE POLICY user_access_own_company_batches ON payment_batches
            FOR ALL USING (company_id IN (SELECT company_id FROM memberships WHERE user_id = auth.uid()));
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'user_access_own_company_instructions') THEN
        CREATE POLICY user_access_own_company_instructions ON payment_instructions
            FOR ALL USING (company_id IN (SELECT company_id FROM memberships WHERE user_id = auth.uid()));
    END IF;
END $$;

-- 6. INDICES
CREATE INDEX IF NOT EXISTS idx_payment_batches_company ON payment_batches(company_id);
CREATE INDEX IF NOT EXISTS idx_payment_batches_status ON payment_batches(status);
CREATE INDEX IF NOT EXISTS idx_payment_instructions_batch ON payment_instructions(batch_id);
