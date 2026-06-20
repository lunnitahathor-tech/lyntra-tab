import { BudgetReserveService } from '../lib/brain/budget-reserve.service';
import { BudgetConsumptionService } from '../lib/treasury/services/budget-consumption.service';
import { supabase } from '../lib/supabase';

async function testReserves() {
    console.log("🚀 Iniciando Test de Reservas...");

    // 1. Identificar una empresa y una versión aprobada para el test
    const { data: version } = await supabase
        .from('eth_budget_versions')
        .select('id, company_id')
        .eq('status', 'APPROVED')
        .limit(1)
        .single();

    if (!version) {
        console.error("❌ No se encontró una versión aprobada para el test.");
        return;
    }

    console.log(`✅ Usando Versión: ${version.id}`);

    // 2. Buscar o crear una línea de RESERVA
    let { data: reserveLine } = await supabase
        .from('eth_budget_lines')
        .select('id')
        .eq('version_id', version.id)
        .eq('line_type', 'RESERVE')
        .limit(1)
        .single();

    if (!reserveLine) {
        console.log("📝 Creando línea de reserva de prueba...");
        const { data: newLine } = await supabase
            .from('eth_budget_lines')
            .insert({
                version_id: version.id,
                company_id: version.company_id,
                name: "Reserva de Contingencia Test",
                line_type: 'RESERVE',
                code: 'RES-TEST'
            })
            .select()
            .single();
        reserveLine = newLine;
    }

    // 3. Verificar disponibilidad inicial de la reserva
    const summary = await BudgetReserveService.getReserveSummary(reserveLine.id);
    console.log(`📊 Estado Inicial Reserva: Disponible=${summary.available_amount}€`);

    // 4. Identificar una línea operativa (target)
    const { data: targetLine } = await supabase
        .from('eth_budget_lines')
        .select('id')
        .eq('version_id', version.id)
        .eq('line_type', 'OPEX')
        .limit(1)
        .single();

    const { data: period } = await supabase
        .from('eth_budget_periods')
        .select('id')
        .eq('version_id', version.id)
        .limit(1)
        .single();

    if (targetLine && period) {
        console.log(`🎯 Fondeando línea operativa: ${targetLine.id}`);
        
        try {
            // Intentar transferir 1000€
            const tx = await BudgetReserveService.allocateFromReserve(
                version.company_id,
                reserveLine.id,
                targetLine.id,
                period.id,
                1000,
                "Test de asignación automatizada"
            );
            console.log(`✅ Transferencia exitosa: TX ID ${tx.id}`);

            // 5. Verificar impacto en la línea operativa
            const avail = await BudgetConsumptionService.getBudgetLineAvailability(targetLine.id, period.id);
            console.log(`📈 Impacto en Target: Funding Boost = ${avail.funding_boost}€ (Esperado: 1000)`);
            
            if (avail.funding_boost === 1000) {
                console.log("🌟 TEST COMPLETADO CON ÉXITO");
            } else {
                console.error("❌ El boost de fondeo no coincide.");
            }

        } catch (err: any) {
            console.error("❌ Fallo en la transferencia:", err.message);
        }
    }
}

testReserves().catch(console.error);
