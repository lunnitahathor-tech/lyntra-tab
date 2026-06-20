const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkUsers() {
  console.log('--- Checking eth_users table ---');
  const { data, error } = await supabase.from('eth_users').select('id, email, full_name, role, status, is_active');
  if (error) {
    console.error('Error fetching users:', error);
  } else {
    console.log(`Found ${data.length} users:`);
    console.table(data);
  }
}

checkUsers();
