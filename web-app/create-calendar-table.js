const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const supabaseUrl = "https://frzccpazdqxkiwzdbsnn.supabase.co";
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "YOUR_SUPABASE_SERVICE_ROLE_KEY";

const supabase = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false } });

const sql = fs.readFileSync("sql/create_calendar_events.sql", "utf8");

async function main() {
    console.log("Ejecutando DDL para crear eth_calendar_events...");
    
    const { data, error } = await supabase.rpc("exec_sql", { sql_text: sql }).catch(() => ({ data: null, error: "no_exec_sql_rpc" }));
    
    if (error === "no_exec_sql_rpc" || error) {
        // Try running statement by statement using pg directly
        console.log("RPC exec_sql no disponible, intentando vía statements individuales...");
        
        // Split SQL into individual statements for testing
        const statements = [
            `CREATE TABLE IF NOT EXISTS public.eth_calendar_events (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                company_id UUID NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
                title TEXT NOT NULL,
                description TEXT,
                event_type TEXT NOT NULL DEFAULT 'meeting' CHECK (event_type IN ('meeting', 'reminder', 'deadline', 'task', 'finance', 'compliance', 'custom')),
                status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('pending', 'scheduled', 'done', 'cancelled', 'overdue')),
                priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'critical')),
                start_date TIMESTAMPTZ NOT NULL,
                end_date TIMESTAMPTZ,
                all_day BOOLEAN NOT NULL DEFAULT false,
                assigned_user_id UUID REFERENCES public.eth_users(id) ON DELETE SET NULL,
                tags TEXT[],
                color TEXT,
                created_by UUID REFERENCES public.eth_users(id) ON DELETE SET NULL,
                created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
                updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
            )`,
        ];
        
        // We can't run DDL directly via REST. Let's test if the table can be accessed by inserting
        // First, let's check if there's an eth_v_calendar_events view we can understand
        const { data: viewTest, error: viewErr } = await supabase
            .from("eth_v_calendar_events")
            .select("*")
            .limit(1);
        
        console.log("eth_v_calendar_events SELECT test:", viewErr ? `ERROR: ${viewErr.message}` : `OK, rows: ${viewTest?.length}`);
        if (viewTest && viewTest.length > 0) {
            console.log("Sample row columns:", Object.keys(viewTest[0]));
        }

        // Check if we can use the pg RPC to run DDL
        const { data: rpcData, error: rpcErr } = await supabase.rpc("run_ddl", { ddl: "SELECT 1" }).catch(e => ({ data: null, error: e.message }));
        console.log("run_ddl RPC:", rpcErr || rpcData);
    } else {
        console.log("DDL ejecutado:", data);
    }
}

main();
