import { Client } from 'pg';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });
dotenv.config({ path: '.env' });

const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL;

const sql = `
-- =============================================================================
-- FIX: MISSING RLS POLICIES FOR FINANCIAL DOMAIN
-- =============================================================================

BEGIN;

-- 1. FINANCIAL ENTITIES (Enable All Operations for Authenticated)
ALTER TABLE public.financial_entities ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS sel_financial_entities ON public.financial_entities;
CREATE POLICY sel_financial_entities ON public.financial_entities FOR SELECT TO public USING (true);
CREATE POLICY sel_financial_entities_anon ON public.financial_entities FOR SELECT TO anon USING (true);
CREATE POLICY sel_financial_entities_auth ON public.financial_entities FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS ins_financial_entities ON public.financial_entities;
CREATE POLICY ins_financial_entities ON public.financial_entities FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS upd_financial_entities ON public.financial_entities;
CREATE POLICY upd_financial_entities ON public.financial_entities FOR UPDATE TO authenticated USING (true);

-- 2. FINANCIAL PRODUCTS (Enable All Operations with Company Check)
ALTER TABLE public.financial_products ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS ins_financial_products ON public.financial_products;
CREATE POLICY ins_financial_products ON public.financial_products FOR INSERT TO authenticated WITH CHECK (public.eth_has_company_access(company_id));

DROP POLICY IF EXISTS upd_financial_products ON public.financial_products;
CREATE POLICY upd_financial_products ON public.financial_products FOR UPDATE TO authenticated USING (public.eth_has_company_access(company_id)) WITH CHECK (public.eth_has_company_access(company_id));

DROP POLICY IF EXISTS del_financial_products ON public.financial_products;
CREATE POLICY del_financial_products ON public.financial_products FOR DELETE TO authenticated USING (public.eth_has_company_access(company_id));

-- 3. FINANCIAL SIGNATORIES
ALTER TABLE public.financial_signatories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS ins_financial_signatories ON public.financial_signatories;
CREATE POLICY ins_financial_signatories ON public.financial_signatories FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM public.financial_products p WHERE p.id = product_id AND public.eth_has_company_access(p.company_id)));

DROP POLICY IF EXISTS upd_financial_signatories ON public.financial_signatories;
CREATE POLICY upd_financial_signatories ON public.financial_signatories FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM public.financial_products p WHERE p.id = product_id AND public.eth_has_company_access(p.company_id)));

-- 4. FINANCIAL DOCUMENTS
ALTER TABLE public.financial_documents ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS ins_financial_docs ON public.financial_documents;
CREATE POLICY ins_financial_docs ON public.financial_documents FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM public.financial_products p WHERE p.id = product_id AND public.eth_has_company_access(p.company_id)));

-- 5. AUDIT
ALTER TABLE public.financial_audit_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS ins_financial_audit ON public.financial_audit_events;
CREATE POLICY ins_financial_audit ON public.financial_audit_events FOR INSERT TO authenticated WITH CHECK (public.eth_has_company_access(company_id));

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
        console.log('✅ RLS Policies fixed successfully.');
    } catch (err: any) {
        console.error('❌ Correction failed:', err.message);
    } finally {
        await client.end();
    }
}

execute();
