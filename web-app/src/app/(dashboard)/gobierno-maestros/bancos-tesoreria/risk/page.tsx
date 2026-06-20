"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
    ShieldAlert, AlertTriangle, Info, Zap,
    BarChart, Activity, Save, TrendingDown,
    ShieldCheck, Database, DollarSign, PieChart,
    ChevronRight, ArrowUpRight
} from "lucide-react";
import { cn } from "@/lib/utils";

function RiskSlider({ label, value, min, max, unit, color = "#C448FA", onChange }: any) {
    const percentage = ((value - min) / (max - min)) * 100;

    return (
        <div className="space-y-4 p-8 rounded-[2rem] bg-white/[0.03] border border-slate-300 dark:border-white/10 backdrop-blur-3xl group hover:bg-white/[0.05] transition-all relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-slate-100 dark:bg-white/5 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-[#C448FA]/5 transition-colors" />

            <div className="flex items-center justify-between mb-2">
                <div>
                    <p className="text-xs font-black uppercase tracking-widest text-slate-800 dark:text-white">{label}</p>
                    <p className="text-[9px] font-bold text-slate-500 uppercase tracking-tighter mt-1">Configuración Política Global</p>
                </div>
                <div className="text-right">
                    <span className="text-2xl font-black text-slate-800 dark:text-white tracking-widest leading-none">{value}{unit}</span>
                </div>
            </div>

            <div className="relative h-3 w-full bg-white dark:bg-black rounded-full border border-slate-200 dark:border-white/5 cursor-pointer overflow-hidden group/slider">
                <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    className="absolute top-0 left-0 h-full shadow-sm dark:shadow-[0_0_15px_rgba(196,72,250,0.5)]"
                    style={{ backgroundColor: color }}
                />
                <div className="absolute top-0 right-0 h-full w-0.5 bg-red-600 shadow-sm dark:shadow-[0_0_10px_rgba(239,68,68,1)]" style={{ right: "15%" }} />
            </div>

            <div className="flex items-center justify-between text-[9px] font-black uppercase tracking-[0.2em] text-slate-600">
                <span>Min: {min}{unit}</span>
                <span className="text-red-500/50">Límite Crítico: {max * 0.85}{unit}</span>
                <span>Max: {max}{unit}</span>
            </div>
        </div>
    );
}

export default function RiskThresholds() {
    const [saved, setSaved] = useState(false);

    const handleSave = () => {
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    return (
        <div className="space-y-10 pb-32">

            {/* Page Header */}
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/5 py-4">
                <div className="flex items-start gap-4">
                    <div className="p-3 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 shadow-lg shadow-red-500/10">
                        <ShieldAlert size={28} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-black text-slate-800 dark:text-white uppercase tracking-tighter">Política de Riesgo & Umbrales</h2>
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mt-1">Gobernanza centralizada de liquidez y concentración bancaria</p>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <button onClick={handleSave} className={cn(
                        "flex items-center gap-4 px-10 py-5 rounded-2xl text-[12px] font-black uppercase tracking-[0.2em] transition-all shadow-xl active:scale-95",
                        saved ? "bg-emerald-600 text-white shadow-emerald-500/30" : "bg-[#C448FA] hover:bg-[#b040e0] text-white shadow-sm dark:shadow-[#C448FA]/20"
                    )}>
                        <Save size={18} /> {saved ? "Política Blindada" : "Guardar Configuración Master"}
                    </button>
                </div>
            </div>

            {/* Sliders Grid */}
            <div className="grid grid-cols-2 gap-8">
                <RiskSlider label="Concentración Máxima por Banco" value={35} min={5} max={100} unit="%" color="#C448FA" />
                <RiskSlider label="Liquidez Mínima Global Fallback" value={800} min={100} max={5000} unit="k €" color="#488DFA" />
                <RiskSlider label="Umbral de Alerta Temprana" value={15} min={1} max={30} unit=" Días" color="#FACC48" />
                <RiskSlider label="Margen de Desviación Sincro" value={2} min={0} max={10} unit="%" color="#FA48D4" />
            </div>

            {/* Global Switches */}
            <div className="grid grid-cols-3 gap-8">
                {[
                    { label: "Alertas Preventivas", desc: "Notificar 48h antes de umbral crítico", icon: BellRing, active: true },
                    { label: "Auto-Bloqueo Traspasos", desc: "Bloquear si viola concentración", icon: Lock, active: false },
                    { label: "Modo Auditoría Continua", desc: "Log de alta frecuencia de límites", icon: History, active: true },
                ].map((cfg, i) => (
                    <div key={i} className="p-8 rounded-[2.5rem] bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 hover:border-[#C448FA]/20 transition-all group overflow-hidden relative">
                        <div className="absolute inset-0 bg-gradient-to-br from-[#C448FA]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="flex items-start justify-between mb-6">
                            <div className="p-4 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-[#C448FA]">
                                <cfg.icon size={24} />
                            </div>
                            <button className={cn(
                                "relative w-14 h-7 rounded-full transition-all border border-slate-300 dark:border-white/10 shadow-inner",
                                cfg.active ? "bg-[#C448FA]" : "bg-slate-100 dark:bg-white/5"
                            )}>
                                <div className={cn("absolute top-1 w-4 h-4 rounded-full bg-white transition-all shadow-sm dark:shadow-[0_0_10px_white]", cfg.active ? "right-1" : "left-1")} />
                            </button>
                        </div>
                        <h4 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-widest leading-none mb-2">{cfg.label}</h4>
                        <p className="text-[10px] font-medium text-slate-500 uppercase tracking-widest leading-relaxed">{cfg.desc}</p>
                    </div>
                ))}
            </div>

            {/* Risk Visual Context */}
            <div className="p-10 rounded-[3rem] bg-gradient-to-br from-red-500/10 via-transparent to-transparent border border-red-500/20 backdrop-blur-3xl overflow-hidden relative">
                <div className="absolute top-0 right-0 p-10 flex gap-4 opacity-5 pointer-events-none">
                    <ShieldAlert size={200} />
                </div>
                <div className="flex items-center justify-between gap-12 relative z-10">
                    <div className="flex-1 space-y-6">
                        <h3 className="text-2xl font-black text-slate-800 dark:text-white uppercase tracking-tighter flex items-center gap-4">
                            <Activity size={32} className="text-red-500 animate-pulse" />
                            Simulación de Impacto
                        </h3>
                        <p className="text-xs font-medium text-slate-500 dark:text-white/70 leading-relaxed uppercase tracking-widest max-w-xl">
                            Esta configuración define la "Salud Financiera" de <strong className="text-slate-800 dark:text-white">SANTANDER / NEXUM HOLDING</strong>. Un error en estos umbrales puede disparar alertas falsas o, lo que es peor, silenciar riesgos reales de liquidez.
                        </p>
                        <div className="flex gap-4">
                            <button className="px-8 py-4 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-[10px] font-black uppercase tracking-widest text-[#C448FA] hover:text-white hover:bg-[#C448FA]/20 transition-all">Ejecutar Stress Test v2.1</button>
                        </div>
                    </div>
                    <div className="flex items-center gap-12">
                        <div className="text-right">
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Índice de Exposición</p>
                            <p className="text-5xl font-black text-red-500 animate-pulse tracking-tighter">ALTO</p>
                        </div>
                        <div className="w-24 h-48 bg-white dark:bg-black/40 rounded-full border border-slate-200 dark:border-white/5 p-2 relative overflow-hidden flex flex-col justify-end">
                            <motion.div
                                initial={{ height: 0 }}
                                animate={{ height: "72%" }}
                                className="w-full bg-gradient-to-t from-red-600 to-amber-400 rounded-full shadow-sm dark:shadow-[0_0_20px_rgba(239,68,68,0.5)]"
                            />
                        </div>
                    </div>
                </div>
            </div>

        </div>
    );
}

const BellRing = (props: any) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.268 21a2 2 0 0 0 3.464 0" /><path d="M3.262 15.326A1 1 0 0 0 3 16c0 .552.448 1 1 1h16c.552 0 1-.448 1-1a1 1 0 0 0-.262-.674A11.003 11.003 0 0 1 18 8V7a6 6 0 0 0-12 0v1a11.003 11.003 0 0 1-2.738 7.326z" /></svg>
);
const History = (props: any) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /><path d="M12 7v5l4 2" /></svg>
);
const Lock = (props: any) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
);
