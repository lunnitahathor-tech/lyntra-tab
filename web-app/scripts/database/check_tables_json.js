const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '.env') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function inspect() {
  const result = {};
  const tables = [
    'bank_transactions', 
    'eth_bank_transactions', 
    'eth_bank_accounts', 
    'eth_bank_products',
    'eth_banks',
    'cash_balances',
    'eth_account_balances',
    'bank_movements',
    'eth_bank_movements'
  ];
  for (const table of tables) {
    const { data, error } = await supabase.from(table).select('*').limit(1);
    if (error) {
      result[table] = { error: error.message };
    } else if (data && data.length > 0) {
      result[table] = { columns: Object.keys(data[0]), sample: data[0] };
    } else {
      result[table] = { msg: "Empty" };
    }
  }
  fs.writeFileSync('tables_inspect.json', JSON.stringify(result, null, 2));
}

inspect();
