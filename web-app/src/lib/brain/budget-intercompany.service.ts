import { lyntraSupabase } from '@/lib/supabase';
import { 
    IntercompanyAllocationKey, 
    IntercompanyRule, 
    IntercompanyCharge 
} from './contracts';

/**
 * BudgetIntercompanyService
 * Motor de reparto de costes comunes y cargos entre entidades.
 */
export class BudgetIntercompanyService {

    /**
     * CRUD: Llaves de Asignación
     */
    static async getAllocationKeys(companyId: string): Promise<IntercompanyAllocationKey[]> {
        const { data, error } = await lyntraSupabase
            .from('eth_budget_allocation_keys')
            .select('*')
            .eq('company_id', companyId);
        
        if (error) throw error;
        return data || [];
    }

    static async upsertAllocationKey(key: Partial<IntercompanyAllocationKey>): Promise<IntercompanyAllocationKey> {
        const { data, error } = await lyntraSupabase
            .from('eth_budget_allocation_keys')
            .upsert(key)
            .select()
            .single();
        
        if (error) throw error;
        return data;
    }

    /**
     * CRUD: Reglas de Reparto
     */
    static async getIntercompanyRules(companyId: string): Promise<IntercompanyRule[]> {
        const { data, error } = await lyntraSupabase
            .from('eth_budget_intercompany_rules')
            .select('*')
            .eq('company_id', companyId);
        
        if (error) throw error;
        return data || [];
    }

    static async upsertIntercompanyRule(rule: Partial<IntercompanyRule>): Promise<IntercompanyRule> {
        const { data, error } = await lyntraSupabase
            .from('eth_budget_intercompany_rules')
            .upsert(rule)
            .select()
            .single();
        
        if (error) throw error;
        return data;
    }

    /**
     * MOTOR DE REPARTO (Allocation Engine)
     * Ejecuta el reparto de una línea origen para todos sus periodos.
     */
    static async runAllocation(ruleId: string): Promise<IntercompanyCharge[]> {
        // 1. Obtener la regla y la llave vinculada
        const { data: rule, error: ruleError } = await lyntraSupabase
            .from('eth_budget_intercompany_rules')
            .select('*, allocation_key:eth_budget_allocation_keys(*)')
            .eq('id', ruleId)
            .single();

        if (ruleError) throw ruleError;
        const key = rule.allocation_key as IntercompanyAllocationKey;

        // 2. Obtener las alocaciones de la línea origen
        const { data: sourceAllocations, error: allocError } = await lyntraSupabase
            .from('eth_budget_allocations')
            .select('*')
            .eq('line_id', rule.source_line_id);

        if (allocError) throw allocError;

        const charges: any[] = [];

        // 3. Para cada periodo y cada "split" de la llave, generar un cargo
        for (const alloc of sourceAllocations) {
            for (const split of key.splits) {
                const chargeAmount = Number(alloc.amount) * (split.weight / 100);
                
                charges.push({
                    rule_id: rule.id,
                    source_line_id: rule.source_line_id,
                    target_company_id: split.target_company_id,
                    period_id: alloc.period_id,
                    amount: chargeAmount,
                    status: 'PENDING',
                    metadata: {
                        source_allocation_id: alloc.id,
                        weight_applied: split.weight,
                        consumption_model: rule.consumption_model
                    }
                });
            }
        }

        // 4. Upsert masivo de cargos
        const { data, error: upsertError } = await lyntraSupabase
            .from('eth_budget_intercompany_charges')
            .upsert(charges)
            .select();

        if (upsertError) throw upsertError;
        return data;
    }

    /**
     * Gestión de Estados de Cargos (Aprobación/Rechazo)
     */
    static async updateChargeStatus(chargeId: string, status: 'POSTED' | 'REJECTED', targetLineId?: string): Promise<IntercompanyCharge> {
        const updateData: any = { status };
        if (targetLineId) updateData.target_line_id = targetLineId;

        const { data, error } = await lyntraSupabase
            .from('eth_budget_intercompany_charges')
            .update(updateData)
            .eq('id', chargeId)
            .select()
            .single();
        
        if (error) throw error;
        return data;
    }

    /**
     * Obtiene los cargos recibidos por una empresa.
     */
    static async getIncomingCharges(companyId: string): Promise<IntercompanyCharge[]> {
        const { data, error } = await lyntraSupabase
            .from('eth_budget_intercompany_charges')
            .select('*, source_line:eth_budget_lines(name, company_id, code)')
            .eq('target_company_id', companyId);

        if (error) throw error;
        return data || [];
    }

    /**
     * Obtiene la exposición neta intercompany (Consolidación).
     */
    static async getConsolidatedExposure(companyIds: string[]): Promise<IntercompanyCharge[]> {
         const { data, error } = await lyntraSupabase
            .from('eth_budget_intercompany_charges')
            .select('*, source_line:eth_budget_lines(company_id, name, code)')
            .in('target_company_id', companyIds)
            .neq('status', 'REJECTED');

        if (error) throw error;
        return data || [];
    }
}



