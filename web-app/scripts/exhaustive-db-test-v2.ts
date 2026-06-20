
import { Client } from "pg";
import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

const PASSWORD = "Pescadogatuno";
const PROJECT_REF = "frzccpazdqxkiwzdbsnn";
const ENCODED_PWD = encodeURIComponent(PASSWORD);

async function testCombination(host: string, port: number, user: string, db: string = "postgres") {
    console.log(`Testing: host=${host}, port=${port}, user=${user}, db=${db}`);
    const client = new Client({
        host,
        port,
        user,
        password: PASSWORD,
        database: db,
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
    process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

    console.log("--- STARTING EXHAUSTIVE TEST ---");

    // 1. Pooler - Transaction Mode (6543)
    await testCombination("aws-0-eu-central-1.pooler.supabase.com", 6543, `postgres.${PROJECT_REF}`);

    // 2. Pooler - Session Mode (5432)
    await testCombination("aws-0-eu-central-1.pooler.supabase.com", 5432, `postgres.${PROJECT_REF}`);

    // 3. Direct Host - user 'postgres'
    await testCombination(`${PROJECT_REF}.supabase.co`, 5432, "postgres");

    // 4. Direct Host - user 'postgres.ref'
    await testCombination(`${PROJECT_REF}.supabase.co`, 5432, `postgres.${PROJECT_REF}`);

    // 5. Try 'db' prefix (sometimes used)
    await testCombination(`db.${PROJECT_REF}.supabase.co`, 5432, "postgres");

    console.log("--- END ---");
}

run();
