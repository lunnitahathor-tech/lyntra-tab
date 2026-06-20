"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
    Box,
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
    Calendar,
    Zap,
    History,
    FileText
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/contexts/ToastContext";

const leasingContracts = [
    { id: 'LS-901', provider: 'Arval', type: 'Flota Vehículos', amount: '€120K', monthly: '€2,450', maturity: '2026-05', status: 'Active', progress: 65 },
    { id: 'LS-902', provider: 'Grenke', type: 'Equipamiento IT', amount: '€45K', monthly: '€1,100', maturity: '2024-12', status: 'Ending soon', progress: 92 },
    { id: 'LS-903', provider: 'Santander Leasing', type: 'Maquinaria Ind.', amount: '€850K', monthly: '€12,500', maturity: '2029-01', status: 'In Force', progress: 15 },
    { id: 'LS-904', provider: 'Fraikin', type: 'Logística Frío', amount: '€210K', monthly: '€4,800', maturity: '2027-08', status: 'Active', progress: 40 },
];

function PremiumShell({ children, className }: { children: React.ReactNode, className?: string }) {
    return (
        <div className={cn("rounded-[2.5rem] border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-white/[0.02] backdrop-blur-3xl overflow-hidden shadow-2xl", className)}>
            {children}
        </div>
    );
}

export default function LeasingPage() {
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
                            <Box size={14} /> Asset Leasing & Renting Desk
                        </div>
                        <h1 className="text-6xl font-black uppercase italic leading-none tracking-tighter text-slate-800 dark:text-white">
                            Leasing / <span className="text-[#C448FA]">Renting</span>
                        </h1>
                        <p className="px-1 text-[11px] font-black uppercase italic tracking-[0.4em] text-slate-500">
                            Arrendamiento Financiero, Amortización de Activos & Opción de Compra
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap gap-4">
                    <Button 
                        onClick={() => toast("Cargando histórico de contratos...", "success")}
                        className="h-14 px-10 rounded-[1.5rem] bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-white/70 text-[11px] font-black uppercase italic tracking-[0.2em] hover:bg-slate-200 dark:bg-white/10 transition-all flex items-center gap-3"
                    >
                        <History size={18} /> Histórico 
                    </Button>
                    <Button 
                        onClick={() => toast("Añadiendo contrato de arrendamiento...", "success")}
                        className="h-14 px-10 rounded-[1.5rem] bg-[#C448FA] text-white text-[11px] font-black uppercase italic tracking-[0.2em] shadow-sm dark:shadow-[0_10px_30px_rgba(196,72,250,0.3)] hover:scale-105 active:scale-95 transition-all flex items-center gap-3"
                    >
                        <Plus size={18} /> Nuevo Leasing
                    </Button>
                </div>
            </div>

            {/* Leasing Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                {[
                    { label: 'Valor Activos Leasing', value: '€1.22M', trend: 'Audit OK', sub: 'Inmovilizado Material', accent: 'violet' },
                    { label: 'Cuota Mensual Total', value: '€20.8K', trend: 'Stable', sub: 'Carga Operativa', accent: 'emerald' },
                    { label: 'Vtos. Próximos 12M', value: '3 Items', sub: 'Renovación Necesaria', accent: 'amber' },
                    { label: 'Equity Acumulado', value: '€425K', trend: 'Growing', sub: 'Principal Amortizado', accent: 'indigo' },
                ].map((kpi, i) => (
                    <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                        <PremiumShell className="p-8 space-y-4 group hover:border-[#C448FA]/20 transition-all">
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{kpi.label}</p>
                            <div className="space-y-1">
                                <h3 className="text-3xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">{kpi.value}</h3>
                                <div className="flex items-center gap-2">
                                    <span className={cn(
                                        "text-[9px] font-black uppercase tracking-widest italic",
                                        kpi.accent === 'rose' ? "text-rose-500" : "text-[#C448FA]"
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

            {/* Leasing Table */}
            <PremiumShell className="p-10 space-y-10">
                <div className="overflow-x-auto rounded-[2.5rem] border border-slate-200 dark:border-white/5">
                    <table className="w-full text-left">
                        <thead className="bg-slate-100 dark:bg-white/5 text-[9px] font-black uppercase tracking-widest text-slate-500 italic">
                            <tr>
                                <th className="px-8 py-7">Proveedor / Activo</th>
                                <th className="px-8 py-7">Importe Total</th>
                                <th className="px-8 py-7">Cuota Mensual</th>
                                <th className="px-8 py-7">Progreso</th>
                                <th className="px-8 py-7">Vencimiento</th>
                                <th className="px-8 py-7 text-right">Acción</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {leasingContracts.map((c, i) => (
                                <tr key={c.id} className="group hover:bg-slate-50 dark:bg-white/[0.02] transition-colors">
                                    <td className="px-8 py-7">
                                        <div className="flex items-center gap-4">
                                            <div className="h-10 w-10 rounded-xl bg-slate-100 dark:bg-white/5 flex items-center justify-center text-slate-500 group-hover:text-[#C448FA] transition-colors font-black text-[10px]">
                                                {c.provider.substring(0, 2).toUpperCase()}
                                            </div>
                                            <div>
                                                <div className="text-[10px] font-black italic text-slate-800 dark:text-white uppercase tracking-tighter">{c.provider}</div>
                                                <div className="text-[8px] font-bold text-slate-700 uppercase">{c.type}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-7 font-black italic text-slate-800 dark:text-white">{c.amount}</td>
                                    <td className="px-8 py-7">
                                         <div className="text-[10px] font-black italic text-[#C448FA] uppercase">{c.monthly}</div>
                                         <div className="text-[8px] font-bold text-slate-700 uppercase">SIN IVA</div>
                                    </td>
                                    <td className="px-8 py-7">
                                         <div className="w-32 space-y-2">
                                             <div className="h-1.5 w-full bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                                                 <div 
                                                    className="h-full bg-[#C448FA] transition-all" 
                                                    style={{ width: `${c.progress}%` }} 
                                                 />
                                             </div>
                                             <div className="flex justify-between text-[7px] font-black uppercase tracking-widest text-slate-600 italic">
                                                 <span>{c.progress}% Amortizado</span>
                                             </div>
                                         </div>
                                    </td>
                                    <td className="px-8 py-7">
                                         <div className="flex items-center gap-2 font-black italic text-[10px] uppercase text-slate-500 dark:text-white/70">
                                             <Calendar size={12} className="text-[#C448FA]" />
                                             {c.maturity}
                                         </div>
                                    </td>
                                    <td className="px-8 py-7 text-right">
                                         <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5">
                                             <ArrowUpRight size={16} className="text-[#C448FA]" />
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
