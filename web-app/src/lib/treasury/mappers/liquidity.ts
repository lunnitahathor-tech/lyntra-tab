import { LiquidityPolicy } from '../contracts/liquidity';

export function toLiquidityPolicyDomain(row: any): LiquidityPolicy {
    return {
        id: row.id,
        company_id: row.company_id,
        base_currency: row.base_currency || 'EUR',
        min_operational_buffer: Number(row.min_operational_buffer),
        restricted_cash: Number(row.restricted_cash),
        max_mobilizable_pct: Number(row.max_mobilizable_pct),
        stress_multiplier: Number(row.stress_multiplier)
    };
}
