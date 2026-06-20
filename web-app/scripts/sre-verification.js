
const { Client } = require("pg");

const connectionString = "postgresql://postgres.frzccpazdqxkiwzdbsnn:123456789@aws-0-eu-central-1.pooler.supabase.com:6543/postgres?pgbouncer=true";

async function test() {
    console.log("Testing connection with exact pooler string...");
    const client = new Client({
        connectionString,
        ssl: { rejectUnauthorized: false }
    });

    try {
        await client.connect();
        console.log("✅ CONNECTION OPTIMAL");
        const res = await client.query("SELECT current_user, inet_server_addr(), now()");
        console.log("Server Info:", res.rows[0]);
        await client.end();
    } catch (e) {
        console.log("❌ CONNECTION FAILED:", e.message);
        try { await client.end(); } catch { }
    }
}

test();
