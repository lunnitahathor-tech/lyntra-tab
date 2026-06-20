const { Client } = require('pg');

async function main() {
    console.log("Starting pg client for Liquidity Engine DDL...");
    const client = new Client({
        connectionString: "postgresql://postgres.frzccpazdqxkiwzdbsnn:Pescadogatuno@aws-1-eu-west-1.pooler.supabase.com:5432/postgres?sslmode=require"
    });

    try {
        await client.connect();

        // 1. Table eth_liquidity_policies
        await client.query(`
            CREATE TABLE IF NOT EXISTS public.eth_liquidity_policies (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                company_id UUID NOT NULL REFERENCES public.eth_companies(id) UNIQUE,
                base_currency VARCHAR(3) NOT NULL DEFAULT 'EUR',
                min_operational_buffer NUMERIC NOT NULL DEFAULT 0 CHECK (min_operational_buffer >= 0),
                restricted_cash NUMERIC NOT NULL DEFAULT 0 CHECK (restricted_cash >= 0),
                max_mobilizable_pct NUMERIC NOT NULL DEFAULT 100 CHECK (max_mobilizable_pct >= 0 AND max_mobilizable_pct <= 100),
                stress_multiplier NUMERIC NOT NULL DEFAULT 1.5 CHECK (stress_multiplier >= 1.0),
                updated_by UUID,
                updated_at TIMESTAMPTZ DEFAULT NOW(),
                created_at TIMESTAMPTZ DEFAULT NOW()
            );
        `);

        // 2. RLS Policies
        await client.query(`ALTER TABLE public.eth_liquidity_policies ENABLE ROW LEVEL SECURITY;`);

        await client.query(`DROP POLICY IF EXISTS "Liquidity Policy Select" ON public.eth_liquidity_policies`);
        await client.query(`
            CREATE POLICY "Liquidity Policy Select" ON public.eth_liquidity_policies
            FOR SELECT USING (public.user_has_company_access(company_id));
        `);

        await client.query(`DROP POLICY IF EXISTS "Liquidity Policy Upsert" ON public.eth_liquidity_policies`);
        await client.query(`
            CREATE POLICY "Liquidity Policy Upsert" ON public.eth_liquidity_policies
            FOR INSERT WITH CHECK (public.user_has_company_write_access(company_id));
        `);

        await client.query(`DROP POLICY IF EXISTS "Liquidity Policy Update" ON public.eth_liquidity_policies`);
        await client.query(`
            CREATE POLICY "Liquidity Policy Update" ON public.eth_liquidity_policies
            FOR UPDATE USING (public.user_has_company_write_access(company_id)) 
            WITH CHECK (public.user_has_company_write_access(company_id));
        `);

        // Trigger to setup default policy for every new company? (Optional, can be done via app code)

        console.log("✅ Liquidity Model DDL created and hardened.");

    } catch (e) {
        console.error("ERROR aplicando DDL:", e);
    } finally {
        await client.end();
    }
}

main();
