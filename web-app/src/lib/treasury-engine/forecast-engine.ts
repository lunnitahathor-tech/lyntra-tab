import { GDate } from "../globals";
import { ForecastConfig } from "@/contracts/config/domain-configs";

export interface ForecastItem {
    date: string;
    amount: number;
    type: 'INFLOW' | 'OUTFLOW';
    category: string;
    isDirect: boolean;
    confidence: number;
}

export interface StressParameters {
    collectionDelayDays: number;
    paymentAccelerationDays: number;
    interestRateShiftBps: number;
    salesScenario: 'BASE' | 'OPTIMISTIC' | 'CONSERVATIVE' | 'CRISIS';
}

export const DEFAULT_FORECAST_CONFIG: ForecastConfig = {
    defaultHorizonDays: 30,
    salesRecurrencePatterns: {},
    stressMultipliers: {
        optimistic: 1.15,
        conservative: 0.85,
        crisis: 0.60
    }
};

export class ForecastEngine {
    /**
     * Generates a liquidity projection.
     */
    static generate(
        directInflows: ForecastItem[],
        directOutflows: ForecastItem[],
        history: ForecastItem[], 
        params: StressParameters,
        config: ForecastConfig = DEFAULT_FORECAST_CONFIG
    ): ForecastItem[] {
        let projection: ForecastItem[] = [];

        // 1. PROCESS DIRECT INFLOWS
        const adjustedInflows = (directInflows as any[]).map(item => ({
            ...item,
            date: this.addDays(item.date, params.collectionDelayDays)
        }));

        // 2. PROCESS DIRECT OUTFLOWS
        const adjustedOutflows = (directOutflows as any[]).map(item => ({
            ...item,
            date: this.addDays(item.date, -params.paymentAccelerationDays)
        }));

        // 3. GENERATE INDIRECT ITEMS (Patterns)
        const indirectItems = this.generateIndirectItems(history, params.salesScenario, config);

        projection = [...adjustedInflows, ...adjustedOutflows, ...indirectItems];

        // Sort by date
        return (projection as any[]).sort((a: any, b: any) => (new GDate(a.date) as any).getTime() - (new GDate(b.date) as any).getTime());
    }

    private static generateIndirectItems(
        history: ForecastItem[], 
        scenario: 'BASE' | 'OPTIMISTIC' | 'CONSERVATIVE' | 'CRISIS',
        config: ForecastConfig
    ): ForecastItem[] {
        const multipliers: any = {
            'BASE': 1.0,
            'OPTIMISTIC': config.stressMultipliers.optimistic,
            'CONSERVATIVE': config.stressMultipliers.conservative,
            'CRISIS': config.stressMultipliers.crisis
        };

        const scenarioMult = multipliers[scenario] ?? 1.0;

        const items: ForecastItem[] = [];
        const today = new GDate() as any;

        // Simplified pattern generation (usually would use config.salesRecurrencePatterns)
        for (let i = 1; i <= 4; i++) {
            const date = new GDate(today) as any;
            date.setDate(today.getDate() + (i * 7));

            items.push({
                date: date.toISOString().split('T')[0],
                amount: 50000 * scenarioMult,
                type: 'INFLOW',
                category: 'Ventas Recurrentes',
                isDirect: false,
                confidence: 70
            });
        }

        return items;
    }

    private static addDays(dateStr: string, days: number): string {
        if (days === 0) return dateStr;
        const result = new GDate(dateStr) as any;
        result.setDate(result.getDate() + days);
        return result.toISOString().split('T')[0];
    }
}
