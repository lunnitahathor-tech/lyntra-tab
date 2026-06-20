
const { Client } = require('pg');

const PROJECT_REF = "frzccpazdqxkiwzdbsnn";
const PWDS = ["123456789", "686.Lyntraeli"];
const USERS = [`postgres.${PROJECT_REF}`, "postgres"];
const PORTS = [6543, 5432];

async function runTest() {
    process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

    for (const pwd of PWDS) {
        for (const user of USERS) {
            for (const port of PORTS) {
                console.log(`\n--- TEST: user=${user} port=${port} pwd=${pwd} ---`);
                const client = new Client({
                    host: "aws-0-eu-central-1.pooler.supabase.com",
                    port,
                    user,
                    password: pwd,
                    database: "postgres",
                    ssl: { rejectUnauthorized: false }
                });

                try {
                    console.log("Connecting...");
                    await client.connect();
                    console.log("✅ SUCCESS!");
                    await client.end();
                    console.log("!!! WORKING COMBINATION FOUND !!!");
                    return;
                } catch (e) {
                    console.log(`❌ FAIL: ${e.message}`);
                    try { await client.end(); } catch { }
                }
            }
        }
    }
    console.log("\n❌ ALL COMBINATIONS FAILED");
}

runTest();
