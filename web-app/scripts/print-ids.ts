
import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
dotenv.config({ path: ".env" });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

async function check() {
    const { data: eth } = await supabase.from("eth_users").select("id, supabase_user_id").eq("email", "lunnitahathor@gmail.com").maybeSingle();
    const { data: authList } = await supabase.auth.admin.listUsers();
    const auth = authList.users.find(u => u.email === "lunnitahathor@gmail.com");

    console.log("-----------------------------------------");
    console.log("USER: lunnitahathor@gmail.com");
    console.log("ETH_ID:      ", eth?.id);
    console.log("ETH_SUPA_ID: ", eth?.supabase_user_id);
    if (auth) {
        console.log("AUTH_ID:     ", auth.id);
    } else {
        console.log("AUTH_ID:      NOT FOUND");
    }
    console.log("-----------------------------------------");

    if (auth && eth && eth.supabase_user_id !== auth.id) {
        console.log("!!! MISMATCH !!!");
        await supabase.from("eth_users").update({ supabase_user_id: auth.id }).eq("id", eth.id);
        console.log("Fixed mismatch.");
    }
}
check();
