import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
dotenv.config({ path: '.env' });
import { getSupabaseAdmin } from '../lib/supabase/admin';async function verifyBloqueB() {
    const supabase = getSupabaseAdmin();
    
    console.log("=== INICIANDO VALIDACIÓN DE DATOS (BLOQUE B) ===\n");

    // 1. Verificar eth_departments
    console.log("1. Verificando eth_departments...");
    const { data: departments, error: errDept } = await supabase.from('eth_departments').select('id, code, name, company_id');
    if (errDept) {
        console.error("❌ Error leyendo eth_departments:", errDept);
    } else {
        console.log(`✅ eth_departments existe. Total registros: ${departments.length}`);
        if (departments.length > 0) {
            console.log("   Muestra (primeros 3):", departments.slice(0, 3).map(d => `${d.code} - ${d.name}`));
        } else {
            console.log("   ⚠ La tabla está vacía. Es posible que no existieran empresas activas para poblar los departamentos.");
        }
    }
    console.log("");

    // 2. Verificar eth_user_companies (columnas insertadas)
    console.log("2. Verificando eth_user_companies...");
    const { data: userComps, error: errUc } = await supabase.from('eth_user_companies').select('id, user_id, company_id, role_in_company, is_default, status, department_id, joined_at');
    if (errUc) {
        console.error("❌ Error leyendo eth_user_companies:", errUc);
    } else {
        console.log(`✅ eth_user_companies existe y tiene las columnas correctas. Total registros: ${userComps.length}`);
        const defaults = userComps.filter(c => c.is_default);
        const inactive = userComps.filter(c => c.status !== 'active');
        const withDept = userComps.filter(c => c.department_id !== null);
        console.log(`   - Memberships marcadas como 'is_default': ${defaults.length}`);
        console.log(`   - Memberships con departamento asignado (department_id): ${withDept.length}`);
        if (userComps.length > 0) {
            console.log("   Muestra de primer registro:");
            console.log("   ", userComps[0]);
        }
    }
    console.log("");

    // 2b. Verificar vista eth_user_companies_v
    console.log("2b. Verificando vista eth_user_companies_v (alias role_in_co)...");
    const { data: userCompsV, error: errUcV } = await supabase.from('eth_user_companies_v').select('id, role_in_co').limit(1);
    if (errUcV) {
        console.error("❌ Error leyendo eth_user_companies_v:", errUcV);
    } else {
        console.log(`✅ eth_user_companies_v existe y provee el alias role_in_co.`);
        if (userCompsV.length > 0) {
            console.log(`   Muestra: role_in_co = '${userCompsV[0].role_in_co}'`);
        }
    }
    console.log("");

    // 3. Verificar eth_user_dept_memberships
    console.log("3. Verificando eth_user_dept_memberships...");
    const { data: udms, error: errUdm } = await supabase.from('eth_user_dept_memberships').select('id, user_id, department_id, is_primary');
    if (errUdm) {
        console.error("❌ Error leyendo eth_user_dept_memberships:", errUdm);
    } else {
        console.log(`✅ eth_user_dept_memberships existe. Total registros: ${udms.length}`);
        if (udms.length > 0) {
            console.log("   Muestra:", udms.slice(0, 3));
        }
    }
    
    console.log("\n=== VALIDACIÓN FINALIZADA ===");
}

verifyBloqueB().catch(console.error);
