
import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
dotenv.config({ path: ".env" });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const UID = "d60f83e2-1e60-45bc-9fd0-c356de52d382";
const FAKE_COMPANIES = [
    { name: "Nebula Systems SL", code: "NEB" },
    { name: "Quantum Logistics", code: "QLG" },
    { name: "EcoStream Energy", code: "ECO" },
    { name: "Titan Builders", code: "TIT" },
    { name: "Zenith Digital", code: "ZEN" }
];

async function run() {
    console.log(`🚀 Iniciando creación limpia para UID: ${UID}`);

    for (const item of FAKE_COMPANIES) {
        const code = `${item.code}_${Math.floor(Math.random() * 1000)}`;
        console.log(`- Creando ${item.name} (${code})...`);

        const { data: co, error: coErr } = await supabase
            .from("eth_companies")
            .insert({
                name: item.name,
                code: code,
                is_active: true,
                legal_name: item.name.toUpperCase() + " S.A.",
                tax_regime: "IVA"
            })
            .select()
            .single();

        if (coErr) {
            console.error(`  ❌ Error: ${coErr.message}`);
            continue;
        }

        // Link
        await supabase.from("eth_user_companies").insert({
            user_id: UID,
            company_id: co.id,
            role_in_co: "OWNER",
            is_active: true
        });

        // Board
        const { data: board } = await supabase.from("eth_kanban_boards").insert({
            company_id: co.id,
            name: `GESTIÓN ${item.name.toUpperCase()}`,
            created_by: UID,
            is_active: true
        }).select().single();

        if (board) {
            await supabase.from("eth_kanban_columns").insert([
                { board_id: board.id, name: "INBOX", position: 0 },
                { board_id: board.id, name: "TODO", position: 1 },
                { board_id: board.id, name: "DONE", position: 2 }
            ]);
        }
    }

    console.log("\n✅ Creadas 5 empresas y tableros vinculados.");
}

run();
