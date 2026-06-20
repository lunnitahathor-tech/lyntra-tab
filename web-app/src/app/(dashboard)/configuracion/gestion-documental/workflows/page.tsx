"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
    Workflow,
    ArrowLeft,
    Play,
    Pause,
    CheckCircle2,
    Clock7,
    AlertTriangle,
    ArrowUpRight,
    Search,
    Filter,
    Plus,
    GitCommit,
    GitBranch,
    FileText,
    Users,
    Zap,
    RotateCcw
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

const workflows = [
    { id: 'WFK-701', name: 'Aprobación Factura > 50K', type: 'Financiero', steps: 3, active: 12, status: 'Running', health: '98%' },
    { id: 'WFK-702', name: 'Firma Contrato Leasing', type: 'Legal', steps: 4, active: 5, status: 'Paused', health: '100%' },
    { id: 'WFK-703', name: 'Validación KYC Proveedor', type: 'Compliance', steps: 5, active: 28, status: 'Running', health: '92%' },
    { id: 'WFK-704', name: 'Archivo Escrituras Préstamo', type: 'Custodia', steps: 2, active: 3, status: 'Running', health: '100%' },
];

function PremiumShell({ children, className }: { children: React.ReactNode, className?: string }) {
    return (
        <div className={cn("rounded-[2.5rem] border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-white/[0.02] backdrop-blur-3xl overflow-hidden shadow-2xl", className)}>
            {children}
        </div>
    );
}

export default function DocumentalWorkflows() {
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
                            <Workflow size={14} /> Automation & Approval Orquestrator
                        </div>
                        <h1 className="text-6xl font-black uppercase italic leading-none tracking-tighter text-slate-800 dark:text-white">
                            Workflow <span className="text-[#C448FA]">Documental</span>
                        </h1>
                        <p className="px-1 text-[11px] font-black uppercase italic tracking-[0.4em] text-slate-500">
                            Orchestrating Business Processes, Signatures & Sequence Logic
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap gap-4">
                     <Button className="h-14 px-10 rounded-[1.5rem] bg-[#C448FA] text-white text-[11px] font-black uppercase italic tracking-[0.2em] shadow-sm dark:shadow-[0_10px_30px_rgba(196,72,250,0.3)] hover:scale-105 transition-all flex items-center gap-3">
                        <Plus size={18} /> Crear Workflow
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-12">
                {/* Workflow List */}
                <main className="xl:col-span-8 space-y-8">
                     <PremiumShell className="p-10 space-y-10">
                        <div className="flex justify-between items-center">
                            <h4 className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">Circuitos Activos</h4>
                             <div className="flex gap-4">
                                 <Badge className="bg-slate-100 dark:bg-white/5 text-slate-500 border-none font-black text-[8px] uppercase tracking-widest px-4 py-2">Filtro: Todos</Badge>
                             </div>
                        </div>

                        <div className="space-y-4">
                             {workflows.map((wf, i) => (
                                 <motion.div 
                                    key={wf.id} 
                                    initial={{ opacity: 0, x: -10 }} 
                                    animate={{ opacity: 1, x: 0 }} 
                                    transition={{ delay: i * 0.1 }}
                                 >
                                    <div className="p-8 bg-white/[0.01] border border-slate-200 dark:border-white/5 rounded-2xl group hover:border-[#C448FA]/20 transition-all flex flex-col md:flex-row md:items-center justify-between gap-8 cursor-pointer">
                                        <div className="flex items-center gap-8 shrink-0">
                                            <div className="h-12 w-12 rounded-xl bg-slate-100 dark:bg-white/5 flex items-center justify-center text-[#C448FA] group-hover:bg-[#C448FA]/10 transition-all">
                                                <GitBranch size={20} />
                                            </div>
                                            <div>
                                                <div className="text-[12px] font-black italic text-slate-800 dark:text-white uppercase tracking-widest group-hover:text-[#C448FA] transition-colors">{wf.name}</div>
                                                <div className="flex items-center gap-4 mt-1">
                                                    <span className="text-[8px] font-black text-slate-700 uppercase tracking-widest italic">{wf.type}</span>
                                                    <span className="text-[8px] font-bold text-slate-800 uppercase tracking-widest">• {wf.steps} Pasos</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex-1 flex justify-center">
                                             <div className="text-center px-8 border-x border-slate-200 dark:border-white/5">
                                                 <div className="text-[8px] font-black text-slate-600 uppercase italic">Instancias</div>
                                                 <div className="text-[16px] font-black text-slate-800 dark:text-white italic tracking-tighter mt-1">{wf.active}</div>
                                             </div>
                                             <div className="text-center px-8">
                                                 <div className="text-[8px] font-black text-slate-600 uppercase italic">Éxito AI</div>
                                                 <div className="text-[16px] font-black text-emerald-500 italic tracking-tighter mt-1">{wf.health}</div>
                                             </div>
                                        </div>

                                        <div className="flex items-center gap-6">
                                            <Badge className={cn(
                                                "font-black text-[7px] uppercase border-none tracking-widest px-3",
                                                wf.status === 'Running' ? 'bg-[#C448FA]/10 text-[#C448FA]' : 'bg-slate-500/10 text-slate-500'
                                            )}>{wf.status}</Badge>
                                            <div className="flex gap-2">
                                                <Button variant="ghost" size="icon" className="h-10 w-10 text-slate-800 hover:text-slate-800 dark:text-white transition-colors">
                                                    {wf.status === 'Running' ? <Pause size={16} /> : <Play size={16} />}
                                                </Button>
                                                <Button variant="ghost" size="icon" className="h-10 w-10 text-[#C448FA] hover:scale-110 transition-all">
                                                    <ArrowUpRight size={18} />
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                 </motion.div>
                             ))}
                        </div>
                     </PremiumShell>
                </main>

                {/* Workflow Stats / History */}
                <aside className="xl:col-span-4 space-y-8">
                     <PremiumShell className="p-10 space-y-10">
                         <div className="flex items-center gap-4">
                             <Zap className="text-[#C448FA]" size={24} />
                             <h4 className="text-[11px] font-black uppercase tracking-widest text-slate-800 dark:text-white italic">Rendimiento Operativo</h4>
                         </div>
                         <div className="space-y-8">
                             <div className="space-y-4">
                                 <div className="flex justify-between items-end">
                                     <div className="text-[28px] font-black italic tracking-tighter text-slate-800 dark:text-white uppercase leading-none">4.2h</div>
                                     <div className="text-[8px] font-black text-[#C448FA] uppercase italic tracking-[0.2em]">Ahorro Hoy</div>
                                 </div>
                                 <div className="h-[2px] w-full bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                                     <div className="h-full bg-[#C448FA]" style={{ width: '75%' }} />
                                 </div>
                             </div>

                             <div className="space-y-4 border-t border-slate-200 dark:border-white/5 pt-8">
                                  <h5 className="text-[9px] font-black text-slate-500 uppercase tracking-widest italic">Actividad Reciente</h5>
                                  <div className="space-y-4">
                                       {[
                                           { msg: 'Factura F-202 aprobada (AI)', time: '2m' },
                                           { msg: 'Firma pendiente: CEO (Leasing)', time: '15m' },
                                           { msg: 'Workflow KYC completado', time: '1h' },
                                       ].map((log, i) => (
                                           <div key={i} className="flex justify-between items-center gap-4">
                                               <span className="text-[8px] font-bold text-slate-700 uppercase italic truncate">{log.msg}</span>
                                               <span className="text-[7px] font-black text-slate-800 uppercase">{log.time}</span>
                                           </div>
                                       ))}
                                  </div>
                             </div>
                             <Button className="w-full h-12 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:bg-white/10 text-slate-800 dark:text-white text-[9px] font-black uppercase italic tracking-widest rounded-xl transition-all">Auditar Todos los Circuitos</Button>
                         </div>
                     </PremiumShell>
                </aside>
            </div>
        </div>
    );
}
