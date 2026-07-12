const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function inspectUser() {
    console.log('--- 👤 INSPECCIONANDO USUARIO "Elizabeth Admin" ---');
    try {
        const { data: users, error: userErr } = await supabase
            .from('eth_users')
            .select('*')
            .ilike('full_name', '%Elizabeth%');
        
        if (userErr) throw userErr;
        
        if (users.length === 0) {
            console.log('No se encontró a Elizabeth en eth_users.');
            return;
        }

        const user = users[0];
        console.log(`Usuario Encontrado: ${user.full_name} (ID: ${user.id}, SupaID: ${user.supabase_user_id})`);

        const { data: userComps, error: compErr } = await supabase
            .from('eth_user_companies')
            .select('company_id, role')
            .eq('user_id', user.id);
        
        if (compErr) throw compErr;
        console.log(`Empresas Vinculadas (${userComps.length}):`, userComps);

    } catch (e) {
        console.error(e);
    }
}

inspectUser();
