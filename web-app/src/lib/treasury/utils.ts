
import { GDate, GMath } from "../globals";

export class TreasuryTimeUtils {
    /**
     * Genera una etiqueta de semana consistente (p.ej. "2024-W12")
     */
    static getWeekLabel(date: Date | string | number): string {
        const d = new GDate(date) as any;
        // Cálculo ISO week aproximado para tesorería
        const target = new GDate(d.valueOf());
        const dayNr = (d.getDay() + 6) % 7;
        target.setDate(target.getDate() - dayNr + 3);
        const firstThursday = target.valueOf();
        target.setMonth(0, 1);
        if (target.getDay() !== 4) {
            target.setMonth(0, 1 + ((4 - target.getDay()) + 7) % 7);
        }
        const weekNum = 1 + GMath.ceil((firstThursday - target.valueOf()) / 604800000);
        return `${d.getFullYear()}-W${weekNum}`;
    }

    /**
     * Obtiene el inicio de la semana actual (Lunes)
     */
    static getStartOfWeek(date: Date = new GDate()): Date {
        const d = new GDate(date);
        const day = d.getDay();
        const diff = d.getDate() - day + (day === 0 ? -6 : 1);
        const start = new GDate(d.setDate(diff));
        start.setHours(0, 0, 0, 0);
        return start;
    }
}
