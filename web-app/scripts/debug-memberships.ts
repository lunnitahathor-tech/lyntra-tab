
import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
dotenv.config({ path: ".env" });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const UID = "d60f83e2-1e60-45bc-9fd0-c356de52d382";

async function run() {
    const { data: comps } = await supabase
        .from("eth_companies")
        .select("id, name")
        .in("name", ["Nebula Systems SL", "Quantum Logistics", "EcoStream Energy", "Titan Builders", "Zenith Digital"]);

    if (!comps) return;

    for (const co of comps) {
        const { error } = await supabase
            .from("eth_user_companies")
            .upsert({ user_id: UID, company_id: co.id, role_in_co: "OWNER", is_active: true });

        if (error) console.log(`ERROR ${co.name}: ${error.message} (${error.code})`);
        else console.log(`SUCCESS ${co.name}`);
    }
}
run();
