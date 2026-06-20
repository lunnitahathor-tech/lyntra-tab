
import { Client } from "pg";
import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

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
    // Both common Supabase pooler patterns
    await test(`postgres.${PROJECT_REF}`, "aws-0-eu-central-1.pooler.supabase.com", 5432);
    await test(`postgres.${PROJECT_REF}`, "aws-0-eu-central-1.pooler.supabase.com", 6543);
    await test(`postgres`, "aws-0-eu-central-1.pooler.supabase.com", 5432);
}

run();
