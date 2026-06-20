import { 
    BudgetVarianceSummary, 
    BudgetVarianceStatus, 
    BudgetControlPolicy 
} from './contracts';

/**
 * BudgetVarianceService
 * Motor de cálculo de desviaciones y analítica comparativa.
 */
export class BudgetVarianceService {
    
    /**
     * Calcula la desviación entre un valor real y uno planificado.
     * @param actual El valor real consumido.
     * @param planned El valor planificado (Budget o Forecast).
     * @param policy Política de control opcional para determinar el estado semántico.
     */
    static calculateVariance(
        actual: number, 
        planned: number, 
        policy?: BudgetControlPolicy
    ): BudgetVarianceSummary {
        const absolute_delta = actual - planned;
        
        // Evitar división por cero
        let percentage_delta = 0;
        if (planned !== 0) {
            percentage_delta = (absolute_delta / Math.abs(planned)) * 100;
        } else if (actual !== 0) {
            // Si el presupuesto es 0 pero hay gasto, la desviación es "infinita" (marcamos 100% simbólico o real)
            percentage_delta = actual > 0 ? 100 : -100;
        }

        let status: BudgetVarianceStatus = 'NEUTRAL';

        // Lógica de Semáforo (Basada en Gastos: Favorable si real < planned)
        if (absolute_delta <= 0) {
            status = 'FAVORABLE';
        } else {
            // Si hay sobrecoste, evaluamos la gravedad según la política
            const ratio = planned !== 0 ? actual / planned : (actual > 0 ? 2 : 1);
            
            if (policy) {
                if (ratio >= (policy.critical_threshold || 1)) {
                    status = 'CRITICAL';
                } else if (ratio >= (policy.warning_threshold || 0.8)) {
                    status = 'NEUTRAL'; // Opcionalmente 'WARNING' si extendiéramos el tipo
                }
            } else {
                // Fallback si no hay política: >10% es crítico para este ejemplo
                status = percentage_delta > 10 ? 'CRITICAL' : 'NEUTRAL';
            }
        }

        return {
            absolute_delta,
            percentage_delta,
            status
        };
    }

    /**
     * Formatea una desviación porcentual para visualización.
     */
    static formatPercentage(value: number): string {
        const prefix = value > 0 ? '+' : '';
        return `${prefix}${value.toFixed(1)}%`;
    }

    /**
     * Determina el color CSS (Tailwind) basado en el estado.
     */
    static getStatusColor(status: BudgetVarianceStatus): string {
        switch (status) {
            case 'FAVORABLE': return 'text-emerald-500';
            case 'CRITICAL': return 'text-rose-500';
            default: return 'text-amber-500';
        }
    }

    /**
     * Determina el color de fondo (Tailwind) para heatmaps.
     */
    static getStatusBg(status: BudgetVarianceStatus, intensity: number = 0.1): string {
        // intensity escala de 0 a 1
        switch (status) {
            case 'FAVORABLE': return `bg-emerald-500/${Math.round(intensity * 100)}`;
            case 'CRITICAL': return `bg-rose-500/${Math.round(intensity * 100)}`;
            default: return `bg-amber-500/${Math.round(intensity * 100)}`;
        }
    }
}


