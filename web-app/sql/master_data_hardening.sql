-- =============================================================================
-- LYNTRA OS — MASTER DATA HARDENING (CHAT 3)
-- =============================================================================

BEGIN;

-- ═══════════════════════════════════════════════════════════════════════════════
-- 1. REFERENCE DATA: CURRENCIES & COUNTRIES
-- ═══════════════════════════════════════════════════════════════════════════════

-- Currencies (ISO-4217)
CREATE TABLE IF NOT EXISTS public.eth_currencies (
    code CHAR(3) PRIMARY KEY,
    name TEXT NOT NULL,
    symbol TEXT NOT NULL,
    precision INTEGER DEFAULT 2,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Countries (ISO-3166)
CREATE TABLE IF NOT EXISTS public.eth_countries (
    code CHAR(2) PRIMARY KEY,
    name TEXT NOT NULL,
    region TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ═══════════════════════════════════════════════════════════════════════════════
-- 2. CORPORATE ENTITIES SANEAMIENTO
-- ═══════════════════════════════════════════════════════════════════════════════

-- Ensure eth_companies has legal_name and tax_id
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'eth_companies' AND column_name = 'legal_name') THEN
        ALTER TABLE public.eth_companies ADD COLUMN legal_name TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'eth_companies' AND column_name = 'tax_id') THEN
        ALTER TABLE public.eth_companies ADD COLUMN tax_id TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'eth_companies' AND column_name = 'company_code') THEN
        ALTER TABLE public.eth_companies ADD COLUMN company_code TEXT;
    END IF;
END $$;

-- ═══════════════════════════════════════════════════════════════════════════════
-- 3. UNIFIED COUNTERPARTIES (VENDORS / CLIENTS / BENEFICIARIES)
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.eth_counterparties (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    tax_id TEXT NOT NULL,
    name TEXT NOT NULL,
    legal_name TEXT,
    counterparty_type TEXT NOT NULL CHECK (counterparty_type IN ('VENDOR', 'CLIENT', 'BOTH', 'INTERCOMPANY', 'OTHER')),
    status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE', 'SUSPENDED')),
    bank_details JSONB DEFAULT '[]'::jsonb,
    contact_info JSONB DEFAULT '{}'::jsonb,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(company_id, tax_id)
);

-- ═══════════════════════════════════════════════════════════════════════════════
-- 4. BUSINESS CALENDAR & HOLIDAYS
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.eth_business_calendars (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID REFERENCES public.eth_companies(id) ON DELETE CASCADE, -- NULL = Global/Standard
    group_id UUID REFERENCES public.eth_groups(id) ON DELETE CASCADE,     -- Group level calendar
    name TEXT NOT NULL,
    is_default BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.eth_holidays (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    calendar_id UUID NOT NULL REFERENCES public.eth_business_calendars(id) ON DELETE CASCADE,
    holiday_date DATE NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(calendar_id, holiday_date)
);

-- ═══════════════════════════════════════════════════════════════════════════════
-- 5. RLS & SECURITY
-- ═══════════════════════════════════════════════════════════════════════════════

-- Enable RLS
ALTER TABLE public.eth_currencies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eth_countries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eth_counterparties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eth_business_calendars ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eth_holidays ENABLE ROW LEVEL SECURITY;

-- Policies: Reference Data (SELECT for anyone active)
DROP POLICY IF EXISTS "select_currencies_all" ON public.eth_currencies;
CREATE POLICY "select_currencies_all" ON public.eth_currencies FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "select_countries_all" ON public.eth_countries;
CREATE POLICY "select_countries_all" ON public.eth_countries FOR SELECT USING (TRUE);

-- Policies: Counterparties (Company Scoped)
DROP POLICY IF EXISTS "select_counterparties" ON public.eth_counterparties;
CREATE POLICY "select_counterparties" ON public.eth_counterparties FOR SELECT 
USING (public.eth_user_has_company_access(company_id));

DROP POLICY IF EXISTS "write_counterparties" ON public.eth_counterparties;
CREATE POLICY "write_counterparties" ON public.eth_counterparties FOR ALL
USING (public.eth_user_has_company_write_access(company_id));

-- Policies: Calendars (Hereditary: company_id OR group_id OR Global)
DROP POLICY IF EXISTS "select_calendars" ON public.eth_business_calendars;
CREATE POLICY "select_calendars" ON public.eth_business_calendars FOR SELECT 
USING (
    company_id IS NULL AND group_id IS NULL -- Global
    OR (company_id IS NOT NULL AND public.eth_user_has_company_access(company_id))
    OR (group_id IS NOT NULL AND public.eth_user_has_group_access(group_id))
);

COMMIT;
