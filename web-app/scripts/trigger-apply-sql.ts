// 1. Esto convierte el archivo en un módulo aislado y evita colisiones de variables
export { };

// 2. Renombramos la función a algo específico para evitar choques con librerías globales
async function triggerSreRepair() {
    console.log("🚀 [SRE] Triggering SQL Repair via Local API...");

    try {
        // Aseguramos la llamada al endpoint local
        const response = await fetch("http://localhost:3000/api/debug/apply-sql", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ fileName: "07_sre_identity_repair.sql" })
        });

        const data = await response.json();

        // Formateo profesional de la salida
        console.log("✅ [SRE] Result:", JSON.stringify(data, null, 2));

    } catch (error: any) {
        console.error("❌ [SRE] Critical Error:", error.message);
    }
}

// 3. Ejecutamos la función
triggerSreRepair();