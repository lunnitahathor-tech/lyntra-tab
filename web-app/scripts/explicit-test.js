
const { Client } = require('pg');

const config = {
    host: "aws-0-eu-central-1.pooler.supabase.com",
    port: 5432,
    user: "postgres.frzccpazdqxkiwzdbsnn",
    password: "686.Lyntraeli",
    database: "postgres",
    ssl: { rejectUnauthorized: false }
};

async function test() {
    console.log("Testing connection with explicit config fields...");
    console.log("Config:", { ...config, password: "****" });
    const client = new Client(config);
    try {
        await client.connect();
        console.log("✅ SUCCESS!");
        const res = await client.query("SELECT version()");
        console.log("Version:", res.rows[0].version);
        await client.end();
    } catch (e) {
        console.error("❌ FAIL:", e.message);
    }
}

test();
