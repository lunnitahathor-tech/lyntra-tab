
import { Client } from "pg";
import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

async function verify() {
    console.log("--- LYNTRA SRE VERIFICATION REPORT ---");

    // 1. Connection Test
    const dbUrl = process.env.DATABASE_URL || "";
    console.log(`Auditing DATABASE_URL: ${dbUrl.replace(/:[^@]+@/, ":****@")}`);

    const client = new Client({
        connectionString: dbUrl,
        ssl: { rejectUnauthorized: false }
    });

    let dbVerdict = "🔴 FAILED";
    try {
        await client.connect();
        dbVerdict = "🟢 OPTIMAL";
        await client.end();
    } catch (e: any) {
        dbVerdict = `🔴 FAILED (${e.message})`;
    }

    // 2. Identity Test
    const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    let authVerdict = "🔴 FAILED";
    try {
        const { data, error } = await supabase
            .from("eth_users")
            .select("security_level")
            .eq("email", "lunnitahathor@gmail.com")
            .single();

        if (data && data.security_level === 9) {
            authVerdict = "🟢 OPTIMAL (Level 9)";
        } else {
            authVerdict = `🟡 SUBOPTIMAL (Level ${data?.security_level})`;
        }
    } catch (e: any) {
        authVerdict = `🔴 FAILED (${e.message})`;
    }

    console.log(`\nDATABASE CONNECTION: ${dbVerdict}`);
    console.log(`IDENTITY SYNC: ${authVerdict}`);
    console.log("\n--- REPORT END ---");
}

verify();
