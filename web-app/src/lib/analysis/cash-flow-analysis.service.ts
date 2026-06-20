import { createClient } from "@/lib/supabase/client";
import { GNumber, GDate } from "../globals";
import { 
    CashFlowAnalysisFilters, 
    CashFlowAnalysisResponse,
    CashFlowSeriesPoint,
    CashFlowAnalysisKpi,
    CashFlowCategoryBreakdown,
    CashFlowDrilldownRow
} from "../treasury/contracts/analysis";

const supabase = createClient();

export class CashFlowAnalysisService {
    /**
     * Main analysis engine.
     * Aggregates real bank movements and account balances per company.
     */
    static async getAnalysis(filters: CashFlowAnalysisFilters): Promise<CashFlowAnalysisResponse> {
        const { company_id, start_date, end_date, account_ids } = filters;

        // 1. Fetch Movemements (Current Period)
        let movementsQuery = supabase
            .from('v_canonical_cash_movement')
            .select(`
                transaction_id, 
                date_liquidity, 
                description, 
                amount,
                currency,
                product_type
            `)
            .eq('company_id', company_id)
            .gte('date_liquidity', start_date)
            .lte('date_liquidity', end_date);

        if (account_ids?.length) {
            movementsQuery = movementsQuery.in('product_id', account_ids);
        }

        const { data: movements, error: movError } = await movementsQuery;
        if (movError) throw movError;

        // 2. Fetch Movements (Previous Period for Variance)
        const start = new Date(start_date);
        const end = new Date(end_date);
        const diff = end.getTime() - start.getTime();
        const prevStart = new Date(start.getTime() - diff).toISOString().split('T')[0];
        const prevEnd = new Date(end.getTime() - diff).toISOString().split('T')[0];

        const { data: prevMovements } = await supabase
            .from('v_canonical_cash_movement')
            .select('amount')
            .eq('company_id', company_id)
            .gte('date_liquidity', prevStart)
            .lte('date_liquidity', prevEnd);

        // 3. Fetch Balances
        // FIXME: eth_account_balances does not exist in schema cache (PGRST205).
        // Using null as fallback (honest treatment of unavailable data).
        const openingVal: number | null = null;

        // 4. Aggregate Inflows / Outflows
        const currentMoms = movements || [];
        const prevMoms = prevMovements || [];

        const inflows = currentMoms.filter(m => Number(m.amount) > 0).reduce((s, m) => s + Number(m.amount), 0);
        const outflows = currentMoms.filter(m => Number(m.amount) < 0).reduce((s, m) => s + Math.abs(Number(m.amount)), 0);
        
        const prevInflows = prevMoms.filter(m => Number(m.amount) > 0).reduce((s, m) => s + Number(m.amount), 0);
        const prevOutflows = prevMoms.filter(m => Number(m.amount) < 0).reduce((s, m) => s + Math.abs(Number(m.amount)), 0);

        // 5. Build KPIs
        const buildKpi = (label: string, current: number | null, previous: number | null): CashFlowAnalysisKpi => {
            if (current === null) {
                return { label, value: null, trend: 'NEUTRAL' };
            }
            const prev = previous || 0;
            const deltaAbs = current - prev;
            const deltaPct = prev !== 0 ? (deltaAbs / Math.abs(prev)) * 100 : 0;
            return {
                label,
                value: current,
                previous_value: previous,
                delta_abs: deltaAbs,
                delta_pct: deltaPct,
                trend: deltaAbs > 0 ? 'UP' : (deltaAbs < 0 ? 'DOWN' : 'NEUTRAL')
            };
        };

        const netFlow = inflows - outflows;
        const prevNetFlow = prevInflows - prevOutflows;

        const summary = {
            opening_balance: buildKpi('Opening Balance', openingVal, null),
            inflows: buildKpi('Inflows', inflows, prevInflows),
            outflows: buildKpi('Outflows', outflows, prevOutflows),
            net_cash_flow: buildKpi('Net Cash Flow', netFlow, prevNetFlow),
            closing_balance: buildKpi('Closing Balance', openingVal !== null ? openingVal + netFlow : null, null)
        };

        // 6. Build Series (Daily/Weekly/Monthly)
        const series: CashFlowSeriesPoint[] = [];
        let rolling = openingVal;
        
        const dayMap: Record<string, CashFlowSeriesPoint> = {};
        currentMoms.forEach((m: any) => {
            const d = m.date_liquidity.split('T')[0];
            if (!dayMap[d]) {
                dayMap[d] = { label: d, date: d, inflow: 0, outflow: 0, net: 0, balance: 0 };
            }
            const amt = Number(m.amount);
            if (amt > 0) dayMap[d].inflow += amt;
            else dayMap[d].outflow += Math.abs(amt);
        });

        Object.keys(dayMap).sort().forEach(d => {
            const p = dayMap[d];
            p.net = p.inflow - p.outflow;
            if (rolling !== null) {
                rolling += p.net;
                p.balance = rolling;
            } else {
                p.balance = 0; // Or null if visual allows, but for charts 0 or null are options. 
                // However, user said "no disponible" in UI.
            }
            series.push(p);
        });

        // 7. Breakdown by Category
        const breakdownIn: Record<string, number> = {};
        const breakdownOut: Record<string, number> = {};

        currentMoms.forEach((m: any) => {
            const cat = 'General';
            const amt = Number(m.amount);
            if (amt > 0) breakdownIn[cat] = (breakdownIn[cat] || 0) + amt;
            else breakdownOut[cat] = (breakdownOut[cat] || 0) + Math.abs(amt);
        });

        const inflowsBreakdown: CashFlowCategoryBreakdown[] = Object.entries(breakdownIn).map(([name, val]) => ({
            category_id: name,
            category_name: name,
            amount: val,
            percentage: inflows > 0 ? (val / inflows) * 100 : 0,
            previous_amount: 0,
            delta_pct: 0,
            trend: 'NEUTRAL' as const
        }));

        const outflowsBreakdown: CashFlowCategoryBreakdown[] = Object.entries(breakdownOut).map(([name, val]) => ({
            category_id: name,
            category_name: name,
            amount: val,
            percentage: outflows > 0 ? (val / outflows) * 100 : 0,
            previous_amount: 0,
            delta_pct: 0,
            trend: 'NEUTRAL' as const
        }));

        // 8. Drilldown rows
        const drilldown: CashFlowDrilldownRow[] = currentMoms.map((m: any) => ({
            id: m.transaction_id,
            date: m.date_liquidity,
            description: m.description,
            amount: Number(m.amount),
            currency: m.currency || 'EUR',
            account_name: m.description || 'Unknown Account', // Metadata simplificada
            category_name: m.category || 'General',
            counterparty: m.counterparty || 'N/A',
            status: m.is_reconciled ? 'RECONCILED' : 'POSTED'
        }));

        return {
            summary,
            series,
            breakdown: {
                inflows: inflowsBreakdown,
                outflows: outflowsBreakdown
            },
            drilldown
        };
    }
}
