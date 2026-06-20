
async function run() {
    try {
        const response = await fetch("http://localhost:3000/api/debug/apply-sql", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ fileName: "07_sre_identity_repair.sql" })
        });
        const data = await response.json();
        console.log("STATUS:", response.status);
        console.log("BODY:", JSON.stringify(data, null, 2));
    } catch (e: any) {
        console.error("FATAL:", e.message);
    }
}
run();
