
const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '.env') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function inspect() {
  const table = 'cash_balances';
  console.log(`\n--- Inspecting table: ${table} ---`);
  // Use RPC or a raw query to get columns if select fails or is empty
  const { data, error } = await supabase.from(table).select('*').limit(1);
  if (error) {
    console.log(`❌ Error: ${error.code} - ${error.message}`);
  } else {
    console.log(`✅ Table exists.`);
    // Probamos a insertar un registro nulo o algo para ver el error de esquema si está vacía
    // O mejor, intentamos leer de information_schema si tenemos permisos
  }
}

inspect();
