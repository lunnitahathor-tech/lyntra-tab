
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const supabase = createClient(url, key);

async function check() {
    console.log("Checking boards and companies...");
    const { data: boards } = await supabase.from('eth_kanban_boards').select('company_id, name');
    const { data: companies } = await supabase.from('eth_companies').select('id, name');
    console.log("Boards:", JSON.stringify(boards, null, 2));
    console.log("Companies:", JSON.stringify(companies, null, 2));
}
check();
