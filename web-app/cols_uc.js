const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env' });
const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
s.from('eth_user_companies').select('*').limit(1).then(r => {
    console.log('UC_COLUMNS:');
    console.log(JSON.stringify(Object.keys(r.data[0]), null, 2));
});
