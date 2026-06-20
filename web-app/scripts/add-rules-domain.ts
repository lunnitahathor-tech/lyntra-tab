import { Client } from 'pg';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });
dotenv.config({ path: '.env' });

const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL;

const sql = `
BEGIN;

-- 1. FINANCIAL RULES (Categorization, Tagging, Alerting)
CREATE TABLE IF NOT EXISTS public.financial_rules (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id      UUID NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    name            TEXT NOT NULL,
    description     TEXT,
    trigger_type    TEXT NOT NULL, -- 'DESCRIPTION', 'AMOUNT', 'RECURRENCE', 'ENTITY'
    logic_operator  TEXT NOT NULL DEFAULT 'CONTAINS', -- 'CONTAINS', 'EQUALS', 'MATCHES', 'GREATER_THAN', 'LESS_THAN'
    logic_value     TEXT NOT NULL,
    action_type     TEXT NOT NULL, -- 'CATEGORY', 'TAG', 'ALERT', 'INTERNAL_TRANSFER'
    action_value    TEXT NOT NULL,
    priority        INTEGER DEFAULT 1,
    is_active       BOOLEAN DEFAULT true,
    scope           TEXT DEFAULT 'COMPANY', -- 'GLOBAL', 'HOLDING', 'COMPANY'
    created_at      TIMESTAMPTZ DEFAULT now(),
    updated_at      TIMESTAMPTZ DEFAULT now()
);

-- 2. FINANCIAL LIMITS & THRESHOLDS (Account specific)
CREATE TABLE IF NOT EXISTS public.financial_limits (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id      UUID NOT NULL REFERENCES public.financial_products(id) ON DELETE CASCADE UNIQUE,
    op_limit        NUMERIC(15,2) DEFAULT 0,
    daily_limit     NUMERIC(15,2) DEFAULT 0,
    monthly_limit   NUMERIC(15,2) DEFAULT 0,
    alert_threshold NUMERIC(15,2) DEFAULT 0,
    min_liquidity   NUMERIC(15,2) DEFAULT 0,
    is_locked       BOOLEAN DEFAULT false,
    created_at      TIMESTAMPTZ DEFAULT now(),
    updated_at      TIMESTAMPTZ DEFAULT now()
);

-- RLS
ALTER TABLE public.financial_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.financial_limits ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS sel_financial_rules ON public.financial_rules;
CREATE POLICY sel_financial_rules ON public.financial_rules FOR SELECT TO authenticated USING (public.eth_has_company_access(company_id));

DROP POLICY IF EXISTS sel_financial_limits ON public.financial_limits;
CREATE POLICY sel_financial_limits ON public.financial_limits FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.financial_products p WHERE p.id = product_id AND public.eth_has_company_access(p.company_id)));

-- Triggers
DROP TRIGGER IF EXISTS trg_fr_updated_at ON public.financial_rules;
CREATE TRIGGER trg_fr_updated_at BEFORE UPDATE ON public.financial_rules FOR EACH ROW EXECUTE FUNCTION public.eth_set_updated_at();

DROP TRIGGER IF EXISTS trg_fl_updated_at ON public.financial_limits;
CREATE TRIGGER trg_fl_updated_at BEFORE UPDATE ON public.financial_limits FOR EACH ROW EXECUTE FUNCTION public.eth_set_updated_at();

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
        console.log('✅ Rules & Limits Domain implemented successfully.');
    } catch (err: any) {
        console.error('❌ Migration failed:', err.message);
    } finally {
        await client.end();
    }
}

execute();
