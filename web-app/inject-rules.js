const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');

dotenv.config({ path: '.env.local' });
dotenv.config({ path: '.env' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const admin = createClient(supabaseUrl, supabaseKey);

async function run() {
    const { data: companies } = await admin.from('eth_companies').select('id').limit(1);
    if (!companies?.length) return console.log('No company');
    const companyId = companies[0].id;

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
        }
    ];

    const { error } = await admin.from('financial_rules').insert(templates);
    if (error) console.log('Error:', error.message);
    else console.log('Rules injected');
}

run();
