const { Client } = require('pg');
const fs = require('fs');
const client = new Client({
    host: "aws-1-eu-west-1.pooler.supabase.com", port: 5432,
    database: "postgres", user: "postgres.frzccpazdqxkiwzdbsnn",
    password: "Pescadogatuno", ssl: { rejectUnauthorized: false }
});
async function m() {
    await client.connect();
    const { rows } = await client.query("SELECT column_name FROM information_schema.columns WHERE table_name = 'cf_forecast_lines'");
    fs.writeFileSync('cf_cols.txt', rows.map(r => r.column_name).join(', '));
    await client.end();
}
m().catch(console.error);
