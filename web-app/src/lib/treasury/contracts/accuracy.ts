import { EntityID, CompanyScope, MoneyAmount, CurrencyCode } from '../types';

export interface ForecastVarianceRecord extends CompanyScope {
    forecast_line_id: EntityID;
    snapshot_id: EntityID;
    snapshot_period: string;
    category_id?: EntityID;
    currency: CurrencyCode;
    due_date: string;
    forecast_amount: MoneyAmount;
    actual_amount: MoneyAmount;
    variance_amount: MoneyAmount;
    accuracy_score: number; // 0 to 100
}

export interface AccuracySummary extends CompanyScope {
    period: string;
    category_id?: EntityID;
    total_forecast: MoneyAmount;
    total_actual: MoneyAmount;
    total_variance: MoneyAmount;
    weighted_accuracy_score: number;
}
