
const { Client } = require('pg');

const variants = [
    { name: "Pescadogatuno", pwd: "Pescadogatuno" },
    { name: "pescadogatuno", pwd: "pescadogatuno" },
    { name: "PESCADOGATUNO", pwd: "PESCADOGATUNO" }
];

const host = "aws-0-eu-central-1.pooler.supabase.com";
const user = "postgres.frzccpazdqxkiwzdbsnn";

async function testAll() {
    process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
    for (const v of variants) {
        console.log(`Testing variant: ${v.name}`);
        const client = new Client({
            host,
            port: 5432,
            user,
            password: v.pwd,
            database: "postgres",
            ssl: { rejectUnauthorized: false }
        });
        try {
            await client.connect();
            console.log(`✅ SUCCESS with ${v.name}`);
            await client.end();
            return;
        } catch (e) {
            console.log(`❌ FAIL: ${e.message}`);
            try { await client.end(); } catch { }
        }
    }
}

testAll();
