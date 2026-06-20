"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
    Briefcase,
    ArrowLeft,
    Search,
    Filter,
    ArrowUpRight,
    TrendingUp,
    ShieldCheck,
    AlertTriangle,
    CheckCircle2,
    Clock,
    Download,
    Plus,
    FileText,
    Layers,
    PieChart,
    Users,
    Building2,
    Landmark
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

const expedientes = [
    { id: 'EXP-901', name: 'Auditoría Anual 2024', type: 'Auditoría', company: 'Lyntra Holdings', docs: 42, status: 'Open', color: 'text-[#C448FA]' },
    { id: 'EXP-902', name: 'Préstamo Sindicado Santander', type: 'Préstamo', company: 'Lyntra Spain', docs: 18, status: 'Archived', color: 'text-indigo-400' },
    { id: 'EXP-903', name: 'Expediente Proveedor: Arval', type: 'Proveedor', company: 'Lyntra Global', docs: 124, status: 'Open', color: 'text-emerald-400' },
    { id: 'EXP-904', name: 'Litigio Civil: Propiedad Intelectual', type: 'Legal', company: 'Lyntra Tech', docs: 85, status: 'On Hold', color: 'text-rose-400' },
];

function PremiumShell({ children, className }: { children: React.ReactNode, className?: string }) {
    return (
        <div className={cn("rounded-[2.5rem] border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-white/[0.02] backdrop-blur-3xl overflow-hidden shadow-2xl", className)}>
            {children}
        </div>
    );
}

export default function DocumentalExpedientes() {
    const router = useRouter();
    const handleBack = () => router.push('/configuracion/gestion-documental');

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
                        <span className="text-[10px] font-black uppercase tracking-widest text-[#C448FA]">Gestión Documental</span>
                    </Button>

                    <div className="space-y-2">
                        <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.4em] text-[#C448FA]">
                            <Briefcase size={14} /> Global Cases & Entity Bundles
                        </div>
                        <h1 className="text-6xl font-black uppercase italic leading-none tracking-tighter text-slate-800 dark:text-white">
                            Expedientes <span className="text-[#C448FA]">Documentales</span>
                        </h1>
                        <p className="px-1 text-[11px] font-black uppercase italic tracking-[0.4em] text-slate-500">
                            Contextual Groupings, Lifecycle Management & Case Traceability
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap gap-4">
                     <Button className="h-14 px-10 rounded-[1.5rem] bg-[#C448FA] text-white text-[11px] font-black uppercase italic tracking-[0.2em] shadow-sm dark:shadow-[0_10px_30px_rgba(196,72,250,0.3)] hover:scale-105 transition-all flex items-center gap-3">
                        <Plus size={18} /> Nuevo Expediente
                    </Button>
                </div>
            </div>

            {/* Expedientes Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
                 {expedientes.map((exp, i) => (
                     <motion.div key={exp.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                        <PremiumShell className="p-10 space-y-8 group hover:border-[#C448FA]/20 transition-all cursor-pointer h-full flex flex-col justify-between">
                            <div className="space-y-6">
                                <div className="flex justify-between items-start">
                                    <div className={cn("h-12 w-12 rounded-xl bg-slate-100 dark:bg-white/5 flex items-center justify-center transition-colors group-hover:bg-[#C448FA]/10", exp.color)}>
                                        <Briefcase size={22} />
                                    </div>
                                    <Badge className={cn(
                                        "font-black text-[7px] uppercase border-none tracking-widest px-3",
                                        exp.status === 'Open' ? 'bg-emerald-500/10 text-emerald-500' : 
                                        exp.status === 'Archived' ? 'bg-slate-500/10 text-slate-500' : 'bg-rose-500/10 text-rose-500'
                                    )}>{exp.status}</Badge>
                                </div>
                                <div className="space-y-1">
                                    <h3 className="text-xl font-black italic text-slate-800 dark:text-white uppercase tracking-tighter leading-tight group-hover:text-[#C448FA] transition-colors">{exp.name}</h3>
                                    <p className="text-[9px] font-bold text-slate-700 uppercase tracking-widest italic">{exp.company}</p>
                                </div>
                            </div>

                            <div className="pt-8 border-t border-slate-200 dark:border-white/5 flex items-end justify-between mt-auto">
                                <div>
                                    <div className="text-[12px] font-black text-slate-800 dark:text-white italic tracking-widest">{exp.docs}</div>
                                    <div className="text-[7px] font-black text-slate-700 uppercase tracking-widest">Documentos</div>
                                </div>
                                <Button variant="ghost" size="icon" className="h-10 w-10 text-slate-800 group-hover:text-[#C448FA] transition-colors">
                                    <ArrowUpRight size={18} />
                                </Button>
                            </div>
                        </PremiumShell>
                     </motion.div>
                 ))}
            </div>

            {/* Quick Filter Bar */}
            <PremiumShell className="p-8 flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="flex flex-wrap gap-8 items-center">
                    <div className="flex items-center gap-4 border-r border-slate-200 dark:border-white/5 pr-8">
                         <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest italic">Filtrar por Entidad:</div>
                         <div className="flex -space-x-3">
                             {[1,2,3,4].map(i => (
                                 <div key={i} className="h-8 w-8 rounded-full border-2 border-black bg-slate-100 dark:bg-white/5 flex items-center justify-center text-[8px] font-black text-[#C448FA]">H{i}</div>
                             ))}
                         </div>
                    </div>
                    <div className="flex gap-4">
                         {['Auditoría', 'Préstamo', 'Legal', 'RRHH'].map(tag => (
                             <Badge key={tag} className="bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:bg-white/10 text-slate-500 font-black text-[8px] uppercase tracking-widest cursor-pointer transition-colors border-none py-2 px-4 italic">{tag}</Badge>
                         ))}
                    </div>
                </div>
                <div className="flex items-center gap-6">
                    <span className="text-[9px] font-black text-slate-800 uppercase italic">Mostrando 4 de 12 expedientes</span>
                    <Button variant="ghost" className="text-[9px] font-black text-[#C448FA] uppercase hover:underline italic">Ver Archivo Histórico</Button>
                </div>
            </PremiumShell>
        </div>
    );
}
