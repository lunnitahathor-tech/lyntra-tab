import { supabaseAdmin } from './src/lib/supabase-admin';

async function verify() {
    console.log("=== VERIFICACIÓN FINAL DE DATOS ===");
    
    // 1. List companies with transaction counts
    const { data: companies } = await supabaseAdmin.from('eth_companies').select('id, name, code');
    if (!companies) return console.log("No companies found");

    for (const comp of companies) {
        const { count } = await supabaseAdmin
            .from('eth_bank_transactions')
            .select('*', { count: 'exact', head: true })
            .eq('company_id', comp.id);
        
        console.log(`\nCompany: ${comp.name} (${comp.code})`);
        console.log(`- ID: ${comp.id}`);
        console.log(`- Transactions Count: ${count || 0}`);

        if (count && count > 0) {
            const { data: dates } = await supabaseAdmin
                .from('eth_bank_transactions')
                .select('booking_date')
                .eq('company_id', comp.id)
                .order('booking_date', { ascending: true });
            
            if (dates && dates.length > 0) {
                console.log(`- First transaction: ${dates[0].booking_date}`);
                console.log(`- Last transaction: ${dates[dates.length - 1].booking_date}`);
            }
        }
    }
}

verify().catch(console.error);
