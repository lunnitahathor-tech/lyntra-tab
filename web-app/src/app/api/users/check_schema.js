
const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
dotenv.config({ path: '.env.local' });

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function checkSchema() {
    console.log("Checking eth_user_companies columns...");
    const { data: cols, error: err } = await supabase.rpc('get_table_columns', { table_name: 'eth_user_companies' });
    if (err) {
        // Fallback: try to select one row
        const { data, error } = await supabase.from('eth_user_companies').select('*').limit(1);
        console.log("Columns (from sample):", Object.keys(data?.[0] || {}));
        if (error) console.error("Error fetching sample:", error);
    } else {
        console.log("Columns:", cols);
    }

    console.log("Checking unique constraints...");
    const { data: constraints, error: cErr } = await supabase.from('pg_constraint').select('*').limit(10); // Generic check won't work easily here
}

checkSchema();
