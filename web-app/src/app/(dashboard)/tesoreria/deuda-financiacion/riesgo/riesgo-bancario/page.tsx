"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
    PieChart,
    ArrowLeft,
    RefreshCw,
    Search,
    Filter,
    ArrowRight,
    Landmark,
    ShieldCheck,
    AlertTriangle,
    CheckCircle2,
    Clock,
    Download,
    Percent,
    ArrowUpRight,
    Zap,
    TrendingUp,
    BarChart3,
    Layers,
    Activity,
    Globe
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/contexts/ToastContext";
import {
    PieChart as RePieChart,
    Pie as RePie,
    Cell,
    ResponsiveContainer,
    Tooltip,
    Legend
} from "recharts";

const poolData = [
    { name: 'Santander', value: 3.2, color: '#C448FA' },
    { name: 'BBVA', value: 4.5, color: '#A855F7' },
    { name: 'CaixaBank', value: 2.1, color: '#8B5CF6' },
    { name: 'Sabadell', value: 1.8, color: '#7C3AED' },
    { name: 'Otros', value: 0.8, color: '#475569' },
];

function PremiumShell({ children, className }: { children: React.ReactNode, className?: string }) {
    return (
        <div className={cn("rounded-[2.5rem] border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-white/[0.02] backdrop-blur-3xl overflow-hidden shadow-2xl", className)}>
            {children}
        </div>
    );
}

export default function RiesgoBancarioPage() {
    const router = useRouter();
    const { toast } = useToast();
    const handleBack = () => router.push('/deuda-financiacion');

    return (
        <div className="min-h-screen bg-white dark:bg-black p-12 custom-scrollbar animate-in fade-in duration-1000">
            {/* Header */}
            <div className="mb-16 flex flex-col md:flex-row items-end justify-between gap-10">
                <div className="space-y-4">
                    <Button
                        variant="ghost"
                        onClick={handleBack}
                        className="h-10 px-4 -ml-2 text-slate-500 hover:text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 rounded-xl flex items-center gap-2 group transition-all"
                    >
                        <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-[#C448FA]">Financiación Estructural</span>
                    </Button>

                    <div className="space-y-2">
                        <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.4em] text-[#C448FA]">
                            <PieChart size={14} /> Structural Banking Exposure Matrix
                        </div>
                        <h1 className="text-6xl font-black uppercase italic leading-none tracking-tighter text-slate-800 dark:text-white">
                            Riesgo <span className="text-[#C448FA]">Bancario</span>
                        </h1>
                        <p className="px-1 text-[11px] font-black uppercase italic tracking-[0.4em] text-slate-500">
                            Pool Concentration, Guarantee Analysis & Financial Dependency desk
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap gap-4">
                    <Button 
                        onClick={() => toast("Cargando matriz de garantías...", "success")}
                        className="h-14 px-10 rounded-[1.5rem] bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-white/70 text-[11px] font-black uppercase italic tracking-[0.2em] hover:bg-slate-200 dark:bg-white/10 transition-all flex items-center gap-3"
                    >
                        <ShieldCheck size={18} /> Ver Garantías
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-12">
                {/* Concentration Chart */}
                <main className="xl:col-span-7 space-y-12">
                     <PremiumShell className="p-10 space-y-8">
                         <div className="flex justify-between items-center">
                            <h4 className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">Pool Bancario (Exposición Bruta €M)</h4>
                            <Layers className="text-[#C448FA]/40" size={20} />
                         </div>
                         <div className="h-[400px] w-full mt-4">
                             <ResponsiveContainer width="100%" height="100%">
                                 <RePieChart>
                                     <RePie
                                        data={poolData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={80}
                                        outerRadius={140}
                                        paddingAngle={5}
                                        dataKey="value"
                                        stroke="none"
                                     >
                                         {poolData.map((entry, index) => (
                                             <Cell key={`cell-${index}`} fill={entry.color} />
                                         ))}
                                     </RePie>
                                     <Tooltip 
                                        contentStyle={{ backgroundColor: '#050505', border: 'none', borderRadius: '1rem' }}
                                        itemStyle={{ fontSize: '10px', fontWeight: '900', textTransform: 'uppercase', color: '#fff' }}
                                     />
                                     <Legend 
                                        verticalAlign="bottom" 
                                        height={36} 
                                        formatter={(v) => <span className="text-[9px] font-black uppercase italic text-slate-500 mx-2">{v}</span>}
                                     />
                                 </RePieChart>
                             </ResponsiveContainer>
                         </div>
                     </PremiumShell>

                     <PremiumShell className="p-10 space-y-10">
                        <div className="flex justify-between items-center">
                            <h4 className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">Desglose por Entidad</h4>
                            <Button variant="ghost" className="text-[9px] font-black uppercase text-slate-500 hover:text-[#C448FA]">Ver Detalle CIRBE</Button>
                        </div>
                        <div className="space-y-4">
                            {poolData.map((b, i) => (
                                <div key={i} className="flex justify-between items-center p-6 bg-white/[0.01] border border-slate-200 dark:border-white/5 rounded-2xl group hover:border-[#C448FA]/20 transition-all">
                                    <div className="flex items-center gap-6">
                                        <div className="h-12 w-12 rounded-xl bg-slate-100 dark:bg-white/5 flex items-center justify-center text-slate-700 font-extrabold text-[10px]">
                                            {b.name.substring(0, 2).toUpperCase()}
                                        </div>
                                        <div>
                                            <div className="text-[10px] font-black italic text-slate-800 dark:text-white uppercase tracking-widest">{b.name}</div>
                                            <div className="text-[8px] font-bold text-slate-700 uppercase">Dependencia: {Math.round((b.value/12.4)*100)}%</div>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-[14px] font-black italic text-slate-800 dark:text-white tracking-widest">€{b.value}M</div>
                                        <div className="h-1 w-32 bg-slate-100 dark:bg-white/5 rounded-full mt-2 overflow-hidden">
                                            <div className="h-full bg-[#C448FA]" style={{ width: `${(b.value/12.4)*100}%` }} />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                     </PremiumShell>
                </main>

                {/* Right Column: KPIs & Guarantees */}
                <aside className="xl:col-span-5 space-y-12">
                     <PremiumShell className="p-10 space-y-8">
                         <div className="flex items-center gap-4">
                             <Globe className="text-[#C448FA]" size={24} />
                             <h4 className="text-[11px] font-black uppercase tracking-widest text-slate-800 dark:text-white italic">Métricas de Diversificación</h4>
                         </div>
                         <div className="grid grid-cols-1 gap-6">
                             {[
                                { label: 'HHI Concentration Index', value: '0.24', sub: 'Balanced Pool', accent: 'emerald' },
                                { label: 'Entidad con Mayor Riesgo', value: 'BBVA (36%)', sub: 'Concentración a Vigilar', accent: 'amber' },
                                { label: 'Garantías Pignoradas', value: '€2.1M', sub: 'Saldos Retenidos', accent: 'rose' },
                             ].map((k, i) => (
                                 <div key={i} className="space-y-1">
                                     <div className="text-[8px] font-black text-slate-600 uppercase italic">{k.label}</div>
                                     <div className={cn("text-xl font-black italic tracking-tighter uppercase", k.accent === 'rose' ? 'text-rose-500' : 'text-slate-800 dark:text-white')}>{k.value}</div>
                                     <div className="text-[7px] font-bold text-slate-800 uppercase tracking-widest">{k.sub}</div>
                                 </div>
                             ))}
                         </div>
                     </PremiumShell>

                     <PremiumShell className="p-10 space-y-8 bg-gradient-to-br from-indigo-500/5 to-transparent border-indigo-500/10">
                         <div className="flex items-center gap-4">
                             <ShieldCheck className="text-indigo-500" size={24} />
                             <h4 className="text-[11px] font-black uppercase tracking-widest text-slate-800 dark:text-white italic">Resumen de Avales</h4>
                         </div>
                         <div className="space-y-4">
                              <div className="flex justify-between items-center p-4 bg-white dark:bg-black rounded-xl border border-slate-200 dark:border-white/5">
                                  <span className="text-[9px] font-black text-slate-500 dark:text-white/70 uppercase italic">Avales Técnicos</span>
                                  <span className="text-[11px] font-black text-slate-800 dark:text-white italic">€420K</span>
                              </div>
                              <div className="flex justify-between items-center p-4 bg-white dark:bg-black rounded-xl border border-slate-200 dark:border-white/5">
                                  <span className="text-[9px] font-black text-slate-500 dark:text-white/70 uppercase italic">Avales Financieros</span>
                                  <span className="text-[11px] font-black text-slate-800 dark:text-white italic">€1.2M</span>
                              </div>
                              <Button className="w-full h-10 bg-indigo-500/10 text-indigo-500 border border-indigo-500/20 text-[9px] font-black uppercase italic rounded-xl hover:bg-indigo-500 hover:text-white transition-all">Ver Libro de Avales</Button>
                         </div>
                     </PremiumShell>
                </aside>
            </div>
        </div>
    );
}
