"use client";

import React, { useState, useMemo } from 'react';
import { 
    Activity, 
    Download,
    RefreshCcw,
    Zap,
    AlertTriangle
} from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useCashFlowAnalysis } from "@/hooks/useCashFlowAnalysis";
import { useCompany } from "@/contexts/CompanyContext";
import { CashFlowKpiStrip } from "@/components/analysis/CashFlowKpiStrip";
import { CashFlowChartCard } from "@/components/analysis/CashFlowChartCard";
import { CashFlowBreakdownTable } from "@/components/analysis/CashFlowBreakdownTable";
import { CashFlowDrilldownTable } from "@/components/analysis/CashFlowDrilldownTable";
import { Shell } from "@/shared/components/v2/Shell";
import { toast } from "sonner";

interface CashFlowViewProps {
    dateRange: { from: string; to: string };
}

export function CashFlowView({ dateRange }: CashFlowViewProps) {
    const { activeCompanyId: selectedCompanyId } = useCompany();
    const [rangeType, setRangeType] = useState<'30D' | '90D' | '6M' | '12M' | 'ALL'>('30D');

    const filters = useMemo(() => ({
        company_id: selectedCompanyId || '',
        start_date: dateRange.from,
        end_date: dateRange.to,
        granularity: (rangeType === '12M' || rangeType === 'ALL') ? 'MONTHLY' as const : 'DAILY' as const
    }), [selectedCompanyId, dateRange, rangeType]);

    const { data, isLoading, error, refetch } = useCashFlowAnalysis(filters);

    if (error) {
        return (
            <div className="min-h-[400px] bg-transparent p-8 md:p-12 flex flex-col items-center justify-center text-center space-y-8 animate-in fade-in duration-700">
                <div className="h-24 w-24 rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center justify-center">
                    <Zap className="text-rose-500" size={40} />
                </div>
                <div className="space-y-4">
                    <h2 className="text-4xl font-black text-slate-800 dark:text-white italic uppercase tracking-tighter">Error en Motor Analítico</h2>
                    <p className="text-rose-500/60 text-sm max-w-md font-bold uppercase tracking-widest leading-relaxed">
                        {error.message || "No se ha podido sincronizar con el motor de Cash Flow v5.2"}
                    </p>
                </div>
                <Button 
                    onClick={() => refetch()}
                    className="h-14 px-10 rounded-2xl bg-rose-500 text-white font-black uppercase italic tracking-widest shadow-lg shadow-rose-500/20"
                >
                    <RefreshCcw className="mr-3 h-5 w-5" /> Reintentar Carga
                </Button>
            </div>
        );
    }

    return (
        <div className="space-y-12 pb-24 animate-in fade-in duration-500">
            {/* Range selector */}
            <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative", zIndex: 1, borderBottom: "0.5px solid var(--border-subtle)", paddingBottom: 16 }}>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginRight: 4 }}>Presete de Análisis:</span>
                {(['30D', '90D', '6M', '12M', 'ALL'] as const).map((r) => (
                    <button key={r} onClick={() => setRangeType(r)} style={{
                        padding: "5px 14px", borderRadius: 8, fontFamily: "var(--font-mono)", fontSize: 9, textTransform: "uppercase", letterSpacing: "0.06em", cursor: "pointer", transition: "all 150ms",
                        background: rangeType === r ? "#7c5cfc" : "var(--bg-surface2)",
                        border: rangeType === r ? "0.5px solid #7c5cfc" : "0.5px solid var(--border-normal)",
                        color: rangeType === r ? "#FFFFFF" : "var(--foreground)",
                    }}>
                        {r === 'ALL' ? 'Historial' : r}
                    </button>
                ))}
                <div style={{ flex: 1 }} />
                <button onClick={() => toast.success("Exportando analítica de cashflow a Excel")} style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 14px", borderRadius: 8, fontFamily: "var(--font-mono)", fontSize: 9, cursor: "pointer", border: "0.5px solid rgba(196,72,250,0.25)", background: "rgba(196,72,250,0.08)", color: "#C448FA", textTransform: "uppercase", letterSpacing: "0.08em", transition: "all 150ms" }}>
                    <Download size={11} /> Exportar Reporte
                </button>
            </div>

            {/* 1. KPIs */}
            <div className="dark:bg-white/[0.02] dark:border-white/5 [&_div]:rounded-[2rem] [&_h3]:text-[#C448FA] [&_p]:text-slate-500 [&_span]:font-black">
                <CashFlowKpiStrip summary={data?.summary as any} isLoading={isLoading} />
            </div>

            {/* 2. Main Chart */}
            <Shell className="p-2">
                <CashFlowChartCard series={data?.series || []} isLoading={isLoading} />
            </Shell>

            {/* 3. Breakdowns Side by Side */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                <Shell className="p-8 space-y-6">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="h-10 w-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                            <Activity className="text-emerald-500" size={18} />
                        </div>
                        <h4 className="text-lg font-black italic text-slate-800 dark:text-white uppercase tracking-tighter">Inflows (Entradas)</h4>
                    </div>
                    <div className="[&_table]:text-slate-500 dark:[&_table]:text-white/70 [&_th]:text-slate-600 [&_td]:font-black [&_td]:italic [&_td]:text-slate-800 dark:[&_td]:text-white">
                        <CashFlowBreakdownTable
                            title=""
                            items={data?.breakdown.inflows || []}
                            type="INFLOW"
                        />
                    </div>
                </Shell>

                <Shell className="p-8 space-y-6">
                        <div className="flex items-center gap-4 mb-4">
                        <div className="h-10 w-10 rounded-xl bg-rose-500/10 flex items-center justify-center">
                            <Zap className="text-rose-500" size={18} />
                        </div>
                        <h4 className="text-lg font-black italic text-slate-800 dark:text-white uppercase tracking-tighter">Outflows (Salidas)</h4>
                    </div>
                    <div className="[&_table]:text-slate-500 dark:[&_table]:text-white/70 [&_th]:text-slate-600 [&_td]:font-black [&_td]:italic [&_td]:text-slate-800 dark:[&_td]:text-white">
                        <CashFlowBreakdownTable
                            title=""
                            items={data?.breakdown.outflows || []}
                            type="OUTFLOW"
                        />
                    </div>
                </Shell>
            </div>

            {/* 4. Deep Drilldown Table */}
            {!isLoading && data?.drilldown && (
                <Shell className="p-10">
                    <div className="flex justify-between items-center mb-10">
                        <div className="space-y-1">
                            <h4 className="text-xl font-black italic text-slate-800 dark:text-white uppercase tracking-tighter">Detalle Transaccional Consolidador</h4>
                            <p className="text-[9px] font-black uppercase tracking-[0.3em] text-[#C448FA]">Auditable Drilldown v5.2</p>
                        </div>
                    </div>
                    <div className="[&_table]:bg-transparent [&_th]:text-slate-600 [&_td]:text-slate-500 dark:[&_td]:text-white/70 [&_tr:hover]:bg-slate-50 dark:[&_tr:hover]:bg-white/[0.02]">
                        <CashFlowDrilldownTable rows={data.drilldown} />
                    </div>
                </Shell>
            )}
        </div>
    );
}
