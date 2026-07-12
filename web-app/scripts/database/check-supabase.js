const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
const path = require('path');

// Cargar variables de entorno desde .env
dotenv.config({ path: path.resolve(__dirname, '.env') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Error: NEXT_PUBLIC_SUPABASE_URL o las claves de Supabase no están definidas en el .env');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkConnection() {
    console.log('--- 🛡️ COMPROBACIÓN DE CONEXIÓN SUPABASE ---');
    console.log(`URL: ${supabaseUrl}`);
    console.log('Intentando conectar...');

    try {
        // Intentar listar las tablas o hacer una query simple
        const { data, error } = await supabase.from('companies').select('count', { count: 'exact', head: true });

        if (error) {
            if (error.code === 'PGRST116') {
                console.log('✅ Conexión exitosa, pero la tabla "companies" no existe o no tiene permisos de lectura.');
            } else {
                console.error('❌ Error al conectar con Supabase:', error.message);
                console.error('Código de error:', error.code);
            }
        } else {
            console.log('✅ ¡Conexión exitosa! Supabase responde correctamente.');
            console.log(`Información: Se detectaron registros en la tabla "companies".`);
        }

        // Comprobación de autenticación
        console.log('\n--- 🔐 COMPROBACIÓN DE AUTH ---');
        const { data: authData, error: authError } = await supabase.auth.getSession();
        if (authError) {
            console.error('❌ Error al obtener sesión:', authError.message);
        } else {
            console.log('✅ Servicio de Auth disponible.');
        }

    } catch (err) {
        console.error('💥 Error inesperado:', err.message);
    }
}

checkConnection();
