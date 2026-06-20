
import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
dotenv.config({ path: ".env" });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

async function run() {
    const sql = `
    ALTER TABLE eth_companies ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "Public Select" ON eth_companies;
    CREATE POLICY "Public Select" ON eth_companies FOR SELECT USING (true);
  `;

    const { error } = await supabase.rpc('exec_sql', { sql });
    if (error) console.error("Error:", error.message);
    else console.log("✅ Policy updated successfully.");
}

run();
