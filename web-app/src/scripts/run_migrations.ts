import * as dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';
import { Client } from 'pg';

dotenv.config({ path: '.env.local' });
dotenv.config({ path: '.env' });

// Bypass SSL certificate check for Supabase
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

const connectionString = process.env.DIRECT_URL ? process.env.DIRECT_URL.split('?')[0] : null;

const logFile = path.join(process.cwd(), 'migration_result.log');
function log(msg: string) {
    console.log(msg);
    fs.appendFileSync(logFile, msg + '\r\n');
}

async function runMigrations() {
    fs.writeFileSync(logFile, `--- MIGRATION LOG ${new Date().toISOString()} ---\r\n`);
    
    if (!connectionString) {
        log("❌ Error: DIRECT_URL no encontrada en .env");
        process.exit(1);
    }

    const client = new Client({
        connectionString: connectionString,
        ssl: {
            rejectUnauthorized: false
        }
    });

    try {
        await client.connect();
        log("✅ Conectado a la base de datos Supabase.");

        const migrations = process.argv.length > 2 
            ? [process.argv[2]] 
            : [
                '041_iam_org_structure.sql',
                '042_iam_rbac_governance.sql'
            ];

        for (const migrationFile of migrations) {
            log(`\n⏳ Ejecutando: ${migrationFile}...`);
            const filePath = migrationFile.includes('/') || migrationFile.includes('\\')
                ? migrationFile 
                : path.join(process.cwd(), 'supabase', 'migrations', migrationFile);
            
            if (!fs.existsSync(filePath)) {
                log(`⚠️ Archivo no encontrado: ${filePath}`);
                continue;
            }

            const sql = fs.readFileSync(filePath, 'utf8');
            
            try {
                await client.query(sql);
                log(`✅ ${migrationFile} completada con éxito.`);
            } catch (err: any) {
                log(`❌ Error en ${migrationFile}: ${err.message}`);
                log(`Detalle: ${JSON.stringify(err, null, 2)}`);
                process.exit(1);
            }
        }

        log("\n🎊 Todas las migraciones se han ejecutado correctamente.");

    } catch (err: any) {
        log(`❌ Error de conexión: ${err.message}`);
    } finally {
        await client.end();
    }
}

runMigrations().catch(console.error);
