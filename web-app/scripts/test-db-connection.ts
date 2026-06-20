
import { Client } from "pg";
import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

async function test() {
    const urls = [
        process.env.DATABASE_URL,
        process.env.DIRECT_URL
    ];

    for (const url of urls) {
        if (!url) continue;
        console.log("Testing:", url.replace(/:[^@]+@/, ":****@"));
        const client = new Client({ connectionString: url, ssl: { rejectUnauthorized: false } });
        try {
            await client.connect();
            console.log("✅ SUCCESS");
            await client.query("SELECT 1");
            await client.end();
        } catch (e: any) {
            console.log("❌ FAIL:", e.message);
            try { await client.end(); } catch { }
        }
    }
}
test();
