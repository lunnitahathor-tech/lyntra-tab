
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

async function test() {
    console.log('Testing Supabase REST API...');
    const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
    const { data, error } = await supabase.from('eth_banks').select('*').limit(1);
    if (error) {
        console.error('❌ REST API Error:', error.message);
    } else {
        console.log('✅ REST API Success');
    }
}
test();
