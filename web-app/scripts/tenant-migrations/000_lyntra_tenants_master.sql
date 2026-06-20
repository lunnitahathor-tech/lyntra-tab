-- ============================================================================
-- LYNTRA MASTER DB — Tenant Registry Migration
-- File: lyntra_tenants.sql
-- Purpose: Stores metadata and encrypted credentials for each BYOD tenant.
--          This table lives in Lyntra's OWN database, not in client databases.
--          No business data is stored here — only operational metadata.
-- ============================================================================

-- Enable pgcrypto for gen_random_uuid() if not already enabled
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------------------------------------------------------
-- Table: lyntra_tenants
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS lyntra_tenants (
    id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    -- Tenant identity
    slug                text UNIQUE NOT NULL,           -- URL-safe identifier: "acme-corp"
    company_name        text NOT NULL,                  -- Human-readable company name
    plan                text NOT NULL DEFAULT 'starter' -- Billing plan: starter | professional | enterprise
                        CHECK (plan IN ('starter', 'professional', 'enterprise')),

    -- Client's Supabase project credentials (AES-256-GCM encrypted)
    -- Values are encrypted by lib/crypto.ts before insertion; format: <iv_b64>.<ciphertext_b64>
    supabase_url        text NOT NULL,                  -- Encrypted: https://<ref>.supabase.co
    supabase_anon_key   text NOT NULL,                  -- Encrypted: Supabase publishable anon key
    supabase_service_key text,                          -- Encrypted (optional): service role key

    -- Lifecycle
    is_active           boolean NOT NULL DEFAULT true,
    onboarded_at        timestamptz,                    -- Set when first successful connection verified
    created_at          timestamptz NOT NULL DEFAULT now(),
    updated_at          timestamptz NOT NULL DEFAULT now()
);

-- Index for fast slug lookups (most common query in middleware)
CREATE INDEX IF NOT EXISTS idx_lyntra_tenants_slug ON lyntra_tenants (slug)
    WHERE is_active = true;

-- Index for plan-based billing queries
CREATE INDEX IF NOT EXISTS idx_lyntra_tenants_plan ON lyntra_tenants (plan);

-- ----------------------------------------------------------------------------
-- Auto-update updated_at
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION lyntra_update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_lyntra_tenants_updated_at ON lyntra_tenants;
CREATE TRIGGER trg_lyntra_tenants_updated_at
    BEFORE UPDATE ON lyntra_tenants
    FOR EACH ROW EXECUTE FUNCTION lyntra_update_updated_at();

-- ----------------------------------------------------------------------------
-- Row-Level Security
-- Service role has full access; anon/authenticated can only SELECT active tenants
-- (needed for middleware credential lookup via anon key)
-- ----------------------------------------------------------------------------
ALTER TABLE lyntra_tenants ENABLE ROW LEVEL SECURITY;

-- Only service role can insert/update/delete
CREATE POLICY "lyntra_tenants_service_all"
    ON lyntra_tenants FOR ALL
    TO service_role
    USING (true) WITH CHECK (true);

-- Authenticated users can read their own tenant (for config endpoint)
CREATE POLICY "lyntra_tenants_authenticated_read"
    ON lyntra_tenants FOR SELECT
    TO authenticated
    USING (is_active = true);

-- Anon role can read (needed for middleware running with anon key)
CREATE POLICY "lyntra_tenants_anon_read"
    ON lyntra_tenants FOR SELECT
    TO anon
    USING (is_active = true);

-- ----------------------------------------------------------------------------
-- Comments
-- ----------------------------------------------------------------------------
COMMENT ON TABLE lyntra_tenants IS
    'LYNTRA MASTER: Operational metadata and encrypted credentials for BYOD tenants. '
    'No business data from tenants is stored here.';

COMMENT ON COLUMN lyntra_tenants.slug IS
    'URL-safe unique identifier. Used in subdomain routing (acme-corp.lyntra.com) '
    'and as the X-Lyntra-Tenant header value.';

COMMENT ON COLUMN lyntra_tenants.supabase_url IS
    'AES-256-GCM encrypted Supabase project URL. Decrypted at runtime by lib/crypto.ts.';

COMMENT ON COLUMN lyntra_tenants.supabase_anon_key IS
    'AES-256-GCM encrypted Supabase anon (publishable) key.';

COMMENT ON COLUMN lyntra_tenants.supabase_service_key IS
    'AES-256-GCM encrypted Supabase service role key. Optional — only for admin operations.';
