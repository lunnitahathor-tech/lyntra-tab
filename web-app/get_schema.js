const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

require('dotenv').config({ path: '.env.local' });

async function main() {
    const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL,
        process.env.SUPABASE_SERVICE_ROLE_KEY
    );

    console.log("Fetching schema...");

    // En supabase podemos usar rpc si existe, o consultar la metadata. Supabase no expone information_schema por REST API por defecto.
    // Pero sí podemos ejecutar un query directo si usamos Prisma, que se conecta por Postgres.
    console.log("Try with Prisma...");
}
main();
