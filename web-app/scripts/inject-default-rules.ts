import { getSupabaseAdmin } from './src/lib/supabase/admin';

async function run() {
    const admin = getSupabaseAdmin();
    
    const { data: companies } = await admin.from('eth_companies').select('id').limit(1);
    if (!companies?.length) {
        console.log('❌ No company found');
        return;
    }
    
    const companyId = companies[0].id;
    
    // Clear existing for testing
    await admin.from('financial_rules').delete().eq('company_id', companyId);

    const templates = [
        { 
            company_id: companyId, 
            name: 'DETECCIÓN NÓMINAS', 
            trigger_type: 'DESCRIPTION', 
            logic_operator: 'CONTAINS', 
            logic_value: 'NOMINA', 
            action_type: 'CATEGORY', 
            action_value: 'Gtos. Personal', 
            priority: 1, 
            scope: 'GLOBAL' 
        },
        { 
            company_id: companyId, 
            name: 'ALERTA ALTA EXPOSICIÓN', 
            trigger_type: 'AMOUNT', 
            logic_operator: 'GREATER_THAN', 
            logic_value: '100000', 
            action_type: 'ALERT', 
            action_value: 'CRITICAL', 
            priority: 3, 
            scope: 'GLOBAL' 
        },
        { 
            company_id: companyId, 
            name: 'TRASPASO INTERNO NEXUS', 
            trigger_type: 'DESCRIPTION', 
            logic_operator: 'CONTAINS', 
            logic_value: 'TRASPASO', 
            action_type: 'INTERNAL_TRANSFER', 
            action_value: 'TREASURY_SWEEP', 
            priority: 2, 
            scope: 'COMPANY' 
        }
    ];

    const { error } = await admin.from('financial_rules').insert(templates);
    
    if (error) {
        console.log('❌ Error injecting rules:', error.message);
    } else {
        console.log('✅ Default rules injected successfully');
    }
}

run();
