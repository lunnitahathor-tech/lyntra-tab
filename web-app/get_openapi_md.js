const fs = require('fs');
require('dotenv').config({ path: '.env' });

async function analyzeSchema() {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL + '/rest/v1/?apikey=' + process.env.SUPABASE_SERVICE_ROLE_KEY;
    const res = await fetch(url);
    const json = await res.json();

    let output = "# INVENTARIO DE BASE DE DATOS SUPABASE\n\n";

    if (!json.definitions) {
        output += "Error: No definitions found.\n";
        fs.writeFileSync("INVENTARIO_B0.2.md", output);
        return;
    }

    const tables = Object.keys(json.definitions).sort();

    // Categorize
    const legacy = [];
    const canonical = [];
    const views = [];

    for (const tableName of tables) {
        if (tableName.includes('_v_') || tableName.startsWith('v_') || tableName.startsWith('view_')) {
            views.push(tableName);
        } else if (tableName.startsWith('eth_') || tableName.startsWith('cf_')) {
            canonical.push(tableName);
        } else {
            legacy.push(tableName);
        }
    }

    output += "## 1. TABLAS CORE (Candidatas a Canonical)\n";
    for (const t of canonical) {
        output += `### \`${t}\`\n`;
        const props = json.definitions[t].properties;
        if (props) {
            for (const [colName, colDef] of Object.entries(props)) {
                let noteStr = colDef.description ? colDef.description.replace(/\n/g, ' ') : '';
                output += `- \`${colName}\`: ${colDef.type || ''} ${noteStr}\n`;
            }
        }
        output += "\n";
    }

    output += "## 2. TABLAS POTENCIALMENTE LEGACY\n";
    for (const t of legacy) {
        output += `### \`${t}\`\n`;
        const props = json.definitions[t].properties;
        if (props) {
            for (const [colName, colDef] of Object.entries(props)) {
                let noteStr = colDef.description ? colDef.description.replace(/\n/g, ' ') : '';
                output += `- \`${colName}\`: ${colDef.type || ''} ${noteStr}\n`;
            }
        }
        output += "\n";
    }

    output += "## 3. VISTAS\n";
    for (const t of views) {
        output += `- \`${t}\`\n`;
    }

    fs.writeFileSync("INVENTARIO_B0.2.md", output);
    console.log("Saved to INVENTARIO_B0.2.md");
}

analyzeSchema().catch(console.error);
