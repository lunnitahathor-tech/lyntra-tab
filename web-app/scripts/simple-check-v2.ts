
import { Client } from "pg";

const PASSWORD = "686.Lyntraeli";
const PROJECT_REF = "frzccpazdqxkiwzdbsnn";

async function test(user: string, host: string, port: number) {
    console.log(`--- TEST: user=${user} host=${host} port=${port} ---`);
    const client = new Client({
        user,
        host,
        password: PASSWORD,
        database: "postgres",
        port,
        ssl: { rejectUnauthorized: false }
    });

    try {
        await client.connect();
        console.log("✅ SUCCESS");
        await client.end();
    } catch (e: any) {
        console.log("❌ FAIL:", e.message);
        try { await client.end(); } catch { }
    }
}

async function run() {
    await test(`postgres`, `db.${PROJECT_REF}.supabase.co`, 5432);
    await test(`postgres.${PROJECT_REF}`, `aws-0-eu-central-1.pooler.supabase.com`, 5432);
}

run();
