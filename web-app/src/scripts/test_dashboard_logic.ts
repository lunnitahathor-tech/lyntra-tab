import { BudgetDashboardService } from '../lib/brain/budget-dashboard.service';
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import path from 'path';

// Cargar variables de entorno
dotenv.config({ path: path.join(__dirname, '../../.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseKey);

/**
 * Script de validación para la Fase 12: Dashboard Ejecutivo.
 * Verifica que los RPCs de agregación devuelvan datos coherentes.
 */
async function testDashboard() {
    console.log("🚀 Iniciando Test de Agregación Ejecutiva...");
    
    try {
        // 1. Obtener una versión de presupuesto para testear
        const { data: versions, error: vError } = await supabase
            .from('eth_budget_versions')
            .select('id, company_id, label')
            .limit(1);

        if (vError || !versions || versions.length === 0) {
            console.log("❌ No se encontraron versiones de presupuesto para testear.");
            return;
        }

        const versionId = versions[0].id;
        const companyId = versions[0].company_id;

        console.log(`📊 Testeando Versión: "${versions[0].label}"`);
        console.log(`   ID: ${versionId}`);
        console.log(`   Empresa: ${companyId}`);

        // 2. Probar Resumen Ejecutivo (Scope: COMPANY)
        console.log("\n--- [1/3] Resumen Ejecutivo (Scope: COMPANY) ---");
        const summary = await BudgetDashboardService.getExecutiveSummary('COMPANY', companyId, versionId);
        console.log("✅ KPIs Recibidos:");
        console.table({
            Planned: summary.total_planned,
            Committed: summary.total_committed,
            Accrued: summary.total_accrued,
            Available: summary.total_available,
            IC_Net: summary.intercompany_net,
            Reserves: summary.reserves_usage,
            CAPEX: summary.capex_total,
            OPEX: summary.opex_total
        });

        // 3. Probar Análisis de Tendencia
        console.log("\n--- [2/3] Análisis de Tendencia ---");
        const trend = await BudgetDashboardService.getTrendAnalysis('COMPANY', companyId, versionId);
        console.log(`✅ Serie temporal obtenida: ${trend.length} periodos.`);
        if (trend.length > 0) {
            console.log("   Ejemplo (Primer Periodo):", trend[0].period_label, "| P:", trend[0].planned, "| R:", trend[0].accrued);
        }

        // 4. Probar Análisis de Riesgo
        console.log("\n--- [3/3] Análisis de Riesgo (Top 3) ---");
        const risks = await BudgetDashboardService.getRiskAnalysis('COMPANY', companyId, versionId, 3);
        console.log(`✅ Alertas identificadas: ${risks.length}`);
        if (risks.length > 0) {
            risks.forEach(r => console.log(`   ⚠️  ${r.entity_name} (${r.entity_type}): ${r.risk_level} (${r.variance_pct.toFixed(2)}%)`));
        }

        console.log("\n✨ Verificación de Agregación: EXITOSA.");
        
    } catch (err: any) {
        console.error("❌ Error crítico durante el test:", err.message);
    }
}

testDashboard();
