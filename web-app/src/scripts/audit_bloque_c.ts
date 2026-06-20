import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
dotenv.config({ path: '.env' });
import { getSupabaseAdmin } from '../lib/supabase/admin';

async function auditBloqueC() {
    const supabase = getSupabaseAdmin();
    
    console.log("=== AUDITANDO TABLAS DE GOBERNANZA (BLOQUE C) ===\n");

    const tables = ['eth_roles', 'eth_permissions', 'eth_role_permissions', 'eth_user_permission_overrides', 'eth_user_audit_logs'];

    for (const table of tables) {
        console.log(`Auditoría de: ${table}...`);
        
        // Check if table exists and get columns
        const { data: columns, error } = await supabase.rpc('get_table_columns_metadata', { t_name: table });
        
        // Wait, I might not have this RPC. Let's use a standard query since I have admin access.
        const { data: cols, error: errCols } = await supabase
            .from('information_schema.columns')
            .select('column_name, data_type, is_nullable, column_default')
            .eq('table_name', table)
            .eq('table_schema', 'public');

        if (errCols) {
            console.error(`❌ Error al auditar ${table}:`, errCols.message);
            continue;
        }

        if (cols && cols.length > 0) {
            console.log(`✅ ${table} EXISTE. Columnas:`);
            console.table(cols);
        } else {
            console.log(`❌ ${table} NO EXISTE.`);
        }
        console.log("");
    }
}

auditBloqueC().catch(console.error);
