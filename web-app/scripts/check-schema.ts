
import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
dotenv.config({ path: ".env" });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

async function checkSchema() {
    console.log("Checking eth_users columns...");
    const { data, error } = await supabase.rpc('get_table_columns', { table_name: 'eth_users' });
    // If RPC doesn't exist, we'll try a simple select
    if (error) {
        const { data: sample } = await supabase.from("eth_users").select("*").limit(1);
        if (sample && sample[0]) {
            console.log("Columns found in sample:", Object.keys(sample[0]));
        } else {
            console.log("No users found to check columns.");
        }
    } else {
        console.log("Columns via RPC:", data);
    }
}

checkSchema();
