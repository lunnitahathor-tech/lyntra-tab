const { Client } = require('pg');

async function main() {
    const client = new Client({
        connectionString: "postgresql://postgres.frzccpazdqxkiwzdbsnn:Pescadogatuno@aws-1-eu-west-1.pooler.supabase.com:5432/postgres?sslmode=require"
    });

    await client.connect();

    const result = await client.query(`
        SELECT relname, relrowsecurity 
        FROM pg_class 
        WHERE relname IN ('eth_user_companies', 'eth_companies', 'eth_bank_transactions', 'eth_reconciliations', 'cf_forecast_lines')
    `);

    console.table(result.rows);

    const policies = await client.query(`
        SELECT polname, polrelid::regclass as table_name
        FROM pg_policy
        WHERE polrelid::regclass::text IN ('eth_user_companies', 'eth_companies', 'eth_bank_transactions', 'eth_reconciliations', 'cf_forecast_lines')
    `);

    console.table(policies.rows);

    await client.end();
}
main();
