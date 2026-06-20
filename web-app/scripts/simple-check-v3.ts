
import { Client } from "pg";
import fs from "fs";

const PASSWORD = "686.Lyntraeli";
const PROJECT_REF = "frzccpazdqxkiwzdbsnn";

async function test(user: string, host: string, port: number) {
    const logMsg = `--- TEST: user=${user} host=${host} port=${port} ---\n`;
    fs.appendFileSync("scripts/detailed_log.txt", logMsg);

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
        fs.appendFileSync("scripts/detailed_log.txt", "✅ SUCCESS\n");
        await client.end();
    } catch (e: any) {
        fs.appendFileSync("scripts/detailed_log.txt", `❌ FAIL: ${e.message}\n`);
        try { await client.end(); } catch { }
    }
}

async function run() {
    fs.writeFileSync("scripts/detailed_log.txt", "START\n");
    await test(`postgres`, `${PROJECT_REF}.supabase.co`, 5432);
    await test(`postgres.${PROJECT_REF}`, `aws-0-eu-central-1.pooler.supabase.com`, 5432);
    await test(`postgres.${PROJECT_REF}`, `aws-0-eu-central-1.pooler.supabase.com`, 6543);
    fs.appendFileSync("scripts/detailed_log.txt", "DONE\n");
}

run();
