import { Client } from 'pg';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });
dotenv.config({ path: '.env' });

const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL;

const sql = `
-- DISABLE RLS FOR GLOBAL MASTER DATA
ALTER TABLE public.financial_entities DISABLE ROW LEVEL SECURITY;

-- ENSURE PRODUCTS HAVE CORRECT POLICIES
ALTER TABLE public.financial_products ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS sel_financial_products ON public.financial_products;
CREATE POLICY sel_financial_products ON public.financial_products FOR SELECT TO authenticated USING (public.eth_has_company_access(company_id));

DROP POLICY IF EXISTS ins_financial_products ON public.financial_products;
CREATE POLICY ins_financial_products ON public.financial_products FOR INSERT TO authenticated WITH CHECK (public.eth_has_company_access(company_id));
`;

async function execute() {
    const client = new Client({ connectionString, ssl: { rejectUnauthorized: false } });
    await client.connect();
    await client.query(sql);
    await client.end();
    console.log('✅ RLS Final Fix applied.');
}

execute();
