import { ForecastVarianceRecord } from '../contracts/accuracy';

export function toForecastVarianceDomain(row: any): ForecastVarianceRecord {
    return {
        company_id: row.company_id,
        forecast_line_id: row.forecast_line_id,
        snapshot_id: row.snapshot_id,
        snapshot_period: row.snapshot_period,
        category_id: row.category_id,
        currency: row.currency || 'EUR',
        due_date: row.expected_date,
        forecast_amount: Number(row.forecast_amount),
        actual_amount: Number(row.actual_amount),
        variance_amount: Number(row.variance_amount),
        accuracy_score: Number(row.accuracy_score)
    };
}
