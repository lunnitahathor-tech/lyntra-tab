
import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
dotenv.config({ path: ".env" });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const FAKE_COMPANIES = [
    { name: "Nebula Systems SL", code: "NEBULA" },
    { name: "Quantum Logistics", code: "QUANTUM" },
    { name: "EcoStream Energy", code: "ECOSTR" },
    { name: "Titan Builders", code: "TITAN" },
    { name: "Zenith Digital", code: "ZENITH" }
];

async function run() {
    try {
        console.log("🚀 Iniciando vinculación para lunnitahathor@gmail.com...");

        // 1. Encontrar al usuario
        const { data: user, error: uErr } = await supabase
            .from("eth_users")
            .select("id, email")
            .eq("email", "lunnitahathor@gmail.com")
            .maybeSingle();

        if (uErr) throw uErr;
        if (!user) {
            console.error("❌ No se encontró el usuario lunnitahathor@gmail.com.");
            return;
        }

        console.log(`👤 Usuario objetivo: ${user.email} (${user.id})`);

        // Obtener las empresas creadas anteriormente (las que tienen los códigos NEBULA, QUANTUM, etc.)
        const codes = FAKE_COMPANIES.map(c => c.code);

        // Como los códigos tienen un sufijo random, buscamos por ILIKE o simplemente obtenemos las últimas creadas
        const { data: comps } = await supabase
            .from("eth_companies")
            .select("id, name, code")
            .order("created_at", { ascending: false })
            .limit(10);

        if (!comps || comps.length === 0) {
            console.error("❌ No hay empresas para vincular.");
            return;
        }

        for (const co of comps) {
            console.log(`\n🔗 Vinculando: ${co.name}...`);

            // A. Membresía
            const { error: memErr } = await supabase
                .from("eth_user_companies")
                .insert({
                    user_id: user.id,
                    company_id: co.id,
                    role_in_co: "PROPIETARIO",
                    is_active: true
                });

            if (memErr) {
                console.error(`  - Error membresía: ${memErr.message}`);
            } else {
                console.log(`  - Membresía OK`);
            }

            // B. Crear tablero si no existe para este usuario o simplemente asociar
            // Para simplificar, creamos un tablero específico para este usuario si no lo tiene
            const { data: board } = await supabase
                .from("eth_kanban_boards")
                .insert({
                    company_id: co.id,
                    name: `GESTIÓN ${co.name.toUpperCase()}`,
                    created_by: user.id,
                    is_active: true
                })
                .select()
                .single();

            if (board) {
                console.log(`  - Tablero OK: ${board.id}`);
                await supabase.from("eth_kanban_columns").insert([
                    { board_id: board.id, name: "BACKLOG", position: 0 },
                    { board_id: board.id, name: "TODO", position: 1 },
                    { board_id: board.id, name: "DONE", position: 2 }
                ]);
                console.log(`  - Columnas OK`);
            }
        }

        console.log("\n✅ Vinculación completada con éxito. Refresca para ver las empresas.");
    } catch (err: any) {
        console.error("💥 Error:", err.message);
    }
}

run();
