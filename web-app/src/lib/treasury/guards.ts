import { GNumber, GisNaN, GisFinite } from "../globals";

export class TreasuryGuards {
    /**
     * Ensure an opening balance is not negative (unless specified)
     */
    static validateOpeningBalance(balance: number, context: string): string | null {
        if (balance < 0) {
            return `Warning: Negative opening balance detected in ${context}.`;
        }
        return null;
    }

    /**
     * Sanitize currency
     */
    static sanitizeCurrency(currency: string): string {
        const allowed = ['EUR', 'USD', 'GBP', 'JPY'] as any[];
        return allowed.includes(currency) ? currency : 'EUR';
    }

    /**
     * Validate amount consistency
     */
    static isConsistent(amount: any): boolean {
        const val = GNumber(amount);
        return !GisNaN(val) && GisFinite(val);
    }
}
