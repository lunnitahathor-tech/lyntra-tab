const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
dotenv.config({ path: '.env.local' });
dotenv.config({ path: '.env' });

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function linkElizabethToAll() {
    const elizabethId = 'd60f83e2-1e60-45bc-9fd0-c356de52d382';
    console.log(`Linking Elizabeth Q. (${elizabethId}) to all companies...`);

    const { data: companies, error: cErr } = await supabase.from('eth_companies').select('id');
    if (cErr) {
        console.error("Error fetching companies:", cErr);
        return;
    }

    console.log(`Found ${companies.length} companies. Upserting memberships...`);

    const memberships = companies.map(c => ({
        user_id: elizabethId,
        company_id: c.id,
        role_in_co: 'admin',
        is_active: true,
        status: 'ACTIVE'
    }));

    const { data, error } = await supabase.from('eth_user_companies').upsert(memberships, { onConflict: 'user_id,company_id' });

    if (error) {
        console.error("Error upserting memberships:", error);
    } else {
        console.log("Successfully linked Elizabeth to all companies.");
    }
}

linkElizabethToAll();
