const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function audit() {
  console.log('--- AUDITING USERS ---');
  
  // 1. Auth Users
  const { data: { users: authUsers }, error: authError } = await supabase.auth.admin.listUsers();
  if (authError) {
    console.error('Auth check error:', authError);
  } else {
    console.log(`\nAUTH.USERS (${authUsers.length}):`);
    authUsers.forEach(u => console.log(`- ${u.email} [${u.id}]`));
  }

  // 2. Profile Users
  const { data: ethUsers, error: ethError } = await supabase.from('eth_users').select('id, email, full_name, role');
  if (ethError) {
    console.error('eth_users check error:', ethError);
  } else {
    console.log(`\nETH_USERS (${ethUsers.length}):`);
    ethUsers.forEach(u => console.log(`- ${u.email} [${u.id}] - ${u.full_name} (${u.role})`));
  }
}

audit();
