
import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
dotenv.config({ path: ".env" });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

async function check() {
    const email = "lunnitahathor@gmail.com";
    console.log(`Checking session for ${email}...`);

    // 1. Auth Record
    const { data: authUsers } = await supabase.auth.admin.listUsers();
    const authUser = authUsers.users.find(u => u.email === email);
    if (!authUser) {
        console.error("Auth user not found");
        return;
    }
    console.log(`Auth ID: ${authUser.id}`);

    // 2. Profile Record
    const { data: eth_user } = await supabase
        .from("eth_users")
        .select("*")
        .eq("supabase_user_id", authUser.id)
        .maybeSingle();

    if (!eth_user) {
        console.log("❌ Profile NOT FOUND for supabase_user_id");

        // Check by email
        const { data: byEmail } = await supabase.from("eth_users").select("*").eq("email", email).maybeSingle();
        if (byEmail) {
            console.log(`⚠️ Found by email but mismatch in supabase_user_id: ${byEmail.supabase_user_id}`);
        }
    } else {
        console.log(`✅ Profile found: ${eth_user.email} (Level: ${eth_user.security_level})`);

        // 3. Memberships
        const { data: members } = await supabase
            .from("eth_user_companies")
            .select("company_id")
            .eq("user_id", eth_user.id);

        console.log(`Memberships: ${members?.length || 0}`);

        // 4. All Companies (Superadmin check)
        const { data: all } = await supabase.from("eth_companies").select("id");
        console.log(`Total companies in DB: ${all?.length || 0}`);
    }
}

check();
