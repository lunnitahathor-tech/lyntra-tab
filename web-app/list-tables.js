const { Client } = require('pg');
const client = new Client({
    host: "aws-1-eu-west-1.pooler.supabase.com",
    port: 5432,
    database: "postgres",
    user: "postgres.frzccpazdqxkiwzdbsnn",
    password: "Pescadogatuno",
    ssl: { rejectUnauthorized: false }
});
async function m() {
    try {
        await client.connect();
        const { rows } = await client.query("SELECT column_name, data_type, column_default FROM information_schema.columns WHERE table_name = 'eth_user_notes'");
        console.log("COLUMNS_DETAIL:", rows);
    } catch(e) {
        console.error(e);
    } finally {
        await client.end();
    }
}
m().catch(console.error);
