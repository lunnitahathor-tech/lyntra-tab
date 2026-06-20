import { SupabaseClient } from '@supabase/supabase-js';
import { 
    BudgetConsumptionLink, 
    BudgetLineConsumptionSummary,
    BudgetConsumptionType
} from '@/lib/brain/contracts';
import { GError } from '@/lib/treasury/contracts/documents';

/**
 * BudgetConsumptionService: Manages the integration between budgets and real operational data.
 */
export class BudgetConsumptionService {

    /**
     * Links an operational entity (Invoice, Order, etc.) to a specific budget line.
     */
    static async linkEntity(
        supabase: SupabaseClient,
        payload: {
            company_id: string;
            line_id: string;
            period_id: string;
            consumption_type: BudgetConsumptionType;
            amount: number;
            currency?: string;
            entity_type: BudgetConsumptionLink['entity_type'];
            entity_id: string;
            reference_label?: string;
            metadata?: any;
        }
    ): Promise<BudgetConsumptionLink> {
        const { data, error } = await supabase
            .from('eth_budget_consumption_links')
            .insert({
                company_id: payload.company_id,
                line_id: payload.line_id,
                period_id: payload.period_id,
                consumption_type: payload.consumption_type,
                amount: payload.amount,
                currency: payload.currency || 'EUR',
                entity_type: payload.entity_type,
                entity_id: payload.entity_id,
                reference_label: payload.reference_label,
                metadata: payload.metadata || {}
            })
            .select()
            .single();

        if (error) throw new GError('BUDGET_CONSUMPTION_LINK_FAILED', 'Failed to link entity to budget line', error);
        return data as BudgetConsumptionLink;
    }

    /**
     * Fetches a summary of consumption (Committed, Accrued, Paid) for all lines in a version.
     */
    static async getVersionConsumptionSummary(supabase: SupabaseClient, versionId: string): Promise<BudgetLineConsumptionSummary[]> {
        const { data, error } = await supabase.rpc('get_budget_line_consumption', {
            p_version_id: versionId
        });

        if (error) throw new GError('BUDGET_CONSUMPTION_FETCH_FAILED', 'Failed to fetch budget consumption summary', error);
        return data as BudgetLineConsumptionSummary[];
    }

    /**
     * Gets detailed links for a specific line and period.
     */
    static async getConsumptionDetails(supabase: SupabaseClient, lineId: string, periodId: string): Promise<BudgetConsumptionLink[]> {
        const { data, error } = await supabase
            .from('eth_budget_consumption_links')
            .select('*')
            .eq('line_id', lineId)
            .eq('period_id', periodId)
            .order('created_at', { ascending: false });

        if (error) throw new GError('BUDGET_CONSUMPTION_DETAILS_FAILED', 'Failed to fetch consumption details', error);
        return data as BudgetConsumptionLink[];
    }

    /**
     * Removes a link (Unlink).
     */
    static async unlinkEntity(supabase: SupabaseClient, linkId: string): Promise<void> {
        const { error } = await supabase
            .from('eth_budget_consumption_links')
            .delete()
            .eq('id', linkId);

        if (error) throw new GError('BUDGET_CONSUMPTION_UNLINK_FAILED', 'Failed to unlink entity', error);
    }

    /**
     * Calculates the availability for a specific line, including reserve funding.
     */
    static async getBudgetLineAvailability(supabase: SupabaseClient, lineId: string, periodId?: string) {
        // 1. Obtener alocación planificada
        const { data: allocations, error: allocError } = await supabase
            .from('eth_budget_allocations')
            .select('amount')
            .eq('line_id', lineId)
            .maybeSingle(); // Asumiendo un único escenario por ahora en esta consulta simple

        if (allocError) throw allocError;
        const planned = allocations?.amount || 0;

        // 2. Obtener boost de reservas (RPC)
        const { data: boost, error: boostError } = await supabase
            .rpc('get_budget_line_funding_boost', {
                p_line_id: lineId,
                p_period_id: periodId
            });

        if (boostError) throw boostError;

        // 3. Obtener consumo actual
        const { data: consumption, error: consError } = await supabase
            .from('eth_budget_consumption_links')
            .select('amount, consumption_type')
            .eq('line_id', lineId);

        if (consError) throw consError;

        const committed = consumption
            .filter(c => c.consumption_type === 'COMMITTED')
            .reduce((acc, curr) => acc + Number(curr.amount), 0);
        
        const accrued = consumption
            .filter(c => c.consumption_type === 'ACCRUED' || c.consumption_type === 'PAID')
            .reduce((acc, curr) => acc + Number(curr.amount), 0);

        const totalCapacity = Number(planned) + Number(boost);
        
        return {
            line_id: lineId,
            planned: Number(planned),
            funding_boost: Number(boost),
            total_capacity: totalCapacity,
            committed,
            accrued,
            available: totalCapacity - accrued // El disponible real suele ser vs Accrued/Paid
        };
    }
}
