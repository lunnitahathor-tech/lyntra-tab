"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
    Clock7,
    ArrowLeft,
    Trash2,
    Calendar,
    ShieldAlert,
    History,
    FileLock,
    ArrowUpRight,
    Search,
    Filter,
    Plus,
    Infinity,
    Zap,
    AlertCircle,
    CheckCircle2,
    HardDriveDownload
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

const retentionRules = [
    { id: 'RET-201', type: 'Factura Recibida', period: '10 Años', action: 'Destroy', status: 'Active', applies: 4250 },
    { id: 'RET-202', type: 'Contrato Hipotecario', period: 'Permanente', action: 'Archive', status: 'Active', applies: 124 },
    { id: 'RET-203', type: 'Nómina', period: '5 Años', action: 'Mask & Store', status: 'Review Required', applies: 12020 },
    { id: 'RET-204', type: 'Evidencia Pago', period: '10 Años', action: 'Destroy', status: 'Active', applies: 85200 },
];

function PremiumShell({ children, className }: { children: React.ReactNode, className?: string }) {
    return (
        <div className={cn("rounded-[2.5rem] border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-white/[0.02] backdrop-blur-3xl overflow-hidden shadow-2xl", className)}>
            {children}
        </div>
    );
}

export default function DocumentalRetencion() {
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
                            <Clock7 size={14} /> Document Lifecycle & Retention Governance
                        </div>
                        <h1 className="text-6xl font-black uppercase italic leading-none tracking-tighter text-slate-800 dark:text-white">
                            Retención <span className="text-[#C448FA]">& Caducidad</span>
                        </h1>
                        <p className="px-1 text-[11px] font-black uppercase italic tracking-[0.4em] text-slate-500">
                            Automated Purge Cycles, Metadata Preservation & Legal Archiving rules
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap gap-4">
                     <Button className="h-14 px-10 rounded-[1.5rem] bg-slate-100 dark:bg-white/5 text-slate-800 dark:text-white text-[11px] font-black uppercase italic tracking-[0.2em] hover:bg-slate-200 dark:bg-white/10 transition-all flex items-center gap-3 border border-slate-200 dark:border-white/5">
                        <Calendar size={18} /> Simular Ciclo
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-12">
                {/* Retention Rules Table */}
                <main className="xl:col-span-8 space-y-10">
                     <PremiumShell className="p-10 space-y-10">
                        <div className="flex justify-between items-center">
                            <h4 className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">Políticas de Ciclo de Vida</h4>
                            <div className="flex gap-4">
                                <Badge className="bg-emerald-500/10 text-emerald-500 border-none font-black text-[8px] uppercase px-4 py-2">En Cumplimiento GRC</Badge>
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="text-[9px] font-black uppercase tracking-widest text-slate-600 italic">
                                    <tr className="border-b border-slate-200 dark:border-white/5">
                                        <th className="pb-6">Clase Documental</th>
                                        <th className="pb-6">Periodo Legado</th>
                                        <th className="pb-6">Acción Final</th>
                                        <th className="pb-6">Objetos Afectados</th>
                                        <th className="pb-6 text-right">Ajustes</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {retentionRules.map((rule, i) => (
                                        <tr key={rule.id} className="group hover:bg-white/[0.01] transition-colors">
                                            <td className="py-7 flex items-center gap-4">
                                                <div className="h-10 w-10 rounded-xl bg-slate-100 dark:bg-white/5 flex items-center justify-center text-slate-500 group-hover:text-[#C448FA] transition-colors">
                                                    <FileLock size={18} />
                                                </div>
                                                <span className="text-[11px] font-black italic text-slate-800 dark:text-white uppercase tracking-widest">{rule.type}</span>
                                            </td>
                                            <td className="py-7 text-[12px] font-black text-slate-500 italic tracking-tighter">{rule.period}</td>
                                            <td className="py-7">
                                                 <Badge className={cn(
                                                     "font-black text-[7px] uppercase border-none tracking-[0.2em] px-4",
                                                     rule.action === 'Destroy' ? 'bg-rose-500/10 text-rose-500' : 
                                                     rule.action === 'Archive' ? 'bg-indigo-500/10 text-indigo-500' : 'bg-emerald-500/10 text-emerald-500'
                                                 )}>{rule.action}</Badge>
                                            </td>
                                            <td className="py-7">
                                                 <div className="text-[10px] font-black text-slate-800 dark:text-white italic tracking-widest">{rule.applies.toLocaleString()} Docs</div>
                                            </td>
                                            <td className="py-7 text-right">
                                                <Button variant="ghost" size="icon" className="h-10 w-10 text-slate-800 hover:text-slate-800 dark:text-white">
                                                    <ArrowUpRight size={18} />
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                     </PremiumShell>
                </main>

                {/* Purge Stats */}
                <aside className="xl:col-span-4 space-y-8">
                     <PremiumShell className="p-10 space-y-10 bg-gradient-to-br from-[#C448FA]/5 to-transparent border-[#C448FA]/10">
                         <div className="flex items-center gap-4">
                             <Trash2 className="text-[#C448FA]" size={24} />
                             <h4 className="text-[11px] font-black uppercase tracking-widest text-slate-800 dark:text-white italic">Próxima Purga Masiva</h4>
                         </div>
                         <div className="space-y-8">
                             <div className="space-y-2">
                                 <div className="text-[32px] font-black italic text-slate-800 dark:text-white tracking-tighter leading-none uppercase">15 Abr 2024</div>
                                 <div className="text-[9px] font-black text-[#C448FA] uppercase italic tracking-widest">Fecha de Ejecución Programada</div>
                             </div>
                             
                             <div className="space-y-6">
                                 <h5 className="text-[9px] font-black text-slate-600 uppercase tracking-widest italic font-bold">Resumen de Destrucción Lógica</h5>
                                 <div className="space-y-4">
                                      {[
                                          { label: 'Documentos a Eliminar', val: '24,502', accent: 'text-rose-500' },
                                          { label: 'Metadatos a Anonimizar', val: '12,180', accent: 'text-amber-500' },
                                          { label: 'Almacenamiento a Liberar', val: '860 GB', accent: 'text-emerald-500' },
                                      ].map((s, i) => (
                                          <div key={i} className="flex justify-between items-center bg-white dark:bg-black/40 p-4 rounded-xl border border-slate-200 dark:border-white/5">
                                              <span className="text-[8px] font-black text-slate-500 uppercase italic tracking-widest">{s.label}</span>
                                              <span className={cn("text-[10px] font-black italic tracking-tighter", s.accent)}>{s.val}</span>
                                          </div>
                                      ))}
                                 </div>
                             </div>

                             <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-white/5">
                                  <div className="flex items-center gap-3 text-amber-500 mb-2">
                                      <AlertCircle size={14} />
                                      <span className="text-[8px] font-black uppercase tracking-widest italic">Review de Protección de Datos Requerido</span>
                                  </div>
                                  <Button className="w-full h-12 bg-rose-500 text-white text-[9px] font-black uppercase italic tracking-widest rounded-xl shadow-sm dark:shadow-[0_10px_30px_rgba(244,63,94,0.2)] hover:scale-105 transition-all">Autorizar Limpieza GRC</Button>
                             </div>
                         </div>
                     </PremiumShell>
                </aside>
            </div>
        </div>
    );
}
