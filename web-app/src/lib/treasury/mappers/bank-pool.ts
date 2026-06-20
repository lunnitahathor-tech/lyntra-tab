import { BankProductExposureRecord } from '../contracts/bank-pool';
import { BankProductType, RateType } from '../enums';
import { GNumber, GDate, GMath } from '@/lib/globals';

export function toBankProductExposureDomain(row: any): BankProductExposureRecord {
  const current_balance = GNumber(row.current_balance || 0);
  const credit_limit = GNumber(row.credit_limit || 0);

  // Disponible = lo que tienes de crédito más el balance actual (o solo balance si no hay límite de crédito)
  const available_balance = credit_limit > 0 ? (credit_limit + current_balance) : current_balance;

  // Utilización: Sobre lineas de crédito donde el balance suele estar en negativo si debes dinero
  let utilization_pct = 0;
  if (credit_limit > 0 && current_balance < 0) {
    utilization_pct = GMath.min(100, GMath.max(0, (GMath.abs(current_balance) / credit_limit) * 100));
  } else if (credit_limit > 0 && current_balance >= 0) {
    utilization_pct = 0; // Tienes fondos propios, no usas el crédito
  }

  return {
    id: row.id,
    company_id: row.company_id,
    name: row.name,
    bank_name: row.bank_name,
    product_type: row.product_type as BankProductType,
    currency: row.currency || 'EUR',
    current_balance,
    credit_limit,
    available_balance,
    utilization_pct,
    interest_rate: row.interest_rate ? GNumber(row.interest_rate) : undefined,
    rate_type: row.rate_type as RateType || undefined,
    maturity_date: row.maturity_date,
    is_eligible_for_pool: row.is_eligible_for_pool ?? true
  };
}

export function toBankMaturityDomain(row: any) {
  const now = GDate.now();
  const mDate = row.maturity_date ? (new GDate(row.maturity_date) as any).getTime() : 0;
  const diffDays = mDate ? GMath.ceil((mDate - now) / (1000 * 3600 * 24)) : 999;

  let bucket: any = 'LOW_RISK';
  let risk: any = 'LOW';

  if (diffDays < 0) {
    bucket = 'OVERDUE';
    risk = 'CRITICAL';
  } else if (diffDays <= 7) {
    bucket = 'IMMEDIATE_7D';
    risk = 'CRITICAL';
  } else if (diffDays <= 30) {
    bucket = 'HIGH_RISK_30D';
    risk = 'HIGH';
  } else if (diffDays <= 60) {
    bucket = 'MEDIUM_RISK_60D';
    risk = 'MEDIUM';
  } else if (diffDays <= 90) {
    bucket = 'MONITOR_90D';
    risk = 'LOW';
  }

  return {
    product_id: row.id,
    product_name: row.name,
    bank_name: row.bank_name,
    company_id: row.company_id,
    currency: row.currency || 'EUR',
    amount: GMath.abs(GNumber(row.current_balance || 0)),
    maturity_date: row.maturity_date,
    days_remaining: diffDays,
    maturity_bucket: bucket,
    risk_level: risk,
    is_critical: diffDays <= 30 && diffDays >= 0,
    is_overdue: diffDays < 0,
    status: row.is_active ? 'ACTIVE' : 'INACTIVE'
  };
}
