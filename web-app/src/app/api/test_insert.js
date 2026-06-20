const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
const path = require('path');

// Go up from src/app/api to root where .env is
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
    console.error("Missing keys. URL:", url, "Key present:", !!key);
    console.log("Resolved Path:", path.resolve(__dirname, '../../../.env'));
    process.exit(1);
}

const supabase = createClient(url, key);

async function testInsert() {
    const testEmail = `test_${Date.now()}@lyntra.io`;
    console.log(`Testing insert for ${testEmail}...`);

    try {
        // 1. Create Auth
        const { data: auth, error: authErr } = await supabase.auth.admin.createUser({
            email: testEmail,
            password: 'TestPassword123!',
            email_confirm: true
        });

        if (authErr) {
            console.error("Auth Error:", authErr.message);
            return;
        }

        const userId = auth.user.id;
        console.log("Auth User Created:", userId);

        // 2. Insert into eth_users
        const { data, error } = await supabase
            .from('eth_users')
            .insert({
                id: userId,
                supabase_user_id: userId,
                email: testEmail,
                full_name: 'Test Automatic',
                role: 'Operador',
                security_level: 1,
                status: 'ACTIVE'
            })
            .select();

        if (error) {
            console.error("DB Error:", error.message);
            console.log("Details:", error);
        } else {
            console.log("Insert Success:", data);
        }

        // Cleanup
        await supabase.auth.admin.deleteUser(userId);
        console.log("Test user cleaned up.");

    } catch (e) {
        console.error("Fatal Error:", e);
    }
}

testInsert();
