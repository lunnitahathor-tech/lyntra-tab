const fs = require('fs');

async function checkSchema() {
    const env = fs.readFileSync('.env.local', 'utf8');
    const urlMatch = env.match(/NEXT_PUBLIC_SUPABASE_URL=(.*)/);
    const keyMatch = env.match(/SUPABASE_SERVICE_ROLE_KEY=(.*)/);
    
    if (!urlMatch || !keyMatch) {
        console.error("No se encontraron credenciales en .env.local");
        return;
    }
    
    const url = urlMatch[1].trim();
    const key = keyMatch[1].trim();
    
    console.log("URL:", url);
    
    const response = await fetch(`${url}/rest/v1/eth_bank_transactions?select=*&limit=1`, {
        headers: {
            'apikey': key,
            'Authorization': `Bearer ${key}`
        }
    });

    if (!response.ok) {
        console.error("Error en request:", await response.text());
        return;
    }

    const data = await response.json();
    if (data && data.length > 0) {
        console.log("Columnas detectadas:", Object.keys(data[0]));
    } else {
        console.log("Tabla vacía o sin acceso.");
    }
}

checkSchema().catch(console.error);
