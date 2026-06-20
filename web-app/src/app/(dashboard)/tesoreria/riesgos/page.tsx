"use client";

import React from "react";
import { 
    ShieldAlert, 
    AlertTriangle, 
    TrendingUp, 
    Activity, 
    ArrowUpRight,
    Search,
    Filter,
    Download,
    Lock
} from "lucide-react";
import { motion } from "framer-motion";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { Shell } from "@/shared/components/v2/Shell";
import { T } from "@/shared/components/v2/tokens";
import { KpiCard } from "@/shared/components/v2/KpiCard";

export default function TreasuryRisksPage() {
    return (
        <EnterprisePageTemplate
            title="Gestión de Riesgos"
            description="Control de exposición de contrapartida, límites de crédito y cumplimiento de covenants."
            breadcrumb={["Tesorería", "Riesgos"]}
            headerMetrics={
                <div className="flex gap-12">
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-rose-500">Alertas Críticas</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase text-rose-500">2 Activas</div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-[#BC13FE]">Score de Riesgo</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">Bajo / 8.4</div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-emerald-500">Cumplimiento</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase text-emerald-500">98.2%</div>
                    </div>
                </div>
            }
        >
            <div className="space-y-12 pb-24">
                {/* ── KPI SECTION ── */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <KpiCard label="Exposición Santander" value="€4.20M" sub="32% del Portfolio" accent={T.red} />
                    <KpiCard label="Límite de Crédito" value="€15.0M" sub="Utilizado: 54%" accent={T.violet} />
                    <KpiCard label="Covenants Activos" value="6" sub="Todos validados" accent={T.green} />
                    <KpiCard label="Trapped Cash" value="€1.49M" sub="China / Brasil" accent={T.amber} />
                </div>

                {/* ── RISK DASHBOARD ── */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
                    <div className="xl:col-span-8 flex flex-col gap-8">
                        <Shell className="p-10 border-rose-500/10">
                            <div className="flex justify-between items-center mb-10">
                                <div className="space-y-1">
                                    <h4 className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">Alertas de Concentración</h4>
                                    <p className="text-[9px] font-black uppercase tracking-[0.3em] text-rose-500 opacity-60">High Exposure Detection v4.2</p>
                                </div>
                                <button className="flex items-center gap-2 px-6 py-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 text-[9px] font-black uppercase tracking-widest">
                                    Ver todas <ArrowUpRight size={12} />
                                </button>
                            </div>

                            <div className="space-y-4">
                                {[
                                    { bank: "Santander España", status: "Critical", reason: "Supera límite de exposición (32%)", color: T.red },
                                    { bank: "BBVA Global", status: "Warning", reason: "Concentración en depósitos a corto plazo", color: T.amber },
                                ].map((alert, i) => (
                                    <div key={i} className="flex items-center justify-between p-6 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition-all">
                                        <div className="flex items-center gap-6">
                                            <div className="h-10 w-10 rounded-xl flex items-center justify-center bg-rose-500/10 text-rose-500">
                                                <AlertTriangle size={20} />
                                            </div>
                                            <div>
                                                <div className="text-[12px] font-black uppercase text-white tracking-widest">{alert.bank}</div>
                                                <div className="text-[10px] text-white/40 uppercase tracking-wide mt-1">{alert.reason}</div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="text-[8px] font-black uppercase px-3 py-1 rounded-full border border-rose-500/20 text-rose-500 bg-rose-500/5 italic tracking-tighter">
                                                {alert.status}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </Shell>

                        <Shell className="p-10">
                            <div className="flex justify-between items-center mb-10">
                                <div className="space-y-1">
                                    <h4 className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">Cumplimiento de Covenants</h4>
                                    <p className="text-[9px] font-black uppercase tracking-[0.3em] text-[#BC13FE] opacity-60">Audit Intelligence Engine</p>
                                </div>
                            </div>
                            <div className="h-64 rounded-[2rem] bg-slate-50 dark:bg-black/20 border border-slate-200 dark:border-white/5 flex flex-col items-center justify-center opacity-30 gap-4">
                                <ShieldAlert size={40} className="text-slate-400" strokeWidth={1} />
                                <p className="text-[10px] font-black uppercase text-slate-500 tracking-[0.4em] italic text-center px-20">
                                    Motor de cumplimiento procesando datos históricos...
                                </p>
                            </div>
                        </Shell>
                    </div>

                    <div className="xl:col-span-4 flex flex-col gap-8">
                        <Shell className="p-8 space-y-8 bg-gradient-to-br from-white/[0.02] to-transparent">
                            <div className="flex items-center gap-3 mb-4">
                                <Activity size={18} className="text-[#BC13FE]" />
                                <h5 className="text-[10px] font-black uppercase tracking-widest text-slate-500 italic">Score de Riesgo IA</h5>
                            </div>
                            <div className="flex flex-col items-center justify-center gap-6 py-4">
                                <div className="relative h-40 w-40 flex items-center justify-center">
                                    <svg className="h-full w-full rotate-[-90deg]">
                                        <circle cx="80" cy="80" r="70" fill="transparent" stroke="currentColor" strokeWidth="8" className="text-white/5" />
                                        <circle cx="80" cy="80" r="70" fill="transparent" stroke="currentColor" strokeWidth="8" strokeDasharray={440} strokeDashoffset={440 - (440 * 84) / 100} className="text-[#BC13FE]" />
                                    </svg>
                                    <div className="absolute flex flex-col items-center justify-center">
                                        <span className="text-4xl font-black italic tracking-tighter text-white">8.4</span>
                                        <span className="text-[8px] font-black uppercase text-[#BC13FE] tracking-widest">Saludable</span>
                                    </div>
                                </div>
                            </div>
                        </Shell>

                        <Shell className="p-8 space-y-6">
                            <div className="flex items-center gap-3">
                                <Lock size={18} className="text-emerald-500" />
                                <h5 className="text-[10px] font-black uppercase tracking-widest text-slate-500 italic">Límites Disponibles</h5>
                            </div>
                            <div className="space-y-6">
                                {[
                                    { label: "Garantías", val: "92%", color: T.green },
                                    { label: "Pignoración", val: "14%", color: T.violet },
                                    { label: "Líneas Circulante", val: "45%", color: T.amber },
                                ].map((lim, i) => (
                                    <div key={i} className="space-y-2">
                                        <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest text-white/40">
                                            <span>{lim.label}</span>
                                            <span style={{ color: lim.color }}>{lim.val}</span>
                                        </div>
                                        <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                                            <div className="h-full rounded-full" style={{ width: lim.val, backgroundColor: lim.color }} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </Shell>
                    </div>
                </div>
            </div>
        </EnterprisePageTemplate>
    );
}
