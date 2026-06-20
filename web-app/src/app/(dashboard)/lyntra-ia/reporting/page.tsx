"use client";

import React from "react";
import { useBrainReporting } from "@/hooks/use-brain-reporting";
import { BrainExecutiveKpiHeader } from "@/components/brain/BrainExecutiveKpiHeader";
import { BrainTenantHealthTable } from "@/components/brain/BrainTenantHealthTable";
import { BrainRiskMonitor } from "@/components/brain/BrainRiskMonitor";
import { LayoutDashboard, RefreshCcw, Download, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";

export default function BrainReportingPage() {
    const { summary, healthRanks, riskSignals, loading, refresh } = useBrainReporting();

    return (
        <div className="flex flex-col h-full bg-white dark:bg-slate-950 text-slate-200">
            {/* Header Ejecutivo */}
            <div className="px-8 py-6 border-b border-slate-800/60 bg-white dark:bg-slate-900/20 backdrop-blur-md flex items-center justify-between">
                <div>
                    <h1 className="text-xl font-black text-slate-800 dark:text-white uppercase tracking-tighter flex items-center gap-2">
                        <LayoutDashboard className="h-5 w-5 text-purple-400" />
                        Gobierno Ejecutivo de Brain IA
                    </h1>
                    <p className="text-xs text-slate-500 mt-1 font-medium">
                        Consolidado Multi-tenant · Salud Operativa · Control de IA & Riesgos
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        onClick={refresh}
                        className="p-2 hover:bg-slate-800 rounded-lg text-slate-500 dark:text-white/70 hover:text-slate-800 dark:text-white transition-all border border-slate-800/50"
                        title="Refrescar datos"
                    >
                        <RefreshCcw className={cn("h-4 w-4", loading && "animate-spin")} />
                    </button>
                    <button className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-bold transition-all border border-slate-700/50">
                        <Download className="h-3.5 w-3.5" />
                        Exportar Reporte
                    </button>
                    <div className="h-8 w-[1px] bg-white dark:bg-slate-800 mx-2" />
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded-lg text-[10px] font-black uppercase">
                        <ShieldAlert className="h-3 w-3" />
                        {(((riskSignals as any) || []) as any).filter((s: any) => s.level === 'critical').length} Alertas Críticas
                    </div>
                </div>
            </div>

            {/* Content Body */}
            <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
                <div className="max-w-[1600px] mx-auto space-y-8">

                    {/* KPI Header */}
                    {summary && <BrainExecutiveKpiHeader summary={summary} loading={loading} />}

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Salud por Tenant (Left/Center) */}
                        <div className="lg:col-span-2 space-y-8">
                            <BrainTenantHealthTable tenants={healthRanks} loading={loading} />

                            {/* Otro panel descriptivo opcional aquí */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="bg-white dark:bg-slate-900/40 border border-slate-800/50 rounded-xl p-6">
                                    <div className="h-32 flex items-end justify-between gap-2">
                                        {([40, 70, 45, 90, 65, 80, 55] as any).map((h: any, i: number) => (
                                            <div key={i} className="flex-1 bg-purple-500/20 rounded-t-sm relative group">
                                                <div
                                                    className="w-full bg-purple-500 rounded-t-sm absolute bottom-0 transition-all duration-500"
                                                    style={{ height: `${h}%` }}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                    <div className="flex justify-between mt-3 text-[9px] font-bold text-slate-600 uppercase">
                                        <span>Lun</span><span>Mar</span><span>Mie</span><span>Jue</span><span>Vie</span><span>Sab</span><span>Dom</span>
                                    </div>
                                </div>
                                <div className="bg-white dark:bg-slate-900/40 border border-slate-800/50 rounded-xl p-6">
                                    <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Eficiencia de Recuperación</h4>
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-xs text-slate-500 dark:text-white/70 font-bold">Semántica</span>
                                        <span className="text-xs text-purple-400 font-black">92%</span>
                                    </div>
                                    <div className="w-full h-1.5 bg-white dark:bg-slate-800 rounded-full overflow-hidden mb-4">
                                        <div className="h-full bg-purple-500 w-[92%]" />
                                    </div>
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-xs text-slate-500 dark:text-white/70 font-bold">Keywords</span>
                                        <span className="text-xs text-blue-400 font-black">78%</span>
                                    </div>
                                    <div className="w-full h-1.5 bg-white dark:bg-slate-800 rounded-full overflow-hidden">
                                        <div className="h-full bg-blue-500 w-[78%]" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Monitor de Riesgos (Right) */}
                        <div className="lg:col-span-1">
                            <BrainRiskMonitor signals={riskSignals} loading={loading} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
