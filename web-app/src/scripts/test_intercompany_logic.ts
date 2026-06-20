import { BudgetIntercompanyService } from '../lib/brain/budget-intercompany.service';
import { supabase } from '../lib/supabase';

async function testIntercompany() {
    console.log("🚀 Iniciando Test de Intercompany...");

    // 1. Obtener empresas para el test
    const { data: companies } = await supabase.from('eth_companies').select('id, name').limit(3);
    if (!companies || companies.length < 2) {
        console.error("❌ Se necesitan al menos 2 empresas para el test.");
        return;
    }

    const holding = companies[0];
    const subsidiary = companies[1];

    console.log(`🏢 Emisor: ${holding.name}`);
    console.log(`🏢 Receptor: ${subsidiary.name}`);

    // 2. Crear Allocation Key
    const key = await BudgetIntercompanyService.upsertAllocationKey({
        company_id: holding.id,
        name: "Test Split 100%",
        key_type: 'PERCENTAGE',
        splits: [{ target_company_id: subsidiary.id, weight: 100 }]
    });
    console.log(`✅ Key creada: ${key.id}`);

    // 3. Obtener una línea origen
    const { data: line } = await supabase
        .from('eth_budget_lines')
        .select('id')
        .eq('company_id', holding.id)
        .limit(1)
        .single();

    if (!line) {
        console.error("❌ No se encontró una línea origen en el Holding.");
        return;
    }

    // 4. Crear Regla
    const rule = await BudgetIntercompanyService.upsertIntercompanyRule({
        company_id: holding.id,
        source_line_id: line.id,
        allocation_key_id: key.id
    });
    console.log(`✅ Regla creada: ${rule.id}`);

    // 5. Simular alocaciones si no existen
    const { data: period } = await supabase.from('eth_budget_periods').select('id').limit(1).single();
    if (period) {
        await supabase.from('eth_budget_allocations').upsert({
            line_id: line.id,
            period_id: period.id,
            scenario_id: (await supabase.from('eth_budget_scenarios').select('id').limit(1).single()).data?.id,
            amount: 5000
        });
    }

    // 6. Ejecutar Motor
    console.log("⚙️ Ejecutando Motor de Reparto...");
    const charges = await BudgetIntercompanyService.runAllocation(rule.id);
    
    console.log(`📊 Cargos generados: ${charges.length}`);
    
    // 7. Verificar cargo en destino
    const incoming = await BudgetIntercompanyService.getIncomingCharges(subsidiary.id);
    const testCharge = incoming.find(c => c.rule_id === rule.id);

    if (testCharge && Number(testCharge.amount) === 5000) {
        console.log("🌟 TEST COMPLETADO CON ÉXITO: El cargo de 5000€ llegó a la filial.");
    } else {
        console.error("❌ Error en la recepción del cargo o importe incorrecto.");
    }
}

testIntercompany().catch(console.error);
