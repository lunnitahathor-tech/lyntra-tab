
import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
dotenv.config({ path: ".env" });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

async function check() {
    const email = "lunnitahathor@gmail.com";
    console.log(`Checking accounts for ${email}...`);

    const { data: eth_user } = await supabase
        .from("eth_users")
        .select("*")
        .eq("email", email)
        .maybeSingle();

    console.log("ETH_USER DB Record:", JSON.stringify(eth_user, null, 2));

    const { data: authUsers } = await supabase.auth.admin.listUsers();
    const authUser = authUsers.users.find(u => u.email === email);

    console.log("SUPABASE AUTH Record:", JSON.stringify(authUser, null, 2));

    if (eth_user && authUser) {
        if (eth_user.supabase_user_id !== authUser.id) {
            console.log("\n⚠️ MISMATCH DETECTED: eth_users.supabase_user_id does not match auth.users.id");
            console.log(`Expected: ${authUser.id}`);
            console.log(`Actual: ${eth_user.supabase_user_id}`);

            console.log("\n🔧 Fixing mismatch...");
            const { error } = await supabase
                .from("eth_users")
                .update({ supabase_user_id: authUser.id })
                .eq("id", eth_user.id);

            if (error) console.error("Error fixing:", error.message);
            else console.log("✅ Fixed! User should now be correctly authenticated in the context.");
        } else {
            console.log("\n✅ Auth ID is correctly linked.");
        }

        // Check permissions/memberships
        const { data: members } = await supabase
            .from("eth_user_companies")
            .select("company_id")
            .eq("user_id", eth_user.id);

        console.log(`\nMemberships found: ${members?.length || 0}`);
    }
}

check();
