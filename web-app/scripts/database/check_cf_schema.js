const { Client } = require('pg');

async function main() {
    const client = new Client({
        connectionString: "postgresql://postgres.frzccpazdqxkiwzdbsnn:Pescadogatuno@aws-1-eu-west-1.pooler.supabase.com:5432/postgres?sslmode=require"
    });

    await client.connect();

    const result = await client.query("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_name LIKE 'cf_%'");

    console.log("CF Tables:", result.rows.map(r => r.table_name));

    for (const table of result.rows) {
        const cols = await client.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_schema = 'public' AND table_name = $1", [table.table_name]);
        console.log("Data for " + table.table_name + ":");
        console.table(cols.rows);
    }

    await client.end();
}
main();
