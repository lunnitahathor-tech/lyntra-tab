import type { CurrencyCode } from './types';

/**
 * Format a number as a full currency string.
 * Example: "450.000 €"
 */
export function formatCurrency(
  value: number,
  currency: CurrencyCode = 'EUR'
): string {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

/**
 * Format a number as a compact currency string.
 * Example: "450 mil €" / "1,2 M€"
 */
export function formatCompactCurrency(
  value: number,
  currency: CurrencyCode = 'EUR'
): string {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency,
    notation: 'compact',
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
  }).format(value);
}