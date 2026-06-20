import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

async function testSupabase() {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) throw new Error("Missing Env");

    const supabase = createClient(url, key, { auth: { persistSession: false } });

    // Try to insert a calendar event
    const { data, error } = await supabase
        .from("eth_calendar_events")
        .insert({
            company_id: "00000000-0000-0000-0000-000000000000",
            title: "QA-EVENTO-001",
            description: "Test",
            event_type: "meeting",
            status: "scheduled",
            priority: "medium",
            start_date: new Date().toISOString(),
            end_date: null,
            all_day: false
        })
        .select()
        .single();

    if (error) {
        console.error("Test Error:", error);
    } else {
        console.log("Test Success:", data);
        
        // Clean it up
        await supabase.from("eth_calendar_events").delete().eq("id", data.id);
    }
}

testSupabase();
