import { Client } from 'pg';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: '.env.local' });
dotenv.config({ path: '.env' });

const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL;

const sql = `
-- =============================================================================
-- Phase 1: CORE DOMAIN NUCLEUS (Automatic Execution - Uncoupled from Attachments)
-- LYNTRA OS — FINANCIAL DOMAIN HARDENING
-- =============================================================================

BEGIN;

-- 1. ENUMS
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'financial_product_type') THEN
        CREATE TYPE public.financial_product_type AS ENUM (
            'BANK_ACCOUNT', 'CREDIT_ACCOUNT', 'CREDIT_POLICY', 'LOAN', 
            'LEASING', 'RENTING', 'CONFIRMING', 'FACTORING', 'DISCOUNT_LINE', 'GUARANTEE', 'CARD', 'DERIVATIVE'
        );
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'financial_product_status') THEN
        CREATE TYPE public.financial_product_status AS ENUM (
            'PENDING', 'ACTIVE', 'SUSPENDED', 'BLOCKED', 'EXPIRED', 'CANCELLED', 'ARCHIVED'
        );
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'financial_risk_level') THEN
        CREATE TYPE public.financial_risk_level AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');
    END IF;
END $$;

-- 2. FINANCIAL ENTITIES
CREATE TABLE IF NOT EXISTS public.financial_entities (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            TEXT NOT NULL,
    legal_name      TEXT,
    country_code    TEXT CHECK (char_length(country_code) = 2),
    bic_swift       TEXT,
    logo_url        TEXT,
    rating_internal TEXT,
    status          TEXT DEFAULT 'ACTIVE',
    meta            JSONB DEFAULT '{}'::jsonb,
    created_at      TIMESTAMPTZ DEFAULT now(),
    updated_at      TIMESTAMPTZ DEFAULT now()
);

-- 3. FINANCIAL PRODUCTS
CREATE TABLE IF NOT EXISTS public.financial_products (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id      UUID NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    entity_id       UUID NOT NULL REFERENCES public.financial_entities(id) ON DELETE RESTRICT,
    responsible_id  UUID REFERENCES public.eth_users(id),
    nexus_id        TEXT UNIQUE,
    product_type    public.financial_product_type NOT NULL,
    alias           TEXT NOT NULL,
    currency        TEXT NOT NULL DEFAULT 'EUR',
    status          public.financial_product_status DEFAULT 'PENDING',
    risk_level      public.financial_risk_level DEFAULT 'LOW',
    opening_date    DATE,
    expiry_date     DATE,
    meta            JSONB DEFAULT '{}'::jsonb,
    created_by      UUID REFERENCES public.eth_users(id),
    created_at      TIMESTAMPTZ DEFAULT now(),
    updated_at      TIMESTAMPTZ DEFAULT now()
);

-- 4. FINANCIAL SIGNATORIES
CREATE TABLE IF NOT EXISTS public.financial_signatories (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id      UUID NOT NULL REFERENCES public.financial_products(id) ON DELETE CASCADE,
    user_id         UUID NOT NULL REFERENCES public.eth_users(id) ON DELETE CASCADE,
    role            TEXT NOT NULL,
    auth_type       TEXT DEFAULT 'SINGLE',
    limit_amount    NUMERIC(15,2),
    valid_from      DATE,
    valid_to        DATE,
    is_active       BOOLEAN DEFAULT true,
    created_at      TIMESTAMPTZ DEFAULT now(),
    updated_at      TIMESTAMPTZ DEFAULT now()
);

-- 5. FINANCIAL DOCUMENTS
CREATE TABLE IF NOT EXISTS public.financial_documents (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id      UUID NOT NULL REFERENCES public.financial_products(id) ON DELETE CASCADE,
    external_doc_id UUID, -- Referencia externa (supuesta eth_attachments)
    doc_type        TEXT NOT NULL,
    notes           TEXT,
    expiry_date     DATE,
    created_at      TIMESTAMPTZ DEFAULT now()
);

-- 6. AUDIT
CREATE TABLE IF NOT EXISTS public.financial_audit_events (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id      UUID NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    product_id      UUID REFERENCES public.financial_products(id) ON DELETE SET NULL,
    actor_id        UUID REFERENCES public.eth_users(id),
    event_type      TEXT NOT NULL,
    before_state    JSONB,
    after_state     JSONB,
    created_at      TIMESTAMPTZ DEFAULT now()
);

-- 7. RLS
ALTER TABLE public.financial_entities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.financial_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.financial_signatories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.financial_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.financial_audit_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS sel_financial_entities ON public.financial_entities;
CREATE POLICY sel_financial_entities ON public.financial_entities FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS sel_financial_products ON public.financial_products;
CREATE POLICY sel_financial_products ON public.financial_products FOR SELECT TO authenticated USING (public.eth_has_company_access(company_id));

DROP POLICY IF EXISTS sel_financial_signatories ON public.financial_signatories;
CREATE POLICY sel_financial_signatories ON public.financial_signatories FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.financial_products p WHERE p.id = product_id AND public.eth_has_company_access(p.company_id)));

DROP POLICY IF EXISTS sel_financial_docs ON public.financial_documents;
CREATE POLICY sel_financial_docs ON public.financial_documents FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.financial_products p WHERE p.id = product_id AND public.eth_has_company_access(p.company_id)));

DROP POLICY IF EXISTS sel_financial_audit ON public.financial_audit_events;
CREATE POLICY sel_financial_audit ON public.financial_audit_events FOR SELECT TO authenticated USING (public.eth_has_company_access(company_id));

-- Trigger updated_at
DROP TRIGGER IF EXISTS trg_fe_updated_at ON public.financial_entities;
CREATE TRIGGER trg_fe_updated_at BEFORE UPDATE ON public.financial_entities FOR EACH ROW EXECUTE FUNCTION public.eth_set_updated_at();

DROP TRIGGER IF EXISTS trg_fp_updated_at ON public.financial_products;
CREATE TRIGGER trg_fp_updated_at BEFORE UPDATE ON public.financial_products FOR EACH ROW EXECUTE FUNCTION public.eth_set_updated_at();

DROP TRIGGER IF EXISTS trg_fs_updated_at ON public.financial_signatories;
CREATE TRIGGER trg_fs_updated_at BEFORE UPDATE ON public.financial_signatories FOR EACH ROW EXECUTE FUNCTION public.eth_set_updated_at();

COMMIT;
`;


async function execute() {
    if (!connectionString) {
        console.error('❌ No DB URL found.');
        process.exit(1);
    }

    const client = new Client({
        connectionString,
        ssl: { rejectUnauthorized: false }
    });

    try {
        await client.connect();
        console.log('✅ Connected to database.');
        await client.query(sql);
        console.log('✅ Financial Domain Core (Phase 1) implemented successfully.');
    } catch (err: any) {
        console.error('❌ Migration failed:', err.message);
    } finally {
        await client.end();
    }
}

execute();
