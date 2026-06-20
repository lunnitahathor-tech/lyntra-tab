
import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
dotenv.config({ path: ".env" });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const EMAIL = "lunnitahathor@gmail.com";

async function run() {
    console.log(`🔧 Fixing profile for ${EMAIL}`);

    const { data: user } = await supabase.from("eth_users").select("*").eq("email", EMAIL).maybeSingle();
    if (!user) {
        console.error("User not found in eth_users");
        return;
    }

    const { data: authList } = await supabase.auth.admin.listUsers();
    const auth = authList.users.find(u => u.email === EMAIL);

    if (!auth) {
        console.error("Auth user not found");
        return;
    }

    console.log(`Setting supabase_user_id to ${auth.id}`);

    const { error } = await supabase.from("eth_users").update({
        supabase_user_id: auth.id,
        full_name: "Elizabeth",
        role: "DIRECTORA DE TESORERÍA",
        security_level: 9,
        is_active: true
    }).eq("id", user.id);

    if (error) console.error("Error updating:", error.message);
    else console.log("✅ Profile fixed and elevated to Level 9.");
}

run();
