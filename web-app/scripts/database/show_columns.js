const { Client } = require('pg');

async function main() {
    const client = new Client({
        connectionString: "postgresql://postgres.frzccpazdqxkiwzdbsnn:Pescadogatuno@aws-1-eu-west-1.pooler.supabase.com:5432/postgres?sslmode=require"
    });

    await client.connect();

    const result = await client.query(`
        SELECT table_name, column_name 
        FROM information_schema.columns 
        WHERE table_schema = 'public' 
          AND table_name IN ('cf_forecast_lines', 'eth_user_companies', 'eth_bank_transactions', 'eth_reconciliations', 'eth_companies')
    `);

    const tables = {};
    for (const row of result.rows) {
        if (!tables[row.table_name]) tables[row.table_name] = [];
        tables[row.table_name].push(row.column_name);
    }

    console.log(JSON.stringify(tables, null, 2));

    await client.end();
}
main();
