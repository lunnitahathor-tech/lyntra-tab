"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
    CreditCard,
    ArrowLeft,
    Plus,
    Search,
    Filter,
    ArrowRight,
    TrendingUp,
    ShieldCheck,
    AlertTriangle,
    CheckCircle2,
    Clock,
    Download,
    Percent,
    ArrowUpRight,
    Zap,
    Briefcase
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/contexts/ToastContext";

const policies = [
    { id: 'PL-001', bank: 'Santander', type: 'Póliza de Crédito', limit: '€2.5M', drawn: '€1.2M', available: '€1.3M', rate: '2.50%', maturity: '2025-06', usage: 48 },
    { id: 'PL-002', bank: 'CaixaBank', type: 'Línea confirming', limit: '€1.0M', drawn: '€820K', available: '€180K', rate: '1.75%', maturity: '2024-12', usage: 82 },
    { id: 'PL-003', bank: 'BBVA', type: 'Póliza Multidivisa', limit: '€500K', drawn: '€0', available: '€500K', rate: '3.10%', maturity: '2025-03', usage: 0 },
    { id: 'PL-004', bank: 'Sabadell', type: 'Línea Descuento', limit: '€1.5M', drawn: '€1.42M', available: '€80K', rate: '4.25%', maturity: '2024-11', usage: 95 },
];

function PremiumShell({ children, className }: { children: React.ReactNode, className?: string }) {
    return (
        <div className={cn("rounded-[2.5rem] border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-white/[0.02] backdrop-blur-3xl overflow-hidden shadow-2xl", className)}>
            {children}
        </div>
    );
}

export default function PolizasPage() {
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
                            <Briefcase size={14} /> Circulante & Credit Lines desk
                        </div>
                        <h1 className="text-6xl font-black uppercase italic leading-none tracking-tighter text-slate-800 dark:text-white">
                            Pólizas & <span className="text-[#C448FA]">Líneas</span>
                        </h1>
                        <p className="px-1 text-[11px] font-black uppercase italic tracking-[0.4em] text-slate-500">
                            Working Capital Facilities, Limit Optimization & Usage Monitoring
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap gap-4">
                    <Button 
                        onClick={() => toast("Exportando informe de disposición...", "success")}
                        className="h-14 px-10 rounded-[1.5rem] bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-white/70 text-[11px] font-black uppercase italic tracking-[0.2em] hover:bg-slate-200 dark:bg-white/10 transition-all flex items-center gap-3"
                    >
                        <Download size={18} /> Exportar Disposición
                    </Button>
                    <Button 
                        onClick={() => toast("Solicitud de ampliación de límite...", "success")}
                        className="h-14 px-10 rounded-[1.5rem] bg-[#C448FA] text-white text-[11px] font-black uppercase italic tracking-[0.2em] shadow-sm dark:shadow-[0_10px_30px_rgba(196,72,250,0.3)] hover:scale-105 active:scale-95 transition-all flex items-center gap-3"
                    >
                        <Plus size={18} /> Nueva Línea
                    </Button>
                </div>
            </div>

            {/* Policy Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                {[
                    { label: 'Línea Total Concedida', value: '€5.5M', trend: 'Optimal', sub: 'Pool Circulante', accent: 'violet' },
                    { label: 'Ratio de Disposición', value: '62%', trend: '+4%', sub: 'Nivel de Uso', accent: 'amber' },
                    { label: 'Disponible Inmediato', value: '€2.1M', trend: 'Safe', sub: 'Liquidez No Dispuesta', accent: 'emerald' },
                    { label: 'Coste Medio Líneas', value: '2.84%', trend: 'Stable', sub: 'WACD Circulante', accent: 'indigo' },
                ].map((kpi, i) => (
                    <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                        <PremiumShell className="p-8 space-y-4 group hover:border-[#C448FA]/20 transition-all">
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{kpi.label}</p>
                            <div className="space-y-1">
                                <h3 className="text-3xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">{kpi.value}</h3>
                                <div className="flex items-center gap-2">
                                    <span className={cn(
                                        "text-[9px] font-black uppercase tracking-widest italic",
                                        kpi.accent === 'rose' ? "text-rose-500" : kpi.accent === 'emerald' ? "text-emerald-500" : "text-[#C448FA]"
                                    )}>
                                        {kpi.trend}
                                    </span>
                                    <span className="text-[8px] font-bold text-slate-700 uppercase tracking-widest">{kpi.sub}</span>
                                </div>
                            </div>
                        </PremiumShell>
                    </motion.div>
                ))}
            </div>

            {/* Policies Table Area */}
            <PremiumShell className="p-10 space-y-10">
                <div className="flex flex-col xl:flex-row justify-between items-center gap-8">
                    <div className="flex items-center gap-8 w-full xl:w-auto">
                        <div className="relative w-full xl:w-96">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-700" />
                            <Input placeholder="BUSCAR LÍNEA O BANCO..." className="h-12 pl-12 bg-white dark:bg-black border border-slate-200 dark:border-white/5 rounded-2xl text-[9px] font-black uppercase tracking-widest text-[#C448FA]" />
                        </div>
                    </div>
                </div>

                <div className="overflow-x-auto rounded-[2.5rem] border border-slate-200 dark:border-white/5">
                    <table className="w-full text-left">
                        <thead className="bg-slate-100 dark:bg-white/5 text-[9px] font-black uppercase tracking-widest text-slate-500 italic">
                            <tr>
                                <th className="px-8 py-7">Entidad / Tipo</th>
                                <th className="px-8 py-7">Límite</th>
                                <th className="px-8 py-7">Dispuesto / Disponible</th>
                                <th className="px-8 py-7">Uso %</th>
                                <th className="px-8 py-7">Cierre</th>
                                <th className="px-8 py-7 pr-12 text-right">Acción</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {policies.map((p, i) => (
                                <tr key={p.id} className="group hover:bg-slate-50 dark:bg-white/[0.02] transition-colors">
                                    <td className="px-8 py-7">
                                        <div className="flex items-center gap-4">
                                            <div className="h-10 w-10 rounded-xl bg-slate-100 dark:bg-white/5 flex items-center justify-center text-slate-500 group-hover:text-[#C448FA] transition-colors font-black text-[10px]">
                                                {p.bank.substring(0, 2).toUpperCase()}
                                            </div>
                                            <div>
                                                <div className="text-[10px] font-black italic text-slate-800 dark:text-white uppercase tracking-tighter">{p.bank}</div>
                                                <div className="text-[8px] font-bold text-slate-700 uppercase">{p.type}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-7 font-black italic text-slate-800 dark:text-white">{p.limit}</td>
                                    <td className="px-8 py-7">
                                         <div>
                                             <div className="text-[10px] font-black italic text-[#C448FA] uppercase">{p.drawn}</div>
                                             <div className="text-[8px] font-bold text-slate-700 uppercase">AVAIL: {p.available}</div>
                                         </div>
                                    </td>
                                    <td className="px-8 py-7">
                                         <div className="w-24 space-y-2">
                                             <div className="flex justify-between text-[8px] font-black uppercase mb-1">
                                                 <span className="text-slate-800 dark:text-white">{p.usage}%</span>
                                             </div>
                                             <div className="h-1 w-full bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                                                 <div 
                                                    className={cn("h-full transition-all", p.usage > 80 ? 'bg-rose-500' : 'bg-[#C448FA]')} 
                                                    style={{ width: `${p.usage}%` }} 
                                                 />
                                             </div>
                                         </div>
                                    </td>
                                    <td className="px-8 py-7">
                                         <div className="flex items-center gap-2 font-black italic text-[10px] uppercase text-slate-500 dark:text-white/70">
                                             <Clock size={12} className={p.usage > 90 ? 'text-rose-500' : 'text-slate-700'} />
                                             {p.maturity}
                                         </div>
                                    </td>
                                    <td className="px-8 py-7 pr-12 text-right">
                                         <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 hover:text-[#C448FA]">
                                             <ArrowUpRight size={16} />
                                         </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </PremiumShell>
        </div>
    );
}
