
const { Client } = require('pg');

const PROJECT_REF = "frzccpazdqxkiwzdbsnn";
const HOST = "aws-0-eu-central-1.pooler.supabase.com";
const PWDS = ["Pescadogatuno", "123456789", "686.Lyntraeli"];
const PORTS = [5432, 6543];

async function probe() {
    process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
    for (const pwd of PWDS) {
        for (const port of PORTS) {
            const user = `postgres.${PROJECT_REF}`;
            console.log(`PROBING: User=${user}, Port=${port}, Pwd=${pwd.substring(0, 3)}...`);
            const client = new Client({
                host: HOST,
                port: port,
                user: user,
                password: pwd,
                database: "postgres",
                ssl: { rejectUnauthorized: false },
                connectionTimeoutMillis: 5000
            });
            try {
                await client.connect();
                console.log("\n💎 WINNER FOUND!");
                console.log(`PWD: ${pwd}`);
                console.log(`PORT: ${port}`);
                await client.end();
                process.exit(0);
            } catch (e) {
                console.log(`❌ FAIL: ${e.message.split('\n')[0]}`);
                try { await client.end(); } catch { }
            }
        }
    }
    console.log("\n🛑 NO WORKING COMBINATION FOUND ON AWS POOLER.");
}

probe();
