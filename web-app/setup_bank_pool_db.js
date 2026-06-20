const { Client } = require('pg');

async function main() {
    console.log("Starting pg client for Bank Pool DDL...");
    const client = new Client({
        connectionString: "postgresql://postgres.frzccpazdqxkiwzdbsnn:Pescadogatuno@aws-1-eu-west-1.pooler.supabase.com:5432/postgres?sslmode=require"
    });

    try {
        await client.connect();

        // 1. Alter eth_bank_products (add tracking dimensions)
        await client.query(`
            ALTER TABLE public.eth_bank_products
            ADD COLUMN IF NOT EXISTS credit_limit NUMERIC DEFAULT 0,
            ADD COLUMN IF NOT EXISTS interest_rate NUMERIC,
            ADD COLUMN IF NOT EXISTS rate_type TEXT DEFAULT 'VARIABLE' CHECK (rate_type IN ('FIXED', 'VARIABLE')),
            ADD COLUMN IF NOT EXISTS maturity_date DATE,
            ADD COLUMN IF NOT EXISTS is_eligible_for_pool BOOLEAN DEFAULT true;
        `);

        // Index for rapid grouping by bank and product
        await client.query(`
            CREATE INDEX IF NOT EXISTS idx_eth_bank_prod_name ON public.eth_bank_products(bank_name);
            CREATE INDEX IF NOT EXISTS idx_eth_bank_prod_type ON public.eth_bank_products(product_type);
        `);

        console.log("✅ Bank Pool DDL extensions created.");

    } catch (e) {
        console.error("ERROR aplicando DDL:", e);
    } finally {
        await client.end();
    }
}

main();
