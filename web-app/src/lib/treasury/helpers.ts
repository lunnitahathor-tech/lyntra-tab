import type { ObligationSeverity } from './types';

// ─── Debtor risk helpers ─────────────────────────

/** Tailwind bg class for the debtor initial circle */
export function getRiskBg(riskPct: number): string {
  if (riskPct >= 80) return 'bg-red-500/80';
  if (riskPct >= 50) return 'bg-orange-500/80';
  return 'bg-amber-500/80';
}

/** Tailwind bg class for the debtor risk bar */
export function getRiskBarClass(riskPct: number): string {
  if (riskPct >= 80) return 'bg-red-500/80';
  if (riskPct >= 50) return 'bg-orange-500/80';
  return 'bg-amber-500/80';
}

/** Tailwind text class for overdue days label */
export function getDayColor(riskPct: number): string {
  if (riskPct >= 80) return 'text-red-400';
  if (riskPct >= 50) return 'text-orange-400';
  return 'text-amber-400';
}

/** Label for overdue days */
export function getRiskBadgeLabel(overdueDays: number): string {
  return `+${overdueDays} días vencido`;
}

/** Subtitle text for debtor row */
export function getDebtorSub(overdueDays: number): string {
  if (overdueDays >= 45) return 'Deudor de alto riesgo';
  if (overdueDays >= 30) return 'Seguimiento intensivo';
  return 'Seguimiento activo';
}

// ─── Obligation helpers ──────────────────────────

const DOT_MAP: Record<ObligationSeverity, string> = {
  critical: 'bg-red-500',
  warning: 'bg-amber-500',
  info: 'bg-sky-500',
};

const TEXT_MAP: Record<ObligationSeverity, string> = {
  critical: 'text-red-400',
  warning: 'text-amber-400',
  info: 'text-sky-400',
};

/** Tailwind bg class for the severity dot */
export function getSeverityDot(severity: ObligationSeverity): string {
  return DOT_MAP[severity];
}

/** Alias for severity dot class */
export function getSeverityDotClass(severity: ObligationSeverity): string {
  return DOT_MAP[severity];
}

/** Tailwind text class for severity text */
export function getSeverityTextColor(severity: ObligationSeverity): string {
  return TEXT_MAP[severity];
}

/** Human-readable due date label */
export function getDueLabel(daysUntilDue: number): string {
  if (daysUntilDue < 0) return '⚠️ Vencida';
  if (daysUntilDue === 0) return 'Vence hoy';
  if (daysUntilDue === 1) return 'Vence mañana';
  return `Vence en ${daysUntilDue} días`;
}