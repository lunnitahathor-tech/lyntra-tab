const { createClient } = require("@supabase/supabase-js");
const dotenv = require("dotenv");

dotenv.config({ path: ".env.local" });

async function testSupabase() {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) throw new Error("Missing Env");

    const supabase = createClient(url, key, { auth: { persistSession: false } });

    // Test GET events logic similar to route.ts
    const { data: events, error } = await supabase
        .from("eth_calendar_events")
        .select("*")
        .limit(5);

    if (error) {
        console.error("Test Error:", error);
    } else {
        console.log("Found Events count:", events.length);
        if (events.length > 0) {
            console.log("Sample event:", events[0]);
        }
    }
}

testSupabase();
