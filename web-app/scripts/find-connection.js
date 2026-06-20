
const { Client } = require('pg');

const PROJECT_REF = "frzccpazdqxkiwzdbsnn";
const HOSTS = [
    "aws-0-eu-central-1.pooler.supabase.com",
    `db.${PROJECT_REF}.supabase.co`,
    `${PROJECT_REF}.supabase.co`
];
const PWDS = ["123456789", "686.Lyntraeli"];
const USERS = [`postgres.${PROJECT_REF}`, "postgres"];
const PORTS = [6543, 5432];

async function findWorking() {
    process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
    for (const host of HOSTS) {
        for (const pwd of PWDS) {
            for (const user of USERS) {
                for (const port of PORTS) {
                    console.log(`Trying: host=${host}, user=${user}, port=${port}, pwd=${pwd}`);
                    const client = new Client({
                        host: host,
                        port: port,
                        user: user,
                        password: pwd,
                        database: "postgres",
                        ssl: { rejectUnauthorized: false }
                    });
                    try {
                        await client.connect();
                        console.log("✅ SUCCESS!");
                        await client.end();
                        console.log(`WORKING COMBINATION:`);
                        console.log(`postgresql://${user}:${pwd}@${host}:${port}/postgres`);
                        return;
                    } catch (e) {
                        console.log(`❌ FAIL: ${e.message}`);
                        try { await client.end(); } catch { }
                    }
                }
            }
        }
    }
}

findWorking();
