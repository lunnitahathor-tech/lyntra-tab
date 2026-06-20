import { supabaseAdmin } from "@/lib/supabase-admin";
import { GError, GMath, GDate } from "@/lib/globals";
import { AlertService } from "./alert.service";
import { 
    CashPositionRecord, 
    CashPositionSummary,
    ForecastRecord,
    ForecastScenario,
    ForecastSummary,
    LiquidityAlert
} from "../contracts/banking";
import { BankPoolFilterInput } from "../contracts/bank-pool";

/**
 * Service to calculate real-time cash position and aggregations.
 * Strictly avoids UI double-counting by centralizing financial logic.
 */
export class CashPositionService {

    /**
     * Get real-time position for all accounts in scope.
     */
    static async getPosition(filters?: BankPoolFilterInput): Promise<CashPositionRecord[]> {
        let query = supabaseAdmin
            .from('bank_accounts')
            .select('*')
            .eq('is_active', true);

        if (filters?.company_id) query = query.eq('company_id', filters.company_id);
        if (filters?.currency) query = query.eq('currency', filters.currency);

        const { data, error } = await query;
        if (error || !data) throw new GError("Failed to fetch cash position: " + error?.message);

        return data.map(row => {
            // Simplified variation calculation for now (could be derived from movements)
            const variation = row.current_balance - (row.opening_balance || row.current_balance);
            const varPct = row.opening_balance ? (variation / Math.abs(row.opening_balance)) * 100 : 0;

            return {
                company_id: row.company_id,
                account_id: row.id,
                account_name: row.name,
                bank_name: row.bank_name,
                currency: row.currency as any,
                balance_opening: row.opening_balance || 0,
                balance_current: row.current_balance || 0,
                balance_available: row.available_balance || row.current_balance || 0,
                variation_daily: variation,
                variation_pct: varPct,
                last_update: row.updated_at,
                status: row.current_balance < 0 ? 'CRITICAL' : (varPct < -10 ? 'WARNING' : 'OK')
            };
        });
    }

    /**
     * Get advanced multi-bucket forecast based on current position, expected flows, recurrences and payment batches.
     */
    static async getForecast(params: {
        company_id: string;
        currency: string;
        scenario: ForecastScenario;
        horizon_days?: number;
    }): Promise<ForecastSummary> {
        const { company_id, currency, scenario, horizon_days = 90 } = params;
        const now = new Date();
        const todayStr = now.toISOString().split('T')[0];
        const endStr = new Date(now.getTime() + horizon_days * 86400000).toISOString().split('T')[0];

        // 1. Initial Position
        const positions = await this.getPosition({ company_id, currency });
        const openingCash = positions.reduce((sum, p) => sum + p.balance_available, 0);

        // 2. Data Gathering
        // 2.1 Explicit Forecast Lines
        const { data: lines } = await supabaseAdmin
            .from('cf_forecast_lines')
            .select('*')
            .eq('company_id', company_id)
            .eq('currency', currency)
            .gte('due_date', todayStr)
            .lte('due_date', endStr);

        // 2.2 Recurring Events (Calendar)
        const { data: recurrences } = await supabaseAdmin
            .from('cashflow_calendar_events')
            .select('*')
            .eq('company_id', company_id)
            .eq('is_active', true);

        // 2.3 Approved Payment Batches (Impact)
        const { data: batches } = await supabaseAdmin
            .from('eth_payment_batches')
            .select('total_amount, execution_date')
            .eq('company_id', company_id)
            .eq('currency', currency)
            .in('status', ['approved', 'ready_for_export'])
            .gte('execution_date', todayStr);

        // 3. Scenario Multipliers (from domain config if possible, else hardcoded)
        const inflowMult = scenario === 'OPTIMISTIC' ? 1.15 : (scenario === 'PESSIMISTIC' ? 0.85 : 1.0);
        const outflowMult = scenario === 'OPTIMISTIC' ? 0.85 : (scenario === 'PESSIMISTIC' ? 1.25 : 1.0);

        // 4. Engine: Project daily first
        const daily: ForecastRecord[] = [];
        const alerts: LiquidityAlert[] = [];
        let rollingBalance = openingCash;

        for (let i = 0; i < horizon_days; i++) {
            const date = new Date(now.getTime() + i * 86400000);
            const dStr = date.toISOString().split('T')[0];
            const dayOfMonth = date.getDate();

            let dayInflows = 0;
            let dayOutflows = 0;

            // Add explicit lines
            const dayLines = (lines || []).filter(l => l.due_date === dStr);
            dayLines.forEach(l => {
                const val = Number(l.amount);
                if (val > 0) dayInflows += val * inflowMult;
                else dayOutflows += val * outflowMult;
            });

            // Add recurrences
            const dayRecs = (recurrences || []).filter(r => r.day_of_month === dayOfMonth);
            dayRecs.forEach(r => {
                const val = Number(r.amount_fixed || 0);
                if (r.event_type === 'INCOME') dayInflows += val * inflowMult;
                else dayOutflows -= val * outflowMult; // Note: amount_fixed is likely positive in UI
            });

            // Add payment batches impact
            const dayBatches = (batches || []).filter(b => b.execution_date === dStr);
            dayBatches.forEach(b => {
                dayOutflows -= Number(b.total_amount) * 1.0; // Batches are committed 100%
            });

            const opening = rollingBalance;
            rollingBalance += (dayInflows + dayOutflows);

            daily.push({
                date: dStr,
                opening_balance: opening,
                inflows: dayInflows,
                outflows: dayOutflows,
                closing_balance: rollingBalance,
                scenario
            });

            if (rollingBalance < 0) {
                // Trigger operational alert
                await AlertService.triggerAlert({
                    company_id,
                    category: 'TREASURY',
                    severity: rollingBalance < -100000 ? 'CRITICAL' : 'HIGH',
                    title: `Liquidity Breach: ${dStr}`,
                    description: `Projected overdraft of ${rollingBalance.toFixed(2)} ${currency} in scenario ${scenario}.`,
                    fingerprint: `breach-${company_id}-${dStr}`
                });

                alerts.push({
                    id: `breach-${dStr}`,
                    date: dStr,
                    type: 'OVERDRAFT',
                    severity: 'CRITICAL',
                    message: `Liquidity breach detected: projected overdraft of ${rollingBalance.toFixed(2)} ${currency}`,
                    impact_amount: rollingBalance
                });
            }
        }

        // 5. Bucketing Logic (Weekly/Monthly)
        const weekly: ForecastRecord[] = [];
        const monthly: ForecastRecord[] = [];

        // Simplified grouping for Weekly
        for (let i = 0; i < daily.length; i += 7) {
            const chunk = daily.slice(i, i + 7);
            if (chunk.length === 0) break;
            const weekKey = `W${Math.floor(i/7) + 1}`;
            weekly.push({
                date: weekKey,
                opening_balance: chunk[0].opening_balance,
                inflows: chunk.reduce((sum, c) => sum + c.inflows, 0),
                outflows: chunk.reduce((sum, c) => sum + c.outflows, 0),
                closing_balance: chunk[chunk.length - 1].closing_balance,
                scenario,
                is_bucket: true
            });
        }

        return {
            company_id,
            currency,
            buckets: {
                DAILY: daily,
                WEEKLY: weekly,
                MONTHLY: monthly // TODO: Implement full monthly grouping
            },
            critical_alerts: alerts
        };
    }

    /**
     * Get summary of cash positions.
     */
    static async getSummary(filters?: BankPoolFilterInput): Promise<{
        total_balance: number;
        total_available: number;
        accounts_count: number;
        currencies: string[];
    }> {
        const positions = await this.getPosition(filters);
        const total_balance = positions.reduce((sum, p) => sum + p.balance_current, 0);
        const total_available = positions.reduce((sum, p) => sum + p.balance_available, 0);
        const accounts_count = positions.length;
        const currencies = [...new Set(positions.map(p => p.currency))];

        return {
            total_balance,
            total_available,
            accounts_count,
            currencies
        };
    }
}
