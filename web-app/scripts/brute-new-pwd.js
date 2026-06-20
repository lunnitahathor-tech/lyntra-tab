
const { Client } = require('pg');

const PROJECT_REF = "frzccpazdqxkiwzdbsnn";
const PWD = "Pescadogatuno";

const tests = [
    { host: "aws-0-eu-central-1.pooler.supabase.com", port: 5432, user: `postgres.${PROJECT_REF}` },
    { host: "aws-0-eu-central-1.pooler.supabase.com", port: 6543, user: `postgres.${PROJECT_REF}` },
    { host: "aws-0-eu-central-1.pooler.supabase.com", port: 5432, user: `postgres` },
    { host: "frzccpazdqxkiwzdbsnn.supabase.co", port: 5432, user: `postgres` }
];

async function run() {
    process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
    for (const t of tests) {
        console.log(`Testing: host=${t.host}, port=${t.port}, user=${t.user}`);
        const client = new Client({
            host: t.host,
            port: t.port,
            user: t.user,
            password: PWD,
            database: "postgres",
            ssl: { rejectUnauthorized: false },
            connectionTimeoutMillis: 5000
        });
        try {
            await client.connect();
            console.log("✅ SUCCESS!");
            await client.end();
            return;
        } catch (e) {
            console.log(`❌ FAIL: ${e.message.split('\n')[0]}`);
            try { await client.end(); } catch { }
        }
    }
}

run();
