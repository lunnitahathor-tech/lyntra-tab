const { Client } = require('pg');

async function main() {
    const client = new Client({
        connectionString: "postgresql://postgres.frzccpazdqxkiwzdbsnn:Pescadogatuno@aws-1-eu-west-1.pooler.supabase.com:5432/postgres?sslmode=require"
    });

    await client.connect();

    const result = await client.query(`
        SELECT polname, polrelid::regclass as table_name
        FROM pg_policy
        WHERE polrelid::regclass::text IN ('eth_user_companies', 'eth_companies', 'eth_bank_transactions', 'eth_reconciliations', 'cf_forecast_lines')
    `);

    const knownPolicies = [
        'Select own memberships',
        'Select allowed companies',
        'Select bank tx allowed',
        'Insert bank tx allowed',
        'Update bank tx allowed',
        'Select recos allowed',
        'Insert recos allowed',
        'Update recos allowed',
        'Select forecast allowed',
        'Insert forecast allowed',
        'Update forecast allowed'
    ];

    for (const row of result.rows) {
        if (!knownPolicies.includes(row.polname)) {
            console.log(`Dropping old policy "${row.polname}" on ${row.table_name}`);
            await client.query(`DROP POLICY IF EXISTS "${row.polname}" ON public.${row.table_name}`);
        }
    }

    console.log("Cleanup complete.");

    await client.end();
}
main();
