
import { Client } from "pg";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const PROJECT_REF = "frzccpazdqxkiwzdbsnn";

async function watch() {
    console.log("\n🛰️ [SRE WATCHER] Iniciando Health Check de Infraestructura...");

    const dbUrl = process.env.DATABASE_URL || "";
    const expectedPrefix = `postgres.${PROJECT_REF}`;

    // 1. Verificación de Formato
    if (!dbUrl.includes(expectedPrefix)) {
        console.error("❌ ERROR: Formato de DATABASE_URL inválido (Falta prefijo Tenant).");
        console.log(`DETERMINADO: ${expectedPrefix}`);
        process.exit(1);
    }

    // 2. Handshake y Latencia
    console.log("--- Paso 1: Handshake de Base de Datos ---");
    const startTime = Date.now();
    const client = new Client({
        connectionString: dbUrl,
        ssl: { rejectUnauthorized: false },
        connectionTimeoutMillis: 10000
    });

    try {
        await client.connect();
        const latency = Date.now() - startTime;
        console.log(`✅ Handshake Exitoso. Latencia: ${latency}ms`);

        // 3. Accesibilidad de Tablas Críticas
        console.log("--- Paso 2: Verificando Tablas Vitales ---");
        const res = await client.query("SELECT count(*) FROM public.eth_users");
        console.log(`✅ Tabla public.eth_users accesible (Usuarios: ${res.rows[0].count})`);

        await client.end();
        console.log("\n🟢 [OPTIMAL] Infraestructura lista para Next.js.\n");
    } catch (e: any) {
        console.error("\n🔴 [CRITICAL FAIL] Error de Identidad de Infraestructura.");
        console.error(`DETALLE: ${e.message}`);

        if (e.message.includes("Tenant or user not found")) {
            console.log("\n[REPORTE SRE] Rechazo por PgBouncer detectado.");
            console.log(`Verifica que la contraseña sea 'Pescadogatuno' para el Project ID: ${PROJECT_REF}`);
            console.log("Asegúrate de haber guardado la contraseña en el dashboard de Supabase.");
        }
        process.exit(1);
    }
}

watch().catch(err => {
    console.error(err);
    process.exit(1);
});
