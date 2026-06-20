import { SupabaseClient } from '@supabase/supabase-js';
import { getSetting } from '@/lib/settings';
import { 
    BudgetControlPolicy, 
    AvailabilityResult, 
    AvailabilityStatus 
} from '@/lib/brain/contracts';
import { AlertService } from './alert.service';
import { GError } from '@/lib/treasury/contracts/documents';

/**
 * BudgetControlService: Motor de validación pre-gasto y control preventivo.
 */
export class BudgetControlService {

    /**
     * Comprueba si un importe puede ser gastado dentro de una línea y periodo.
     * Evalúa contra la política configurada (warnings, critical, hard stops).
     */
    static async checkAvailability(
        supabase: SupabaseClient,
        params: {
            company_id: string;
            line_id: string;
            period_id: string;
            amount: number;
        }
    ): Promise<AvailabilityResult> {
        
        // 1. Resolver política efectiva (Parameter Engine)
        const policy = await getSetting<BudgetControlPolicy>('budget_control_policy', { 
            companyId: params.company_id 
        });

        if (!policy) {
            throw new Error("No se ha encontrado la política de control presupuestario.");
        }

        // 2. Obtener lo Planificado (Escenario BASE)
        // Buscamos directamente en allocations por simplicidad
        const { data: allocation, error: allocErr } = await supabase
            .from('eth_budget_allocations')
            .select('amount, scenarios:eth_budget_scenarios!inner(key)')
            .eq('line_id', params.line_id)
            .eq('period_id', params.period_id)
            .eq('scenarios.key', 'BASE')
            .maybeSingle();
        
        if (allocErr) throw allocErr;
        const plannedAmount = allocation?.amount || 0;

        // 3. Obtener el Consumo Actual (Comprometido + Ejecutado)
        // Sumamos directamente los links para esta línea/periodo
        const { data: consumptionRes, error: consErr } = await supabase
            .from('eth_budget_consumption_links')
            .select('amount, consumption_type')
            .eq('line_id', params.line_id)
            .eq('period_id', params.period_id);

        if (consErr) throw consErr;

        const currentCons = (consumptionRes || [])
            .filter(c => c.consumption_type === 'COMMITTED' || c.consumption_type === 'ACCRUED')
            .reduce((sum, c) => sum + Number(c.amount), 0);

        const totalProjected = currentCons + params.amount;
        
        let status: AvailabilityStatus = 'ALLOWED';
        let message = '';

        if (plannedAmount > 0) {
            const usageRatio = totalProjected / plannedAmount;

            if (usageRatio > 1.0) {
                if (policy.hard_stop_enabled) {
                    status = 'BLOCKED';
                    message = `Presupuesto excedido. Límite: ${plannedAmount}, Proyectado: ${totalProjected}. El gasto está bloqueado.`;
                } else {
                    status = 'CRITICAL';
                    message = `Presupuesto excedido. Límite: ${plannedAmount}, Proyectado: ${totalProjected}. (Hard stop desactivado)`;
                }
            } else if (usageRatio >= policy.critical_threshold) {
                status = 'CRITICAL';
                message = `Consumo presupuestario crítico: ${Math.round(usageRatio * 100)}%. Próximo al agotamiento.`;
            } else if (usageRatio >= policy.warning_threshold) {
                status = 'WARNING';
                message = `Aviso de presupuesto: se ha alcanzado el ${Math.round(usageRatio * 100)}% de la línea.`;
            }
        } else if (params.amount > 0) {
            // Gasto en línea sin presupuesto
            if (policy.hard_stop_enabled) {
                status = 'BLOCKED';
                message = `Gasto no presupuestado bloqueado para esta línea.`;
            } else {
                status = 'CRITICAL';
                message = `Gasto no presupuestado detectado (Hard stop desactivado).`;
            }
        }

        const result: AvailabilityResult = {
            status,
            available_amount: Math.max(0, plannedAmount - currentCons),
            impact_amount: params.amount,
            policy,
            message: message || "Gasto permitido dentro del presupuesto."
        };

        // 4. Disparar alertas persistentes si el estado no es ALLOWED
        if (status !== 'ALLOWED') {
            await this.triggerExceedanceAlert(supabase, params.company_id, params.line_id, result);
        }

        return result;
    }

    /**
     * Registra una alerta en el sistema de gobernanza ante excesos o avisos presupuestarios.
     */
    private static async triggerExceedanceAlert(supabase: SupabaseClient, companyId: string, lineId: string, result: AvailabilityResult) {
        // Obtener detalles de la línea para un mensaje más rico
        const { data: line } = await supabase.from('eth_budget_lines').select('label').eq('id', lineId).single();

        await AlertService.triggerAlert({
            company_id: companyId,
            category: 'COMPLIANCE',
            severity: result.status === 'BLOCKED' ? 'CRITICAL' : 
                     result.status === 'CRITICAL' ? 'HIGH' : 'MEDIUM',
            title: `Control Presupuestario: ${line?.label || 'Línea de presupuesto'}`,
            description: `${result.message} (Impacto: ${result.impact_amount})`,
            payload: result,
            fingerprint: `BUDGET_CTRL_${lineId}_${result.status}`
        });
    }
}
