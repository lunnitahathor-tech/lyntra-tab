
import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
dotenv.config({ path: ".env" });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

async function checkEmails() {
    console.log("Emails in eth_users:");
    const { data: ethUsers } = await supabase.from("eth_users").select("email");
    console.log(JSON.stringify(ethUsers, null, 2));

    console.log("\nEmails in users (via direct SQL if possible, or just checking eth_users for now):");
    // Prisma model User maps to table "users"
    const { data: publicUsers } = await supabase.from("users").select("email");
    console.log(JSON.stringify(publicUsers, null, 2));
}

checkEmails();
