
import { Client } from "pg";
import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

const PASSWORD = "686.Lyntraeli";
const PROJECT_REF = "frzccpazdqxkiwzdbsnn";

async function testCombination(host: string, port: number, user: string) {
    console.log(`Testing: host=${host}, port=${port}, user=${user}`);
    const client = new Client({
        host,
        port,
        user,
        password: PASSWORD,
        database: "postgres",
        ssl: { rejectUnauthorized: false }
    });

    try {
        await client.connect();
        console.log("✅ SUCCESS!");
        await client.end();
        return true;
    } catch (e: any) {
        console.log("❌ FAIL:", e.message);
        try { await client.end(); } catch { }
        return false;
    }
}

async function run() {
    // 1. Pooler Frankfurt - Session Mode
    await testCombination("aws-0-eu-central-1.pooler.supabase.com", 5432, `postgres.${PROJECT_REF}`);

    // 2. Pooler Frankfurt - Transaction Mode
    await testCombination("aws-0-eu-central-1.pooler.supabase.com", 6543, `postgres.${PROJECT_REF}`);

    // 3. Direct (might fail if IPv6 only)
    await testCombination(`${PROJECT_REF}.supabase.co`, 5432, "postgres");

    // 4. Try with just 'postgres' on pooler (unlikely but worth a shot)
    await testCombination("aws-0-eu-central-1.pooler.supabase.com", 5432, "postgres");
}

run();
