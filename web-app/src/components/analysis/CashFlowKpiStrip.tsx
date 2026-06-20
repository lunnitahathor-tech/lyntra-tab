import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { CashFlowAnalysisSummary, CashFlowAnalysisKpi } from '@/lib/treasury/contracts/analysis';

interface Props {
    summary: CashFlowAnalysisSummary;
    isLoading?: boolean;
}

export function CashFlowKpiStrip({ summary, isLoading }: Props) {
    if (isLoading) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                {[...Array(5)].map((_, i) => (
                    <div key={i} className="h-28 rounded-3xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 animate-pulse" />
                ))}
            </div>
        );
    }

    const items = [
        { key: 'opening', kpi: summary.opening_balance, label: 'Opening Balance' },
        { key: 'inflows', kpi: summary.inflows, label: 'Total Inflows', color: 'text-emerald-400' },
        { key: 'outflows', kpi: summary.outflows, label: 'Total Outflows', color: 'text-rose-400' },
        { key: 'net', kpi: summary.net_cash_flow, label: 'Net Cash Flow' },
        { key: 'closing', kpi: summary.closing_balance, label: 'Closing Balance', highlight: true },
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {items.map((item) => (
                <KpiCard key={item.key} item={item} />
            ))}
        </div>
    );
}

function KpiCard({ item }: { item: any }) {
    const { kpi, label, color, highlight } = item;
    
    return (
        <div className={cn(
            "p-6 rounded-3xl border transition-all duration-300",
            highlight 
                ? "bg-indigo-500/10 border-indigo-500/20 shadow-sm dark:shadow-[0_0_20px_rgba(99,102,241,0.05)]" 
                : "bg-slate-50 dark:bg-white/[0.02] border-slate-200 dark:border-white/5 hover:border-slate-300 dark:border-white/10"
        )}>
            <div className="text-sm font-medium text-slate-500 dark:text-white/40 mb-2">{label}</div>
            <div className={cn("text-2xl font-bold tracking-tight", color || "text-slate-800 dark:text-white")}>
                {kpi.value !== null 
                    ? new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(kpi.value)
                    : "No disponible"}
            </div>
            
            {(kpi.value !== null && kpi.delta_pct !== undefined && kpi.delta_pct !== null) ? (
                <div className="mt-3 flex items-center gap-2">
                    <div className={cn(
                        "flex items-center text-xs font-bold px-2 py-0.5 rounded-full",
                        kpi.delta_pct > 0 ? "bg-emerald-500/10 text-emerald-400" : 
                        kpi.delta_pct < 0 ? "bg-rose-500/10 text-rose-400" : "bg-slate-100 dark:bg-white/5 text-white/40"
                    )}>
                        {kpi.delta_pct > 0 ? <TrendingUp className="w-3 h-3 mr-1" /> : 
                        kpi.delta_pct < 0 ? <TrendingDown className="w-3 h-3 mr-1" /> : <Minus className="w-3 h-3 mr-1" />}
                        {Math.abs(kpi.delta_pct).toFixed(1)}%
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-white/20 uppercase font-bold tracking-widest">vs prev</div>
                </div>
            ) : (
                <div className="mt-3 h-[22px]" /> // Spacer to maintain layout consistency
            )}
        </div>
    );
}
