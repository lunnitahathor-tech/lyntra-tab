import { EntityID, CurrencyCode, MoneyAmount } from '../types';

export type GranularityType = 'DAILY' | 'WEEKLY' | 'MONTHLY';

export interface CashFlowAnalysisFilters {
    company_id: EntityID;
    start_date: string;
    end_date: string;
    granularity: GranularityType;
    account_ids?: EntityID[];
    category_ids?: string[];
}

export interface CashFlowAnalysisKpi {
    label: string;
    value: MoneyAmount | null;
    previous_value?: MoneyAmount | null;
    delta_abs?: MoneyAmount | null;
    delta_pct?: number | null;
    trend: 'UP' | 'DOWN' | 'NEUTRAL';
}

export interface CashFlowAnalysisSummary {
    opening_balance: CashFlowAnalysisKpi;
    inflows: CashFlowAnalysisKpi;
    outflows: CashFlowAnalysisKpi;
    net_cash_flow: CashFlowAnalysisKpi;
    closing_balance: CashFlowAnalysisKpi;
}

export interface CashFlowSeriesPoint {
    label: string; // e.g. "2026-03-01" or "W12"
    date: string;  // ISO
    inflow: MoneyAmount;
    outflow: MoneyAmount;
    net: MoneyAmount;
    balance: MoneyAmount;
}

export interface CashFlowCategoryBreakdown {
    category_id: string;
    category_name: string;
    amount: MoneyAmount;
    percentage: number;
    previous_amount: MoneyAmount;
    delta_pct: number;
    trend: 'UP' | 'DOWN' | 'NEUTRAL';
}

export interface CashFlowDrilldownRow {
    id: EntityID;
    date: string;
    description: string;
    amount: MoneyAmount;
    currency: CurrencyCode;
    account_name: string;
    category_name: string;
    counterparty?: string;
    status: string;
}

export interface CashFlowAnalysisResponse {
    summary: CashFlowAnalysisSummary;
    series: CashFlowSeriesPoint[];
    breakdown: {
        inflows: CashFlowCategoryBreakdown[];
        outflows: CashFlowCategoryBreakdown[];
    };
    drilldown: CashFlowDrilldownRow[];
}

export interface CashFlowAnalysisError {
    message: string;
    details?: string | null;
    code?: string | null;
}
