import { supabaseAdmin } from './src/lib/supabase-admin';

async function inspectData() {
    console.log("--- INSPECCIÓN DE DATOS CASH FLOW ---");

    // 1. Get active companies
    const { data: companies } = await supabaseAdmin.from('eth_companies').select('id, name').limit(5);
    console.log("\nEmpresas disponibles:", companies?.map(c => `${c.name} (${c.id})`));

    if (!companies || companies.length === 0) return;

    for (const company of companies) {
        console.log(`\nAnalizando: ${company.name} [${company.id}]`);
        
        // Count transactions
        const { count, error: countError } = await supabaseAdmin
            .from('eth_bank_transactions')
            .select('*', { count: 'exact', head: true })
            .eq('company_id', company.id);
        
        console.log(`Total transacciones: ${count || 0}`);

        if (count && count > 0) {
            const { data: range } = await supabaseAdmin
                .from('eth_bank_transactions')
                .select('posted_at')
                .eq('company_id', company.id)
                .order('posted_at', { ascending: true });
            
            if (range && range.length > 0) {
                console.log(`Desde: ${range[0].posted_at}`);
                console.log(`Hasta: ${range[range.length - 1].posted_at}`);
            }

            // Check Join with products
            const { data: joined, error: joinError } = await supabaseAdmin
                .from('eth_bank_transactions')
                .select(`
                    id,
                    product_id,
                    eth_bank_products!inner (
                        id,
                        name,
                        company_id
                    )
                `)
                .eq('company_id', company.id)
                .limit(5);
            
            console.log(`Registros con Join exitoso: ${joined?.length || 0}`);
            if (joinError) console.error("Error en Join:", joinError.message);
        }
    }
}

inspectData().catch(console.error);
