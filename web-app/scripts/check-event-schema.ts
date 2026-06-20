
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(url!, key!);

async function checkSchema() {
    const { data, error } = await supabase
        .from("eth_calendar_events")
        .select("*")
        .limit(1);

    if (error) {
        console.error("Error fetching event:", error.message);
    } else {
        console.log("Sample Event Columns:", Object.keys(data?.[0] || {}));
        console.log("Full Sample Data:", data?.[0]);
    }
}

checkSchema();
