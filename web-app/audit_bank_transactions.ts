import { supabaseAdmin } from './src/lib/supabase-admin';

async function audit() {
    console.log("--- AUDITORIA DE DATOS REALES ---");

    // 1. Get companies
    const { data: companies } = await supabaseAdmin.from('eth_companies').select('id, name');
    if (!companies || companies.length === 0) {
        console.log("No hay empresas configuradas.");
        return;
    }

    // 2. Por cada empresa, auditar transacciones
    for (const company of companies) {
        console.log(`\nEMPRESA: ${company.name} [${company.id}]`);
        
        const { count, error } = await supabaseAdmin
            .from('eth_bank_transactions')
            .select('*', { count: 'exact', head: true })
            .eq('company_id', company.id);

        if (error) {
            console.error("Error al contar transacciones:", error.message);
            continue;
        }

        console.log(`- Registros: ${count}`);

        if (count && count > 0) {
            const { data: stats } = await supabaseAdmin
                .from('eth_bank_transactions')
                .select('posted_at')
                .eq('company_id', company.id)
                .order('posted_at', { ascending: true });
            
            if (stats && stats.length > 0) {
                console.log(`- Desde: ${stats[0].posted_at}`);
                console.log(`- Hasta: ${stats[stats.length - 1].posted_at}`);
            }

            // Test filters
            const now = new Date();
            const last90 = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000).toISOString();
            
            const { count: count90 } = await supabaseAdmin
                .from('eth_bank_transactions')
                .select('*', { count: 'exact', head: true })
                .eq('company_id', company.id)
                .gte('posted_at', last90);
            
            console.log(`- Registros (u90d): ${count90 || 0}`);
        }
    }
}

audit().catch(console.error);
