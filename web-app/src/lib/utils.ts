import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
}

export function formatCurrency(value: number, options: any = {}) {
    if (Number.isNaN(value) || value === undefined || value === null) {
        return "Sincronizando...";
    }
    return value.toLocaleString('es-ES', { style: 'currency', currency: 'EUR', ...options });
}

export function formatPercentage(value: number, options: any = {}) {
    if (Number.isNaN(value) || value === undefined || value === null) {
        return "—";
    }
    return (value / 100).toLocaleString('es-ES', { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 2, ...options });
}

export function formatPercent(value: number, options: any = {}) {
    if (Number.isNaN(value) || value === undefined || value === null) {
        return "—";
    }
    return value.toLocaleString('es-ES', { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 2, ...options });
}

export function formatLiquidity(total: number): string {
    if (Number.isNaN(total) || total === undefined || total === null) {
        return "Sincronizando...";
    }

    if (total >= 1_000_000) {
        return `${(total / 1_000_000).toFixed(2)}M €`;
    }

    return new Intl.NumberFormat("es-ES", {
        style: "currency",
        currency: "EUR",
    }).format(total);
}
