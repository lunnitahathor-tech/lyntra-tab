
import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
dotenv.config({ path: ".env" });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

async function checkRelations() {
    console.log("Checking eth_user_companies table...");
    const { data: cols, error } = await supabase.from("eth_user_companies").select("*").limit(1);
    if (error) {
        console.error("Error accessing eth_user_companies:", error);
    } else {
        console.log("eth_user_companies columns:", Object.keys(cols[0] || {}));
    }

    console.log("\nTesting join query...");
    // Use a known user ID from previous check: 00000000-0000-0000-0000-000000000001
    const testId = "00000000-0000-0000-0000-000000000001";
    const { data, error: joinError } = await supabase
        .from("eth_users")
        .select("*, eth_user_companies(*)")
        .eq("id", testId)
        .single();

    if (joinError) {
        console.error("Join Query Error:", joinError);
    } else {
        console.log("Join Query Success!");
    }
}

checkRelations();
