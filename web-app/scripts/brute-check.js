
const { Client } = require("pg");

const PROJECT_REF = "frzccpazdqxkiwzdbsnn";
const PASSWORD = "686.Lyntraeli"; // Reverting to the one seen in logs if 123456789 fails

async function test(user, host, port, pwd) {
    console.log(`--- TEST: user=${user} host=${host} port=${port} pwd=${pwd} ---`);
    const client = new Client({
        user,
        host,
        password: pwd,
        database: "postgres",
        port,
        ssl: { rejectUnauthorized: false }
    });

    try {
        await client.connect();
        console.log("✅ SUCCESS");
        await client.end();
        return true;
    } catch (e) {
        console.log("❌ FAIL:", e.message);
        try { await client.end(); } catch { }
        return false;
    }
}

async function run() {
    const pwds = ["123456789", "686.Lyntraeli"];
    const hosts = [
        "aws-0-eu-central-1.pooler.supabase.com",
        "frzccpazdqxkiwzdbsnn.supabase.co"
    ];

    for (const pwd of pwds) {
        for (const host of hosts) {
            const user = host.includes("pooler") ? `postgres.${PROJECT_REF}` : "postgres";
            await test(user, host, 5432, pwd);
            if (host.includes("pooler")) {
                await test(user, host, 6543, pwd);
            }
        }
    }
}

run();
