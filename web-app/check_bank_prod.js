const { Client } = require('pg');

async function main() {
    const client = new Client({
        connectionString: "postgresql://postgres.frzccpazdqxkiwzdbsnn:Pescadogatuno@aws-1-eu-west-1.pooler.supabase.com:5432/postgres?sslmode=require"
    });

    await client.connect();

    const cols = await client.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'eth_bank_products'");
    console.table(cols.rows);

    await client.end();
}
main();
