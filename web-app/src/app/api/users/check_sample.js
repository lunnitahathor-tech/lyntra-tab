
const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
dotenv.config({ path: '.env.local' });
dotenv.config({ path: '.env' });

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function checkSample() {
    const email = 'lunnitahathor@gmail.com';
    console.log(`--- Searching for user ${email} ---`);
    const { data: uData, error: uError } = await supabase.from('eth_users').select('*').eq('email', email);
    if (uError) console.error("Error U:", uError);
    else {
        console.log("Found matches:", uData?.length);
        uData?.forEach(u => {
            console.log(`User ID: ${u.id} | Name: ${u.full_name} | Security: ${u.security_level}`);
        });
    }

    console.log("\n--- Checking Total Companies ---");
    const { data: cData } = await supabase.from('eth_companies').select('id, name');
    console.log("Total companies in DB:", cData?.length);
    cData?.forEach(c => console.log(`- ${c.name} (${c.id})`));
}

checkSample();
