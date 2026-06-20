
const { Client } = require('pg');

const PROJECT_REF = "frzccpazdqxkiwzdbsnn";
const HOSTS = [
    "aws-0-eu-central-1.pooler.supabase.com",
    `db.${PROJECT_REF}.supabase.co`
];
const PWDS = ["Pescadogatuno", "123456789"];
const USERS = [`postgres.${PROJECT_REF}`, "postgres"];
const PORTS = [5432, 6543];

async function findWorking() {
    process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
    console.log("🚀 [SRE] Starting Connection Diagnostic with new password...");

    for (const host of HOSTS) {
        for (const pwd of PWDS) {
            for (const user of USERS) {
                for (const port of PORTS) {
                    process.stdout.write(`Trying: host=${host}, user=${user}, port=${port}, pwd=${pwd.substring(0, 3)}... `);
                    const client = new Client({
                        host: host,
                        port: port,
                        user: user,
                        password: pwd,
                        database: "postgres",
                        ssl: { rejectUnauthorized: false },
                        connectionTimeoutMillis: 5000
                    });
                    try {
                        await client.connect();
                        console.log("✅ SUCCESS!");
                        await client.end();
                        console.log(`\n🏆 WORKING COMBINATION FOUND:`);
                        console.log(`URL: postgresql://${user}:${pwd}@${host}:${port}/postgres`);
                        return;
                    } catch (e) {
                        console.log(`❌ FAIL: ${e.message.split('\n')[0]}`);
                        try { await client.end(); } catch { }
                    }
                }
            }
        }
    }
    console.log("\n🔴 ALL COMBINATIONS FAILED. Please verify project settings in Supabase dashboard.");
}

findWorking();
