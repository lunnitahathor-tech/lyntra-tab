"use client";

import React, { useState, useMemo } from 'react';
import { useRouter } from "next/navigation";
import { 
    BarChart3, 
    ArrowLeft, 
    Activity, 
    Calendar,
    Download,
    RefreshCcw,
    TrendingUp,
    Zap,
    ShieldCheck,
    Filter,
    ChevronRight,
    Search,
    Clock,
    Layers,
    PieChart
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { motion, AnimatePresence } from 'framer-motion';
import { useToast } from "@/contexts/ToastContext";
import { useCashFlowAnalysis } from "@/hooks/useCashFlowAnalysis";
import { useCompany } from "@/contexts/CompanyContext";
import { CashFlowKpiStrip } from "@/components/analysis/CashFlowKpiStrip";
import { CashFlowChartCard } from "@/components/analysis/CashFlowChartCard";
import { CashFlowBreakdownTable } from "@/components/analysis/CashFlowBreakdownTable";
import { CashFlowDrilldownTable } from "@/components/analysis/CashFlowDrilldownTable";

import { Shell } from "@/shared/components/v2/Shell";

// Removed local PremiumShell

export default function AnalysisCashFlowPage() {
    const router = useRouter();
    const { toast } = useToast();
    const { activeCompanyId: selectedCompanyId } = useCompany();
    const [rangeType, setRangeType] = useState<'30D' | '90D' | '6M' | '12M' | 'ALL'>('30D');

    const dateRange = useMemo(() => {
        const end = new Date();
        const start = new Date();
        switch (rangeType) {
            case '30D': start.setDate(end.getDate() - 30); break;
            case '90D': start.setDate(end.getDate() - 90); break;
            case '6M': start.setMonth(end.getMonth() - 6); break;
            case '12M': start.setMonth(end.getMonth() - 12); break;
            case 'ALL': return { start: '1970-01-01', end: end.toISOString().split('T')[0] };
        }
        return {
            start: start.toISOString().split('T')[0],
            end: end.toISOString().split('T')[0]
        };
    }, [rangeType]);

    const filters = useMemo(() => ({
        company_id: selectedCompanyId || '',
        start_date: dateRange.start,
        end_date: dateRange.end,
        granularity: (rangeType === '12M' || rangeType === 'ALL') ? 'MONTHLY' as const : 'DAILY' as const
    }), [selectedCompanyId, dateRange, rangeType]);

    const { data, isLoading, error, refetch } = useCashFlowAnalysis(filters);

    const handleBack = () => router.push('/principal/analisis');

    // Error State
    if (error) {
        return (
            <div className="min-h-[calc(100vh-46px)] bg-transparent p-8 md:p-12 flex flex-col items-center justify-center text-center space-y-8 animate-in fade-in duration-700">
                <div className="h-24 w-24 rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center justify-center">
                    <AlertTriangle className="text-rose-500" size={40} />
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
        <div style={{ minHeight: "100vh", padding: "24px 28px", display: "flex", flexDirection: "column", gap: 20 }}
             className="animate-in fade-in duration-500">

            {/* ── HERO ── */}
            <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                style={{
                    position: "relative", overflow: "hidden", borderRadius: 18,
                    background: "var(--bg-surface)", border: "0.5px solid var(--color-card-border)",
                    padding: "28px 36px", display: "flex", flexDirection: "column", gap: 16, boxShadow: "var(--card-shadow)",
                }}
            >
                <div style={{ position: "absolute", top: -60, right: "10%", width: 250, height: 250, borderRadius: "50%", background: "var(--violet-glow)", filter: "blur(80px)", pointerEvents: "none" }} />
                <div style={{ display: "flex", flexDirection: "column", gap: 8, position: "relative", zIndex: 1 }}>
                    <button onClick={handleBack} style={{ display: "flex", alignItems: "center", gap: 6, padding: "0", background: "none", border: "none", fontFamily: "var(--font-mono)", fontSize: 9, color: "#7c5cfc", textTransform: "uppercase", letterSpacing: "0.1em", cursor: "pointer", marginBottom: 4 }}>
                        <ArrowLeft size={11} /> Volver a Analítica
                    </button>
                    <h1 style={{ fontFamily: "var(--font-sans)", fontWeight: 700, fontSize: 28, color: "var(--foreground)", textTransform: "uppercase", letterSpacing: "0.04em", lineHeight: 1, margin: 0 }}>
                        ANÁLISIS DE <span style={{ color: "#C448FA" }}>CASH FLOW</span>
                    </h1>
                    <p style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-secondary)", letterSpacing: "0.04em", lineHeight: 1.7, textTransform: "uppercase", margin: 0 }}>
                        Modelización predictiva de flujos de caja · Análisis de liquidez operativa. <span style={{ color: "var(--foreground)" }}>Motor Cash Flow V5 activo.</span>
                    </p>
                </div>
                {/* Range selector */}
                <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative", zIndex: 1, borderTop: "0.5px solid var(--border-subtle)", paddingTop: 16 }}>
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginRight: 4 }}>Período:</span>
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
                    <button onClick={() => toast("Exportando analítica de cashflow a Excel", "success")} style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 14px", borderRadius: 8, fontFamily: "var(--font-mono)", fontSize: 9, cursor: "pointer", border: "0.5px solid rgba(196,72,250,0.25)", background: "rgba(196,72,250,0.08)", color: "#C448FA", textTransform: "uppercase", letterSpacing: "0.08em", transition: "all 150ms" }}>
                        <Download size={11} /> Exportar
                    </button>
                </div>
            </motion.div>

            <div className="space-y-12 pb-24">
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
        </div>
    );
}

function AlertTriangle(props: any) {
    return <Zap {...props} />;
}
