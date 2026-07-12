const { createClient } = require('@supabase/supabase-client');
require('dotenv').config();

async function check() {
    const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
    
    console.log("Checking 'bank_accounts'...");
    const { data: d1, error: e1 } = await supabase.from('bank_accounts').select('*').limit(1);
    if (e1) console.error("Error 'bank_accounts':", e1.message, e1.details, e1.hint);
    else console.log("'bank_accounts' exists. Count:", d1.length);

    console.log("\nChecking 'eth_bank_accounts'...");
    const { data: d2, error: e2 } = await supabase.from('eth_bank_accounts').select('*').limit(1);
    if (e2) console.error("Error 'eth_bank_accounts':", e2.message, e2.details, e2.hint);
    else console.log("'eth_bank_accounts' exists. Count:", d2.length);
}

check();
