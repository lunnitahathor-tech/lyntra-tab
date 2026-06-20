
const { Client } = require('pg');

const ips = ["18.198.30.239", "52.59.152.35", "18.198.145.223"];
const user = "postgres.frzccpazdqxkiwzdbsnn";
const pwd = "Pescadogatuno";

async function testIps() {
    process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
    for (const ip of ips) {
        console.log(`Testing IP: ${ip}`);
        const client = new Client({
            host: ip,
            port: 5432,
            user,
            password: pwd,
            database: "postgres",
            ssl: { rejectUnauthorized: false }
        });
        try {
            await client.connect();
            console.log(`✅ SUCCESS with IP ${ip}`);
            await client.end();
            return;
        } catch (e) {
            console.log(`❌ FAIL: ${e.message}`);
            try { await client.end(); } catch { }
        }
    }
}

testIps();
