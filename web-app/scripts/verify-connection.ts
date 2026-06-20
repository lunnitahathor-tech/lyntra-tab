
import { Client } from "pg";
import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";

dotenv.config({ path: ".env.local" });

const PROJECT_REF = "frzccpazdqxkiwzdbsnn";
const ADMIN_EMAIL = "lunnitahathor@gmail.com";

async function verify() {
    console.log("\n[THE WATCHER] Iniciando Protocolo de Vigilancia Lyntra SRE...");

    // 1. Verificación de Variables de Entorno
    const dbUrl = process.env.DATABASE_URL || "";
    const expectedPrefix = `postgres.${PROJECT_REF}`;

    if (!dbUrl.includes(expectedPrefix)) {
        console.error("❌ ERROR CRÍTICO: El usuario en DATABASE_URL no tiene el prefijo del Tenant.");
        console.log(`SOLUCIÓN: Asegúrate de que el usuario sea '${expectedPrefix}' en .env.local`);
        process.exit(1);
    }

    // 2. Prueba de Conexión a la DB
    console.log("--- Paso 1: Verificando Conexión Vital...");
    const client = new Client({
        connectionString: dbUrl,
        ssl: { rejectUnauthorized: false }
    });

    try {
        await client.connect();
        console.log("✅ Conexión a la Base de Datos: ESTADO OPTIMAL");
        await client.end();
    } catch (e: any) {
        console.error("❌ FALLO DE CONEXIÓN:", e.message);
        if (e.message.includes("Tenant or user not found")) {
            console.log("\n[SRE REPORT] El PgBouncer de Supabase ha rechazado tu identidad.");
            console.log("1. Verifica que la contraseña en .env.local sea la correcta.");
            console.log(`2. Tu Project ID es: ${PROJECT_REF}`);
            console.log(`3. El formato debe ser: postgresql://postgres.${PROJECT_REF}:[PASS]@aws-0-eu-central-1.pooler.supabase.com:6543/postgres`);
        }
        // No salimos con error para permitir que el dev server inicie si es necesario, 
        // pero advertimos fuertemente.
    }

    // 3. Verificación de Identidad Auth -> Public
    console.log("\n--- Paso 2: Verificando Sincronía de Identidad...");
    const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    try {
        const { data: userData, error: userErr } = await supabase
            .from("eth_users")
            .select("*")
            .eq("email", ADMIN_EMAIL)
            .single();

        if (userErr || !userData) {
            console.warn(`⚠️ ALERTA: El usuario ${ADMIN_EMAIL} no está en public.eth_users.`);
        } else {
            console.log(`✅ Usuario Sync: ${ADMIN_EMAIL} detectado.`);
            if (userData.security_level < 9) {
                console.warn(`⚠️ PERMISOS INSUFICIENTES: Nivel ${userData.security_level} detectado. Se requiere Nivel 9.`);
            } else {
                console.log("✅ Permisos: NIVEL 9 (Acceso Total)");
            }
        }
    } catch (e: any) {
        console.error("❌ Fallo al consultar Supabase API:", e.message);
    }

    console.log("\n[THE WATCHER] Protocolo Finalizado.\n");
}

verify().catch(console.error);
