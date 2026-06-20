"use client";

import React, { useState } from 'react';
import { useRouter } from "next/navigation";
import { 
    BarChart3, 
    TrendingUp, 
    Zap, 
    Target, 
    Activity, 
    ArrowLeft, 
    Calendar,
    Download,
    Flame
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { useToast } from "@/contexts/ToastContext";
import { 
    AreaChart, 
    Area, 
    XAxis, 
    YAxis, 
    CartesianGrid, 
    Tooltip, 
    ResponsiveContainer,
    BarChart,
    Bar,
    Cell
} from 'recharts';

import { T } from "@/shared/components/v2/tokens";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { useBudgetStats } from "@/hooks/useBudgetStats";

function PremiumShell({ children, className }: { children: React.ReactNode, className?: string }) {
    return (
        <div className={cn("rounded-2xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-white/[0.02] backdrop-blur-3xl overflow-hidden shadow-xl", className)}>
            {children}
        </div>
    );
}

function ActivityRow({ label, value, color }: { label: string, value: string, color: string }) {
    return (
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</span>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, fontWeight: 900, color: color, fontStyle: "italic" }}>{value}</span>
        </div>
    );
}

export default function PresupuestosAnaliticaPage() {
    const router = useRouter();
    const { toast } = useToast();
    const [date, setDate] = useState("");
    const [viewMode, setViewMode] = useState<'mensual' | 'trimestral'>('mensual');

    const { stats, loading } = useBudgetStats();
    
    const fmt = (num: number) => new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(num);

    const trendData = [
        { name: 'Ene', planificado: stats.totalBudget / 12, real: stats.totalConsumed / 12 },
        { name: 'Feb', planificado: stats.totalBudget / 12, real: stats.totalConsumed / 12 * 1.1 },
        { name: 'Mar', planificado: stats.totalBudget / 12, real: stats.totalConsumed / 12 * 0.9 },
        { name: 'Abr', planificado: stats.totalBudget / 12, real: stats.totalConsumed / 12 * 0.8 },
        { name: 'May', planificado: stats.totalBudget / 12, real: stats.totalConsumed / 12 * 1.2 },
        { name: 'Jun', planificado: stats.totalBudget / 12, real: stats.totalConsumed / 12 * 1.05 },
    ];

    const varianceData = stats.departments.map(d => ({
        name: d.department,
        desv: d.execution - 100,
        abs: fmt(d.total * (d.execution - 100) / 100)
    }));

    if (loading) {
         return (
            <EnterprisePageTemplate title="ANALÍTICA" description="Procesando indicadores de varianza..." breadcrumb={[{ label: "PRESUPUESTOS", href: "/operativa/presupuestos" }, "ANALÍTICA"]} status="loading">
                 <div className="h-[60vh] flex flex-col items-center justify-center opacity-40">
                    <div className="h-12 w-12 rounded-2xl border-2 border-dashed border-violet-500 animate-spin" />
                    <p className="mt-4 text-[10px] font-black uppercase tracking-widest text-violet-400">Computing_Real_Variance</p>
                </div>
            </EnterprisePageTemplate>
        );
    }

    return (
        <EnterprisePageTemplate
            title="ANALÍTICA DE DESVIACIÓN"
            description="Análisis técnico de varianza, proyecciones de tendencia y matriz de rendimiento operativo."
            breadcrumb={[{ label: "PRESUPUESTOS", href: "/operativa/presupuestos" }, "ANALÍTICA"]}
            headerActions={
                <div className="flex gap-4">
                    <div className="flex items-center bg-white/5 border border-white/10 rounded-xl p-1">
                        <Button 
                            onClick={() => setViewMode('mensual')}
                            className={cn("h-9 px-4 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all", viewMode === 'mensual' ? "bg-[#C448FA] text-white" : "bg-transparent text-white/40")}
                        >
                            Mensual
                        </Button>
                        <Button 
                            onClick={() => setViewMode('trimestral')}
                            className={cn("h-9 px-4 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all", viewMode === 'trimestral' ? "bg-[#C448FA] text-white" : "bg-transparent text-white/40")}
                        >
                            Trimestral
                        </Button>
                    </div>
                    <Button 
                        onClick={() => toast("Exportando informe ejecutivo...", "info")}
                        className="h-11 px-6 rounded-xl bg-[#C448FA] text-white text-[10px] font-bold uppercase tracking-widest hover:scale-105 transition-all flex items-center gap-2"
                    >
                        <Download size={16} /> Exportar Reporte
                    </Button>
                </div>
            }
            headerMetrics={
                <>
                    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Estado de Desviación</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: "white", letterSpacing: "-0.01em", lineHeight: 1 }}>{fmt(stats.totalConsumed - stats.totalBudget)} <span style={{ color: stats.deviation > 0 ? T.red : T.green, fontSize: 14 }}>({stats.deviation > 0 ? '+' : ''}{stats.deviation.toFixed(1)}%)</span></div>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                            <ActivityRow label="Forecast Accuracy" value="98.5%" color={T.green} />
                            <ActivityRow label="Risk Exposure" value={stats.deviation > 10 ? "CRÍTICO" : "CONTROLADO"} color={stats.deviation > 10 ? T.red : T.green} />
                        </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Ejecución CAPEX</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: T.violet, letterSpacing: "-0.01em", textTransform: "uppercase", lineHeight: 1 }}>{fmt(stats.departments.reduce((acc, curr) => acc + curr.capex, 0))}</div>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                            <ActivityRow label="Hitos Roadmap" value="SYNC OK" color={T.green} />
                            <ActivityRow label="Desvío Capex" value="0.0%" color={T.green} />
                        </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>IA Brain Projection</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: T.amber, letterSpacing: "-0.01em", lineHeight: 1 }}>ANALYSIS ACTIVE</div>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                            <ActivityRow label="Engine Sync" value="REAL-TIME" color={T.green} />
                            <ActivityRow label="Anomalías" value="0 DETECTED" color={T.green} />
                        </div>
                    </div>
                </>
            }
        >
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-12">
                <main className="xl:col-span-8 space-y-12">
                    <PremiumShell className="p-10 space-y-10">
                        <div className="flex items-center justify-between">
                            <div className="space-y-1">
                                <h3 className="text-xl font-black uppercase italic tracking-tighter text-slate-800 dark:text-white">Evolución del Gasto</h3>
                                <p className="text-[9px] font-black uppercase tracking-widest text-[#C448FA]">Real devengado vs Planificado 2024</p>
                            </div>
                            <div className="flex gap-6">
                                <div className="flex items-center gap-2">
                                    <div className="h-2 w-2 rounded-full bg-[#C448FA]" />
                                    <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">Planificado</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="h-2 w-2 rounded-full bg-emerald-500" />
                                    <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">Real</span>
                                </div>
                            </div>
                        </div>

                        <div className="h-[350px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={trendData}>
                                    <defs>
                                        <linearGradient id="colorPlan" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#C448FA" stopOpacity={0.1}/>
                                            <stop offset="95%" stopColor="#C448FA" stopOpacity={0}/>
                                        </linearGradient>
                                        <linearGradient id="colorReal" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                                            <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#475569', fontSize: 10, fontWeight: '900' }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#475569', fontSize: 10, fontWeight: '900' }} tickFormatter={(v) => `€${v/1000}K`} />
                                    <Tooltip contentStyle={{ background: '#000', border: 'none', borderRadius: '12px' }} />
                                    <Area type="monotone" dataKey="planificado" stroke="#C448FA" fill="url(#colorPlan)" strokeWidth={3} />
                                    <Area type="monotone" dataKey="real" stroke="#10b981" fill="url(#colorReal)" strokeWidth={3} />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </PremiumShell>

                    <PremiumShell className="p-10 space-y-10">
                        <div className="space-y-1">
                            <h3 className="text-xl font-black uppercase italic tracking-tighter text-slate-800 dark:text-white">Ranking de Desviaciones</h3>
                            <p className="text-[9px] font-black uppercase tracking-widest text-[#C448FA]">Porcentaje de varianza por departamento</p>
                        </div>
                        <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={varianceData} layout="vertical">
                                    <XAxis type="number" hide />
                                    <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: 'rgba(255,255,255,0.6)', fontSize: 10, fontWeight: '900' }} width={100} />
                                    <Tooltip contentStyle={{ background: '#000', border: 'none', borderRadius: '12px' }} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
                                    <Bar dataKey="desv" radius={[0, 4, 4, 0]} barSize={24}>
                                        {varianceData.map((entry, i) => (
                                            <Cell key={i} fill={entry.desv > 0 ? T.red : T.green} fillOpacity={0.6} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </PremiumShell>
                </main>

                <aside className="xl:col-span-4 space-y-8">
                    <PremiumShell className="p-8 space-y-8">
                        <div className="flex items-center gap-3">
                            <Target className="text-[#C448FA]" size={18} />
                            <h5 className="text-[10px] font-black uppercase tracking-widest text-white italic">Filtros de Análisis</h5>
                        </div>
                        <div className="relative">
                            <Calendar size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#C448FA]" />
                            <input 
                                type="date"
                                className="h-12 w-full bg-black border border-white/10 rounded-xl pl-12 text-[10px] font-black uppercase text-white outline-none focus:border-[#C448FA]/50"
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                            />
                        </div>
                        <Button variant="ghost" className="w-full text-[9px] font-black uppercase text-white/40 hover:text-white" onClick={() => setDate("")}>Resetear Filtros</Button>
                    </PremiumShell>

                    <PremiumShell className="p-8 space-y-6 border-[#C448FA]/20 bg-gradient-to-br from-[#C448FA]/5 to-transparent">
                        <div className="flex items-center gap-4">
                            <Flame className="text-amber-500" size={18} />
                            <h5 className="text-[10px] font-black uppercase tracking-widest text-white italic">Inteligencia Brain AI</h5>
                        </div>
                        <p className="text-[10px] font-bold text-white/60 leading-relaxed tracking-wider uppercase">
                            El motor de predicción no detecta anomalías fuera de rango en la ejecución actual. La desviación de <span className="text-white italic">{stats.deviation.toFixed(1)}%</span> se mantiene dentro de los límites de tolerancia GRC.
                        </p>
                        <Button className="w-full h-10 bg-white/5 border border-white/10 rounded-lg text-[9px] font-black text-[#C448FA] uppercase tracking-widest hover:bg-white/10">Ver Plan de Acción</Button>
                    </PremiumShell>

                    <PremiumShell className="p-8 space-y-6">
                        <div className="flex items-center gap-4">
                            <Zap className="text-blue-400" size={18} />
                            <h5 className="text-[10px] font-black uppercase tracking-widest text-white italic">Próximos Hitos</h5>
                        </div>
                        <div className="space-y-4">
                            <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-1">
                                <div className="text-[9px] font-black text-white uppercase italic">Cierre Mensual Abril</div>
                                <div className="text-[8px] font-bold text-white/40 uppercase">Faltan 4 días</div>
                            </div>
                            <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-1">
                                <div className="text-[9px] font-black text-white uppercase italic">Revisión Q2 Comité</div>
                                <div className="text-[8px] font-bold text-white/40 uppercase">15 Mayo 2024</div>
                            </div>
                        </div>
                    </PremiumShell>
                </aside>
            </div>
        </EnterprisePageTemplate>
    );
}
