import React from 'react';
import { 
    TrendingUp, 
    TrendingDown, 
    Target, 
    ArrowRightLeft, 
    ShieldCheck, 
    Activity,
    AlertCircle
} from 'lucide-react';
import { BudgetExecutiveSummary } from '@/lib/brain/contracts';
import { cn } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/card';

interface BudgetKpiStripProps {
    summary: BudgetExecutiveSummary;
    currency?: string;
}

/**
 * Franja de KPIs ejecutivos para el Dashboard de Presupuestos.
 * Muestra los indicadores clave con un diseño premium y semántica visual.
 */
export function BudgetKpiStrip({ summary, currency = '€' }: BudgetKpiStripProps) {
    const consumptionPct = summary.total_planned > 0 
        ? (summary.total_accrued / summary.total_planned) * 100 
        : 0;

    const kpis = [
        {
            label: "Presupuesto",
            value: summary.total_planned,
            sub: "Base aprobada",
            icon: Target,
            color: "text-indigo-400",
            bg: "bg-indigo-500/10"
        },
        {
            label: "Comprometido",
            value: summary.total_committed,
            sub: "Gasto Bloqueado",
            icon: ShieldCheck,
            color: "text-amber-400",
            bg: "bg-amber-500/10"
        },
        {
            label: "Ejecutado",
            value: summary.total_accrued,
            sub: `${consumptionPct.toFixed(1)}% Consumido`,
            icon: Activity,
            color: consumptionPct > 95 ? "text-rose-400" : "text-emerald-400",
            bg: consumptionPct > 95 ? "bg-rose-500/10" : "bg-emerald-500/10"
        },
        {
            label: "Disponible",
            value: summary.total_available,
            sub: "Remanente actual",
            icon: TrendingDown,
            color: summary.total_available < 0 ? "text-rose-500" : "text-indigo-300",
            bg: summary.total_available < 0 ? "bg-rose-500/10" : "bg-indigo-500/5"
        },
        {
            label: "Intercompany",
            value: summary.intercompany_net,
            sub: "Cargos Netos",
            icon: ArrowRightLeft,
            color: "text-blue-400",
            bg: "bg-blue-500/10"
        },
        {
            label: "Forecast Gap",
            value: summary.forecast_gap,
            sub: "Desvío Estimado",
            icon: TrendingUp,
            color: Math.abs(summary.forecast_gap) > 1000 ? "text-rose-400" : "text-slate-400",
            bg: "bg-slate-100 dark:bg-white/5"
        }
    ];

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            {kpis.map((kpi, i) => (
                <Card key={i} className="bg-white dark:bg-[#0a0a0a] border-slate-200 dark:border-white/5 rounded-[2.5rem] overflow-hidden group hover:border-indigo-500/20 transition-all duration-500">
                    <CardContent className="p-8">
                        <div className="flex items-center justify-between mb-4">
                            <div className={cn(
                                "p-3 rounded-2xl transition-transform group-hover:scale-110 duration-500", 
                                kpi.bg
                            )}>
                                <kpi.icon className={cn("h-5 w-5", kpi.color)} />
                            </div>
                            {kpi.label === 'Ejecutado' && summary.critical_alerts_count > 0 && (
                                <div className="flex items-center gap-1 bg-rose-500/10 px-2 py-1 rounded-full">
                                    <AlertCircle className="h-3 w-3 text-rose-500 animate-pulse" />
                                    <span className="text-[8px] font-black text-rose-500">{summary.critical_alerts_count}</span>
                                </div>
                            )}
                        </div>
                        <p className="text-[10px] font-bold uppercase text-slate-500 tracking-[0.2em] mb-1">{kpi.label}</p>
                        <h3 className="text-3xl font-black italic tracking-tighter text-slate-800 dark:text-white truncate">
                            {kpi.value.toLocaleString()} <span className="text-xs opacity-30 not-italic ml-1 font-bold">{currency}</span>
                        </h3>
                        <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest mt-2 block group-hover:text-slate-500 dark:text-white/70 transition-colors">
                            {kpi.sub}
                        </p>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}
