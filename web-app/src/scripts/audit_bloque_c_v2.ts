import * as dotenv from 'dotenv';
import { Client } from 'pg';
import * as fs from 'fs';
import * as path from 'path';

dotenv.config({ path: '.env.local' });
dotenv.config({ path: '.env' });

process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
const connectionString = process.env.DIRECT_URL ? process.env.DIRECT_URL.split('?')[0] : null;

async function runAudit() {
    if (!connectionString) {
        console.error("❌ DIRECT_URL not found");
        return;
    }

    const client = new Client({ connectionString, ssl: { rejectUnauthorized: false } });
    await client.connect();

    const audit: any = {};

    console.log("🔍 Auditing Roles legacy...");
    const rolesInCo = await client.query(`SELECT DISTINCT role_in_co FROM public.eth_user_companies WHERE role_in_co IS NOT NULL`);
    audit.roles_in_co = rolesInCo.rows.map(r => r.role_in_co);

    const checkRoleId = await client.query(`
        SELECT column_name FROM information_schema.columns 
        WHERE table_name = 'eth_user_companies' AND column_name = 'role_id'
    `);
    audit.has_role_id = checkRoleId.rows.length > 0;

    console.log("🔍 Auditing Permissions legacy...");
    const actionKeys = await client.query(`SELECT action_key FROM public.eth_permissions`);
    audit.action_keys = actionKeys.rows.map(r => r.action_key);

    console.log("🔍 Auditing Super Admin...");
    const checkSuperAdmin = await client.query(`
        SELECT column_name FROM information_schema.columns 
        WHERE table_name = 'eth_users' AND column_name = 'is_super_admin'
    `);
    audit.has_is_super_admin = checkSuperAdmin.rows.length > 0;

    console.log("🔍 Checking columns of eth_permissions...");
    const permCols = await client.query(`
        SELECT column_name, data_type FROM information_schema.columns 
        WHERE table_name = 'eth_permissions'
    `);
    audit.eth_permissions_cols = permCols.rows;

    console.log("\n=== AUDIT RESULTS ===\n");
    console.log(JSON.stringify(audit, null, 2));

    fs.writeFileSync('audit_bloque_c_db.json', JSON.stringify(audit, null, 2));

    await client.end();
}

runAudit().catch(console.error);
