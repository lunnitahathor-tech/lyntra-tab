-- =============================================================================
-- LYNTRA OS — DOMAIN CONFIGURATION SEEDING (CHAT 3A)
-- =============================================================================
-- Registers canonical setting definitions and functional catalogs.
-- =============================================================================

BEGIN;

-- ═══════════════════════════════════════════════════════════════════════════════
-- 1. TREASURY DEFINITIONS
-- ═══════════════════════════════════════════════════════════════════════════════

INSERT INTO config.setting_definitions 
(key, namespace, module_code, description, value_type, default_value, allowed_scopes, is_sensitive, edit_policy)
VALUES
('recon_confidence_threshold', 'treasury', 'matching', 'Min confidence score to auto-match (0-100)', 'number', '60', '{GLOBAL,COMPANY}', false, 'ADMIN_ONLY'),
('recon_amount_tolerance', 'treasury', 'matching', 'Max deviation in amount for matching', 'number', '0.05', '{GLOBAL,COMPANY}', false, 'ADMIN_ONLY'),
('recon_date_proximity', 'treasury', 'matching', 'Days of difference allowed in dates', 'number', '2', '{GLOBAL,COMPANY}', false, 'ADMIN_ONLY'),
('forecast_horizon_days', 'treasury', 'forecast', 'Default visibility window for liquidity', 'number', '30', '{GLOBAL,COMPANY,USER}', false, 'MANAGER_ONLY'),
('forecast_stress_multipliers', 'treasury', 'forecast', 'Stress scenarios multipliers', 'json', '{"optimistic": 1.15, "conservative": 0.85, "crisis": 0.60}', '{GLOBAL,COMPANY}', false, 'ADMIN_ONLY');

-- ═══════════════════════════════════════════════════════════════════════════════
-- 2. PAYMENTS DEFINITIONS
-- ═══════════════════════════════════════════════════════════════════════════════

INSERT INTO config.setting_definitions 
(key, namespace, module_code, description, value_type, default_value, allowed_scopes, is_sensitive, edit_policy)
VALUES
('payment_approval_tiers', 'payments', 'core', 'Amount thresholds for T1/T2/T3 approvals', 'json', '{"t1": 1000, "t2": 10000, "t3": 50000}', '{GLOBAL,COMPANY}', false, 'ADMIN_ONLY'),
('payment_cutoff_madrid', 'payments', 'core', 'Cutoff time for same-day processing (CET)', 'string', '"15:00"', '{GLOBAL}', false, 'GOVERNANCE_ONLY'),
('payment_verify_beneficiary', 'payments', 'core', 'Enable extended beneficiary risk check', 'boolean', 'true', '{GLOBAL,COMPANY}', false, 'ADMIN_ONLY');

-- ═══════════════════════════════════════════════════════════════════════════════
-- 3. ALERTS & RISK DEFINITIONS
-- ═══════════════════════════════════════════════════════════════════════════════

INSERT INTO config.setting_definitions 
(key, namespace, module_code, description, value_type, default_value, allowed_scopes, is_sensitive, edit_policy)
VALUES
('risk_severity_bands', 'risk', 'core', 'Mapping of scores to labels', 'json', '{"low": 20, "medium": 50, "high": 80, "critical": 95}', '{GLOBAL}', false, 'GOVERNANCE_ONLY'),
('sla_escalation_timers', 'risk', 'sla', 'Minutes until escalation per severity', 'json', '{"low": 1440, "medium": 240, "high": 60, "critical": 15}', '{GLOBAL,COMPANY}', false, 'ADMIN_ONLY');

-- ═══════════════════════════════════════════════════════════════════════════════
-- 4. DOCUMENTAL & OCR DEFINITIONS
-- ═══════════════════════════════════════════════════════════════════════════════

INSERT INTO config.setting_definitions 
(key, namespace, module_code, description, value_type, default_value, allowed_scopes, is_sensitive, edit_policy)
VALUES
('doc_retention_years', 'documental', 'archiving', 'Legal retention period in years', 'number', '10', '{GLOBAL,COMPANY}', false, 'ADMIN_ONLY'),
('ocr_min_confidence', 'documental', 'ocr', 'Min confidence for auto-validation', 'number', '0.85', '{GLOBAL,COMPANY}', false, 'ADMIN_ONLY');

-- ═══════════════════════════════════════════════════════════════════════════════
-- 5. AUTOMATION & BRAIN DEFINITIONS
-- (Existing seeds...)

-- ═══════════════════════════════════════════════════════════════════════════════
-- 6. PAYMENTS & CONNECTIVITY EXTENDED DEFINITIONS
-- ═══════════════════════════════════════════════════════════════════════════════

INSERT INTO config.setting_definitions 
(key, namespace, module_code, description, value_type, default_value, allowed_scopes, is_sensitive, edit_policy)
VALUES
('payment_approval_thresholds', 'payments', 'core', 'Multi-level tiers for T1/T2/T3 approvals', 'json', '{"t1": 1000, "t2": 10000, "t3": 50000}', '{GLOBAL,COMPANY}', false, 'ADMIN_ONLY'),
('bank_utilization_warning', 'treasury', 'bank_pool', 'Utilization % threshold to trigger alert', 'number', '80', '{GLOBAL,COMPANY}', false, 'ADMIN_ONLY'),
('connectivity_retry_policy', 'connectivity', 'core', 'Retry strategy for bank communications', 'json', '{"max_retries": 3, "initial_delay_ms": 2000}', '{GLOBAL}', false, 'GOVERNANCE_ONLY');

-- ═══════════════════════════════════════════════════════════════════════════════
-- 7. FUNCTIONAL CATALOGS (FOUNDATIONAL)
-- ═══════════════════════════════════════════════════════════════════════════════

INSERT INTO config.functional_catalogs (code, namespace, description, owner_type) VALUES
('RECON_STATUS', 'treasury', 'Lifecycle of a reconciliation entry', 'SYSTEM'),
('PAYMENT_METHOD', 'payments', 'Supported payment execution methods', 'SYSTEM'),
('CONNECTIVITY_PROTOCOL', 'connectivity', 'Bank communication protocols', 'SYSTEM'),
('BANK_PRODUCT_TYPE', 'treasury', 'Consolidated financial products', 'SYSTEM'),
('AI_COMMAND_TYPE', 'brain', 'Operational AI command categories', 'SYSTEM');

-- Seed entries for PAYMENT_METHOD
INSERT INTO config.functional_catalog_entries (catalog_id, code, label, sort_order, color_token)
SELECT id, 'SEPA_CT', 'SEPA Credit Transfer', 1, 'emerald' FROM config.functional_catalogs WHERE code = 'PAYMENT_METHOD';
INSERT INTO config.functional_catalog_entries (catalog_id, code, label, sort_order, color_token)
SELECT id, 'SEPA_INST', 'SEPA Instant', 2, 'sky' FROM config.functional_catalogs WHERE code = 'PAYMENT_METHOD';
INSERT INTO config.functional_catalog_entries (catalog_id, code, label, sort_order, color_token)
SELECT id, 'SWIFT', 'SWIFT Cross-Border', 3, 'purple' FROM config.functional_catalogs WHERE code = 'PAYMENT_METHOD';

-- Seed entries for CONNECTIVITY_PROTOCOL
INSERT INTO config.functional_catalog_entries (catalog_id, code, label, sort_order)
SELECT id, 'SUPABASE_REST', 'Supabase REST API', 1 FROM config.functional_catalogs WHERE code = 'CONNECTIVITY_PROTOCOL';
INSERT INTO config.functional_catalog_entries (catalog_id, code, label, sort_order)
SELECT id, 'EBICS', 'EBICS Protocol', 2 FROM config.functional_catalogs WHERE code = 'CONNECTIVITY_PROTOCOL';
INSERT INTO config.functional_catalog_entries (catalog_id, code, label, sort_order)
SELECT id, 'HOST_TO_HOST', 'Host-to-Host (FTP/SSH)', 3 FROM config.functional_catalogs WHERE code = 'CONNECTIVITY_PROTOCOL';

COMMIT;
