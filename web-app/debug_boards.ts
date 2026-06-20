
import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(url, key);

async function checkBoards() {
    console.log("Checking eth_kanban_boards...");
    const { data, error } = await supabase.from('eth_kanban_boards').select('id, name, company_id, is_active');
    if (error) {
        console.error("Error:", error);
    } else {
        console.log("Boards found:", JSON.stringify(data, null, 2));
    }
}

checkBoards();
