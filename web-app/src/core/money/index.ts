/**
 * Lyntra OS - Money Core Module
 * 
 * Rules:
 * 1. Internal values MUST be integers (cents).
 * 2. Floats are forbidden for storage or internal calculation.
 * 3. Conversion occurs only at the edges (input/output).
 */

export type CentValue = number; // Integer representing cents

export const Money = {
    /**
     * Converts a float/decimal string to cents (integer)
     */
    toCents: (amount: number | string): CentValue => {
        const num = typeof amount === 'string' ? parseFloat(amount) : amount;
        return Math.round(num * 100);
    },

    /**
     * Converts cents to float
     */
    fromCents: (cents: CentValue): number => {
        return cents / 100;
    },

    /**
     * Formats cents for display
     */
    format: (cents: CentValue, currency: string = 'EUR'): string => {
        const amount = cents / 100;
        return new Intl.NumberFormat('es-ES', {
            style: 'currency',
            currency,
        }).format(amount);
    },

    /**
     * Safe addition
     */
    add: (...amounts: CentValue[]): CentValue => {
        return amounts.reduce((acc, val) => acc + val, 0);
    },

    /**
     * Safe subtraction
     */
    subtract: (a: CentValue, b: CentValue): CentValue => {
        return a - b;
    }
};
