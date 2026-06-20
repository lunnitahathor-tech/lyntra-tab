import { ForecastLine } from '../contracts/forecast';

export function toForecastLineDomain(row: any): ForecastLine {
  return {
    id: row.id,
    company_id: row.company_id,
    group_id: row.group_id,
    category_id: row.category_id,
    amount: Number(row.amount),
    currency: row.currency || 'EUR',
    expected_date: row.expected_date || row.date,
    description: row.description || '',
    reference: row.reference,
    probability: row.probability ? Number(row.probability) : undefined,
    tags: row.tags,
    metadata: row.metadata,
    created_at: row.created_at,
    updated_at: row.updated_at
  };
}
