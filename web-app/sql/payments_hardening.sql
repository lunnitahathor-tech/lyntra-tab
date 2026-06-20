-- ═══════════════════════════════════════════════════════════════════════════════
-- LYNTRA OS · PAYMENTS & CONNECTIVITY SECURITY HARDENING
-- SCHEMA: public (Core Tables)
-- ═══════════════════════════════════════════════════════════════════════════════

-- 1. CONNECTIVITY PROFILES TABLE
CREATE TABLE IF NOT EXISTS eth_bank_connectivity_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES eth_companies(id),
    bank_name TEXT NOT NULL,
    protocol TEXT NOT NULL, -- 'SUPABASE_REST', 'EBICS', 'HOST_TO_HOST'
    is_active BOOLEAN DEFAULT true,
    credentials_key TEXT NOT NULL, -- Reference to config.setting_definitions
    environment TEXT DEFAULT 'STAGING', -- 'STAGING', 'PRODUCTION'
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2. ENABLE RLS
ALTER TABLE eth_bank_connectivity_profiles ENABLE ROW LEVEL SECURITY;

-- 3. RLS POLICIES (Isolation by Company)
CREATE POLICY "Users can view their company connectivity profiles"
ON eth_bank_connectivity_profiles FOR SELECT
USING (company_id IN (SELECT company_id FROM eth_memberships WHERE user_id = auth.uid()));

CREATE POLICY "Admins can manage connectivity profiles"
ON eth_bank_connectivity_profiles FOR ALL
USING (
    company_id IN (SELECT company_id FROM eth_memberships WHERE user_id = auth.uid())
    AND (auth.jwt() ->> 'security_level')::int >= 70
);

-- 4. PAYMENT BATCHES (Auditable execution)
CREATE TABLE IF NOT EXISTS eth_payment_batches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES eth_companies(id),
    connectivity_profile_id UUID REFERENCES eth_bank_connectivity_profiles(id),
    status TEXT NOT NULL DEFAULT 'DRAFT', -- 'DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'SENT', 'SUCCESS', 'FAILED'
    total_amount NUMERIC(20,2) NOT NULL,
    currency CHAR(3) NOT NULL,
    transaction_count INT NOT NULL,
    execution_date DATE DEFAULT CURRENT_DATE,
    iso_file_path TEXT, -- Reference to Supabase Storage
    error_details TEXT,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),
    performed_by UUID REFERENCES auth.users(id)
);

ALTER TABLE eth_payment_batches ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view company payment batches"
ON eth_payment_batches FOR SELECT
USING (company_id IN (SELECT company_id FROM eth_memberships WHERE user_id = auth.uid()));

-- 5. AUDIT TRIGGER
CREATE OR REPLACE FUNCTION audit_payment_status_change()
RETURNS TRIGGER AS $$
BEGIN
    IF (OLD.status IS DISTINCT FROM NEW.status) THEN
        INSERT INTO config.config_change_audit (
            setting_key,
            old_value,
            new_value,
            performed_by,
            reason
        ) VALUES (
            'PAYMENT_BATCH_STATUS_' || NEW.id,
            to_jsonb(OLD.status),
            to_jsonb(NEW.status),
            NEW.performed_by,
            'Automated status transition audit'
        );
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tr_audit_payment_status
AFTER UPDATE ON eth_payment_batches
FOR EACH ROW EXECUTE FUNCTION audit_payment_status_change();
