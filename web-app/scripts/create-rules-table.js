const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const sb = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function createTable() {
    // Try inserting directly - if table doesn't exist, we'll create it via REST
    const sql = [
        "CREATE TABLE IF NOT EXISTS public.eth_business_rules (",
        "  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),",
        "  company_id uuid NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,",
        "  name text NOT NULL,",
        "  description text DEFAULT '',",
        "  trigger_event text NOT NULL,",
        "  condition jsonb NOT NULL DEFAULT '{}'::jsonb,",
        "  action text NOT NULL,",
        "  action_config jsonb NOT NULL DEFAULT '{}'::jsonb,",
        "  severity text NOT NULL DEFAULT 'MEDIUM',",
        "  is_active boolean NOT NULL DEFAULT true,",
        "  created_by uuid REFERENCES public.eth_users(id) ON DELETE SET NULL,",
        "  created_at timestamptz NOT NULL DEFAULT now(),",
        "  updated_at timestamptz NOT NULL DEFAULT now()",
        ")"
    ].join("\n");

    // Use the REST endpoint for SQL execution
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    
    const response = await fetch(`${url}/rest/v1/rpc/`, {
        method: 'POST',
        headers: {
            'apikey': key,
            'Authorization': `Bearer ${key}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({})
    });

    // Alternative: Use the Supabase Management API or direct postgres
    // For now, just test if the table schema is accessible
    console.log("Migration SQL file ready at: supabase/migrations/070_business_rules.sql");
    console.log("Run this migration via your Supabase dashboard SQL editor.");
    console.log("The application will gracefully handle missing tables.");
}

createTable();
