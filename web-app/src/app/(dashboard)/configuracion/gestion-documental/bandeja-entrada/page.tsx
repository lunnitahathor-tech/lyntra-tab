"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
    Inbox,
    ArrowLeft,
    UploadCloud,
    Zap,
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
    Scan,
    FileSearch,
    Sparkles,
    Trash2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

const pendingDocs = [
    { id: 'INB-401', filename: 'INV_ARVAL_8829.pdf', size: '2.1 MB', received: 'Hace 5m', confidence: '98%', status: 'Auto-Detect' },
    { id: 'INB-402', filename: 'CONTRATO_RENTING_VEH.pdf', size: '4.8 MB', received: 'Hace 12m', confidence: '82%', status: 'Reviewing' },
    { id: 'INB-403', filename: 'ESC_SANTANDER_POOL.pdf', size: '15.2 MB', received: 'Hace 1h', confidence: '--', status: 'Queued' },
];

function PremiumShell({ children, className }: { children: React.ReactNode, className?: string }) {
    return (
        <div className={cn("rounded-[2.5rem] border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-white/[0.02] backdrop-blur-3xl overflow-hidden shadow-2xl", className)}>
            {children}
        </div>
    );
}

export default function BandejaEntradaDocumental() {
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
                            <Inbox size={14} /> Global Ingest & OCR Gateway
                        </div>
                        <h1 className="text-6xl font-black uppercase italic leading-none tracking-tighter text-slate-800 dark:text-white">
                            Bandeja de <span className="text-[#C448FA]">Entrada</span>
                        </h1>
                        <p className="px-1 text-[11px] font-black uppercase italic tracking-[0.4em] text-slate-500">
                            Central Inflow, Operational OCR & AI-Driven Pre-Classification
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap gap-4">
                    <Button className="h-14 px-10 rounded-[1.5rem] bg-[#C448FA] text-white text-[11px] font-black uppercase italic tracking-[0.2em] shadow-sm dark:shadow-[0_10px_30px_rgba(196,72,250,0.3)] hover:scale-105 transition-all flex items-center gap-3">
                        <UploadCloud size={18} /> Subir Archivos
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-12">
                {/* Upload Zone / Queue */}
                <main className="xl:col-span-8 space-y-10">
                     <PremiumShell className="p-10 border-dashed border-[#C448FA]/20 bg-[#C448FA]/[0.01]">
                         <div className="flex flex-col items-center justify-center h-48 space-y-4">
                              <div className="h-16 w-16 rounded-full bg-[#C448FA]/5 border border-[#C448FA]/10 flex items-center justify-center text-[#C448FA]">
                                  <UploadCloud size={24} strokeWidth={2.5} />
                              </div>
                              <div className="text-center">
                                  <p className="text-[11px] font-black uppercase tracking-widest text-slate-800 dark:text-white italic">Arrastra tus archivos aquí</p>
                                  <p className="text-[8px] font-bold text-slate-700 uppercase tracking-widest mt-1 italic">PDF, XLSX, PNG (Máx 50MB)</p>
                              </div>
                         </div>
                     </PremiumShell>

                     <PremiumShell className="p-10 space-y-8">
                        <div className="flex justify-between items-center">
                            <h4 className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">Cola de Procesamiento OCR</h4>
                            <div className="flex items-center gap-4 text-[9px] font-extrabold text-[#C448FA] uppercase italic tracking-widest">
                                <Scan size={14} /> 3 Pendientes
                            </div>
                        </div>

                        <div className="space-y-4">
                             {pendingDocs.map((doc, i) => (
                                 <motion.div 
                                    key={doc.id} 
                                    initial={{ opacity: 0, x: -10 }} 
                                    animate={{ opacity: 1, x: 0 }} 
                                    transition={{ delay: i * 0.1 }}
                                 >
                                    <div className="p-6 bg-white/[0.01] border border-slate-200 dark:border-white/5 rounded-2xl group hover:bg-slate-50 dark:bg-white/[0.02] transition-all flex items-center justify-between">
                                        <div className="flex items-center gap-6">
                                            <div className="relative h-12 w-12 rounded-xl bg-slate-100 dark:bg-white/5 flex items-center justify-center text-slate-700 group-hover:text-[#C448FA] transition-all">
                                                <FileSearch size={22} />
                                                <div className="absolute inset-0 bg-[#C448FA]/5 blur-lg opacity-0 group-hover:opacity-100 transition-opacity" />
                                            </div>
                                            <div>
                                                <div className="text-[10px] font-black italic text-slate-800 dark:text-white uppercase tracking-tighter">{doc.filename}</div>
                                                <div className="text-[8px] font-bold text-slate-700 uppercase">{doc.id} | {doc.size} | RECIBIDO {doc.received}</div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-6">
                                            <div className="text-right">
                                                <div className="text-[9px] font-black text-slate-500 uppercase italic">Confianza OCR</div>
                                                <div className="text-[12px] font-black text-emerald-500 italic tracking-widest">{doc.confidence}</div>
                                            </div>
                                            <Badge className={cn(
                                                "font-black text-[8px] uppercase border-none",
                                                doc.status === 'Queued' ? 'bg-slate-500/10 text-slate-600' : 'bg-[#C448FA]/10 text-[#C448FA]'
                                            )}>{doc.status}</Badge>
                                            <Button variant="ghost" size="icon" className="h-10 w-10 text-slate-800 hover:text-slate-800 dark:text-white transition-colors">
                                                <ArrowUpRight size={18} />
                                            </Button>
                                        </div>
                                    </div>
                                 </motion.div>
                             ))}
                        </div>
                     </PremiumShell>
                </main>

                {/* Automation Rules */}
                <aside className="xl:col-span-4 space-y-8">
                     <PremiumShell className="p-10 space-y-10 bg-gradient-to-br from-[#C448FA]/5 to-transparent border-[#C448FA]/10 shadow-sm dark:shadow-[#C448FA]/5">
                         <div className="flex items-center gap-4">
                             <Sparkles className="text-[#C448FA]" size={24} />
                             <h4 className="text-[11px] font-black uppercase tracking-widest text-slate-800 dark:text-white italic">Inteligencia de Ingesta</h4>
                         </div>
                         <div className="space-y-6">
                             <p className="text-[9px] font-bold text-slate-600 uppercase tracking-widest leading-relaxed italic">
                                Clasificación automática activada. Los documentos con {">"}95% de confianza se mueven directamente al repositorio de metadatos.
                             </p>
                             <div className="p-4 bg-white dark:bg-black rounded-xl border border-slate-200 dark:border-white/5 space-y-3">
                                  <div className="flex justify-between items-center text-[8px] font-black text-slate-500 uppercase tracking-widest italic">
                                      <span>Ratio de éxito AI</span>
                                      <span className="text-[#C448FA]">94.2%</span>
                                  </div>
                                  <div className="h-1 w-full bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                                      <div className="h-full bg-[#C448FA]" style={{ width: '94%' }} />
                                  </div>
                             </div>
                         </div>
                     </PremiumShell>

                     <PremiumShell className="p-10 space-y-8">
                         <div className="flex items-center gap-4">
                             <AlertTriangle className="text-amber-500" size={20} />
                             <h4 className="text-[11px] font-black uppercase tracking-widest text-slate-800 dark:text-white italic">Errores de Extracción</h4>
                         </div>
                         <div className="space-y-4">
                              <div className="text-[8px] font-bold text-slate-700 uppercase tracking-widest italic leading-relaxed">
                                  Hay **2 documentos** que requieren revisión humana debido a baja confianza en la extracción del CIF/NIF.
                              </div>
                              <Button className="w-full h-10 bg-amber-500/10 text-amber-500 border border-amber-500/20 text-[9px] font-black uppercase italic rounded-xl hover:bg-amber-500 hover:text-white transition-all">Atender Revisión Manual</Button>
                         </div>
                     </PremiumShell>
                </aside>
            </div>
        </div>
    );
}
