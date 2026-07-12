
const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '.env') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function inspect() {
  const tables = ['cash_balances', 'eth_account_balances', 'account_balances', 'eth_bank_accounts'];
  for (const table of tables) {
    console.log(`\n--- Inspecting table: ${table} ---`);
    const { data, error } = await supabase.from(table).select('*').limit(1);
    if (error) {
      console.log(`❌ Error: ${error.code} - ${error.message}`);
    } else if (data && data.length > 0) {
      console.log(`✅ Table exists. Columns:`);
      console.log(Object.keys(data[0]));
    } else {
      console.log(`✅ Table exists but is empty.`);
    }
  }
}

inspect();
