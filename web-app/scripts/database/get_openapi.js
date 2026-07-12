const fs = require('fs');
require('dotenv').config({ path: '.env' });

async function fetchSchema() {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL + '/rest/v1/?apikey=' + process.env.SUPABASE_SERVICE_ROLE_KEY;
    const res = await fetch(url);
    const json = await res.json();

    let output = "=== SUPABASE OpenAPI SCHEMA (PUBLIC) ===\n\n";

    if (!json.definitions) {
        console.error("No definitions found", json);
        return;
    }

    const tables = Object.keys(json.definitions);

    for (const tableName of tables) {
        output += `TABLE: ${tableName}\n`;
        const props = json.definitions[tableName].properties;
        if (props) {
            for (const [colName, colDef] of Object.entries(props)) {
                output += `  - ${colName} (${colDef.type || ''} ${colDef.format || ''}) ${colDef.description ? '[' + colDef.description + ']' : ''}\n`;
            }
        }
        output += "\n";
    }

    fs.writeFileSync("openapi_schema.txt", output);
    console.log("Saved to openapi_schema.txt");
}

fetchSchema().catch(console.error);
