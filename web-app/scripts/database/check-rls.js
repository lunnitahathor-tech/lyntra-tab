const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkRLS() {
    console.log('--- 🛡️ VERIFICANDO RLS EN TABLA "bank_accounts" ---');
    try {
        const { data, error } = await supabase.rpc('get_policies', { table_name: 'bank_accounts' });
        // RPC get_policies might not exist, trying direct query to pg_policies if it's open (usually not)
        const { data: policies, error: polErr } = await supabase
            .from('pg_policies')
            .select('*')
            .eq('tablename', 'bank_accounts');
        
        if (polErr) {
            console.log('No se pudo leer pg_policies directamente (esperado sin permisos admin en API).');
            // Intentamos una inserción o selección con el anon key vs service role para notar diferencia.
        } else {
            console.log('Políticas RLS en bank_accounts:', policies);
        }
        
        // Comprobación práctica: select con service role vs select con anon key
        const { data: srData, error: srErr } = await supabase.from('bank_accounts').select('*');
        console.log(`Service Role Result: ${srErr ? 'ERROR: ' + srErr.message : 'OK (' + srData.length + ' filas)'}`);

        const anonClient = createClient(supabaseUrl, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
        const { data: anData, error: anErr } = await anonClient.from('bank_accounts').select('*');
        console.log(`Anon Key Result: ${anErr ? 'ERROR: ' + anErr.message : 'OK (' + anData.length + ' filas)'}`);

    } catch (e) {
        console.error(e);
    }
}

checkRLS();
