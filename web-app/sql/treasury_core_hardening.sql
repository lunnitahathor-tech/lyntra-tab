-- ═══════════════════════════════════════════════════════════════════════════════
-- LYNTRA OS · TREASURY CORE HARDENING
-- Block: Cash Position / Movements / Accounts
-- ═══════════════════════════════════════════════════════════════════════════════

-- 1. ENFORCE RLS ON CORE FINANCIAL TABLES
ALTER TABLE bank_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE bank_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE eth_bank_products ENABLE ROW LEVEL SECURITY;

-- 2. POLICIES (Isolation by Company)
-- Bank Accounts
CREATE POLICY "Users can only see accounts of their companies"
ON bank_accounts FOR SELECT
USING (company_id IN (SELECT company_id FROM eth_memberships WHERE user_id = auth.uid()));

-- Bank Movements
CREATE POLICY "Users can only see movements of their companies"
ON bank_movements FOR SELECT
USING (company_id IN (SELECT company_id FROM eth_memberships WHERE user_id = auth.uid()));

-- Bank Products (Loans, Credit Lines)
CREATE POLICY "Users can only see products of their companies"
ON eth_bank_products FOR SELECT
USING (company_id IN (SELECT company_id FROM eth_memberships WHERE user_id = auth.uid()));

-- 3. FINANCIAL INTEGRITY CONSTRAINTS
-- Ensure currencies are always 3 characters (ISO 4217)
ALTER TABLE bank_accounts ADD CONSTRAINT check_currency_iso CHECK (char_length(currency) = 3);
ALTER TABLE bank_movements ADD CONSTRAINT check_mov_currency_iso CHECK (char_length(currency) = 3);

-- 4. PERFORMANCE INDICES
-- Optimize Cash Position Aggregations
CREATE INDEX IF NOT EXISTS idx_bank_accounts_company_currency ON bank_accounts (company_id, currency, is_active);

-- Optimize Movement Queries by Date & Account (For Balance History)
CREATE INDEX IF NOT EXISTS idx_movements_account_date ON bank_movements (bank_account_id, booking_date DESC);
CREATE INDEX IF NOT EXISTS idx_movements_company_date ON bank_movements (company_id, booking_date DESC);

-- 5. AUDIT TRIGGERS FOR BALANCE CHANGES
CREATE OR REPLACE FUNCTION track_balance_change()
RETURNS TRIGGER AS $$
BEGIN
    IF (OLD.current_balance IS DISTINCT FROM NEW.current_balance) THEN
        INSERT INTO config.config_change_audit (
            setting_key,
            old_value,
            new_value,
            performed_by,
            reason
        ) VALUES (
            'ACC_BALANCE_' || NEW.id,
            to_jsonb(OLD.current_balance),
            to_jsonb(NEW.current_balance),
            auth.uid(),
            'Balance update from system/movement'
        );
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tr_audit_account_balance
AFTER UPDATE ON bank_accounts
FOR EACH ROW EXECUTE FUNCTION track_balance_change();
