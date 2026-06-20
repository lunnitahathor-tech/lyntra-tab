import { supabaseAdmin } from "@/lib/supabase-admin";
import { GError } from "@/lib/globals";
import { 
    TreasuryMovementRecord, 
    TreasuryMovementSummary, 
    TreasuryMovementDirection 
} from "../contracts/movements";

/**
 * Service to manage normalized treasury movements (Source of Truth for Cashflow/Recon).
 */
export class TreasuryMovementService {

    /**
     * List movements with standard enterprise filtering.
     */
    static async listMovements(filters: {
        company_id?: string;
        account_id?: string;
        start_date?: string;
        end_date?: string;
        direction?: TreasuryMovementDirection;
        status?: string;
    }): Promise<TreasuryMovementRecord[]> {
        
        // Use Canonical View for enriched data
        let query = supabaseAdmin
            .from('v_canonical_cash_movement')
            .select('*');

        if (filters.company_id) query = query.eq('company_id', filters.company_id);
        if (filters.account_id) query = query.eq('product_id', filters.account_id);
        
        // Respect Accounting Date as primary filter for simple lists
        if (filters.start_date) query = query.gte('date_accounting', filters.start_date);
        if (filters.end_date) query = query.lte('date_accounting', filters.end_date);
        
        if (filters.direction) {
            if (filters.direction === 'INFLOW') query = query.gt('amount', 0);
            if (filters.direction === 'OUTFLOW') query = query.lt('amount', 0);
        }

        const { data, error } = await query.order('date_accounting', { ascending: false });

        if (error) throw new GError("Failed to fetch movement records: " + error.message);
        
        return data as unknown as TreasuryMovementRecord[];
    }

    /**
     * Get aggregated movement summary for a specific period.
     */
    static async getMovementSummary(companyId: string, startDate: string, endDate: string): Promise<TreasuryMovementSummary> {
        const movements = await this.listMovements({ 
            company_id: companyId, 
            start_date: startDate, 
            end_date: endDate 
        });

        let inflow = 0;
        let outflow = 0;

        movements.forEach(m => {
            if (m.amount > 0) inflow += m.amount;
            else outflow += Math.abs(m.amount);
        });

        return {
            company_id: companyId,
            total_inflow: inflow,
            total_outflow: outflow,
            net_variation: inflow - outflow,
            currency: 'EUR', // Default for now
            count: movements.length,
            period_start: startDate,
            period_end: endDate
        };
    }
}
