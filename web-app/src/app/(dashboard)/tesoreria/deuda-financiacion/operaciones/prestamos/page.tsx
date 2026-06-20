"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
    Landmark,
    ArrowLeft,
    Plus,
    Search,
    Filter,
    ArrowRight,
    CreditCard,
    ShieldCheck,
    AlertTriangle,
    CheckCircle2,
    Clock,
    Download,
    MoreHorizontal,
    Percent,
    TrendingUp,
    FileText,
    Calendar,
    ArrowUpRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/contexts/ToastContext";

const loans = [
    { id: 'L-001', bank: 'Santander', type: 'Préstamo ICO', amount: '€1.2M', outstanding: '€840K', rate: '3.25%', maturity: '2027-12', status: 'In Force' },
    { id: 'L-002', bank: 'BBVA', type: 'Préstamo Sindicado', amount: '€5.0M', outstanding: '€4.2M', rate: 'Euribor + 1.25%', maturity: '2029-06', status: 'In Force' },
    { id: 'L-003', bank: 'CaixaBank', type: 'Lease Back', amount: '€450K', outstanding: '€120K', rate: '2.80%', maturity: '2025-03', status: 'Warning' },
    { id: 'L-004', bank: 'Sabadell', type: 'Préstamo Inversión', amount: '€800K', outstanding: '€800K', rate: '4.10%', maturity: '2030-01', status: 'Grace Period' },
];

function PremiumShell({ children, className }: { children: React.ReactNode, className?: string }) {
    return (
        <div className={cn("rounded-[2.5rem] border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-white/[0.02] backdrop-blur-3xl overflow-hidden shadow-2xl", className)}>
            {children}
        </div>
    );
}

export default function PrestamosPage() {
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
                            <Landmark size={14} /> Long-Term Loan Portfolio
                        </div>
                        <h1 className="text-6xl font-black uppercase italic leading-none tracking-tighter text-slate-800 dark:text-white">
                            Préstamos <span className="text-[#C448FA]">Corporativos</span>
                        </h1>
                        <p className="px-1 text-[11px] font-black uppercase italic tracking-[0.4em] text-slate-500">
                            Asset Management, Interest Rates & Principal Amortization Control
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap gap-4">
                    <Button 
                        onClick={() => toast("Exportando informe de deuda...", "success")}
                        className="h-14 px-10 rounded-[1.5rem] bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-white/70 text-[11px] font-black uppercase italic tracking-[0.2em] hover:bg-slate-200 dark:bg-white/10 transition-all flex items-center gap-3"
                    >
                        <Download size={18} /> Exportar Pool 
                    </Button>
                    <Button 
                        onClick={() => toast("Alta de nuevo contrato financiero...", "success")}
                        className="h-14 px-10 rounded-[1.5rem] bg-[#C448FA] text-white text-[11px] font-black uppercase italic tracking-[0.2em] shadow-sm dark:shadow-[0_10px_30px_rgba(196,72,250,0.3)] hover:scale-105 active:scale-95 transition-all flex items-center gap-3"
                    >
                        <Plus size={18} /> Nuevo Préstamo
                    </Button>
                </div>
            </div>

            {/* Loan Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                {[
                    { label: 'Deuda Viva L/P', value: '€8.4M', trend: 'Audit OK', sub: 'Principal Pendiente', accent: 'violet' },
                    { label: 'WACD (Fixed)', value: '3.12%', trend: '-0.1%', sub: 'Coste Fijo Medio', accent: 'emerald' },
                    { label: 'Amort. Próximo Año', value: '€420K', trend: 'Committed', sub: 'Salida de Caja Est.', accent: 'amber' },
                    { label: 'Nº Contratos Activos', value: '12', trend: 'Stable', sub: 'Diversificación Pool', accent: 'indigo' },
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

            {/* Loans Table Area */}
            <PremiumShell className="p-10 space-y-10">
                <div className="flex flex-col xl:flex-row justify-between items-center gap-8">
                    <div className="flex items-center gap-8 w-full xl:w-auto">
                        <div className="relative w-full xl:w-96">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-700" />
                            <Input placeholder="BUSCAR CONTRATO O BANCO..." className="h-12 pl-12 bg-white dark:bg-black border border-slate-200 dark:border-white/5 rounded-2xl text-[9px] font-black uppercase tracking-widest text-[#C448FA]" />
                        </div>
                    </div>
                </div>

                <div className="overflow-x-auto rounded-[2.5rem] border border-slate-200 dark:border-white/5">
                    <table className="w-full text-left">
                        <thead className="bg-slate-100 dark:bg-white/5 text-[9px] font-black uppercase tracking-widest text-slate-500 italic">
                            <tr>
                                <th className="px-8 py-7">Entrada / Tipo</th>
                                <th className="px-8 py-7">Interés</th>
                                <th className="px-8 py-7">Importe / Pendiente</th>
                                <th className="px-8 py-7">Vencimiento</th>
                                <th className="px-8 py-7">Estado</th>
                                <th className="px-8 py-7 pr-12 text-right">Acción</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {loans.map((loan, i) => (
                                <tr key={loan.id} className="group hover:bg-slate-50 dark:bg-white/[0.02] transition-colors">
                                    <td className="px-8 py-7">
                                        <div className="flex items-center gap-4">
                                            <div className="h-10 w-10 rounded-xl bg-slate-100 dark:bg-white/5 flex items-center justify-center text-slate-500 group-hover:text-[#C448FA] transition-colors font-black text-[10px]">
                                                {loan.bank.substring(0, 2).toUpperCase()}
                                            </div>
                                            <div>
                                                <div className="text-[10px] font-black italic text-slate-800 dark:text-white uppercase tracking-tighter">{loan.bank}</div>
                                                <div className="text-[8px] font-bold text-slate-700 uppercase">{loan.type} | {loan.id}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-7">
                                         <div className="flex items-center gap-2 text-[11px] font-black italic text-slate-800 dark:text-white">
                                             <Percent size={12} className="text-[#C448FA]" />
                                             {loan.rate}
                                         </div>
                                    </td>
                                    <td className="px-8 py-7">
                                         <div>
                                             <div className="text-[10px] font-black italic text-slate-800 dark:text-white uppercase">{loan.outstanding}</div>
                                             <div className="text-[8px] font-bold text-slate-700 uppercase">DE {loan.amount}</div>
                                         </div>
                                    </td>
                                    <td className="px-8 py-7">
                                         <div className="flex items-center gap-2 font-black italic text-[10px] uppercase text-slate-500 dark:text-white/70">
                                             <Calendar size={12} className="text-[#C448FA]" />
                                             {loan.maturity}
                                         </div>
                                    </td>
                                    <td className="px-8 py-7">
                                         <Badge className={cn(
                                             "px-3 py-1 font-black text-[8px] uppercase border-none rounded-lg",
                                             loan.status === 'In Force' ? "bg-emerald-500/10 text-emerald-500" : 
                                             loan.status === 'Warning' ? "bg-rose-500/10 text-rose-500" : "bg-slate-100 dark:bg-white/5 text-slate-500"
                                         )}>{loan.status}</Badge>
                                    </td>
                                    <td className="px-8 py-7 pr-12 text-right">
                                         <div className="flex items-center justify-end gap-2">
                                             <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 hover:text-[#C448FA]">
                                                 <ArrowUpRight size={16} />
                                             </Button>
                                         </div>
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
