"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
    SearchCode,
    ArrowLeft,
    Search,
    Filter,
    ArrowUpRight,
    Search as SearchIcon,
    Database,
    Scan,
    Workflow,
    Clock7,
    Zap,
    Tags,
    Calendar,
    ChevronDown,
    Plus,
    CheckCircle2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

function PremiumShell({ children, className }: { children: React.ReactNode, className?: string }) {
    return (
        <div className={cn("rounded-[2.5rem] border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-white/[0.02] backdrop-blur-3xl overflow-hidden shadow-2xl", className)}>
            {children}
        </div>
    );
}

export default function BusquedaAvanzadaDocumental() {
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
                            <SearchCode size={14} /> Neural GDoc Search Engine
                        </div>
                        <h1 className="text-6xl font-black uppercase italic leading-none tracking-tighter text-slate-800 dark:text-white">
                            Búsqueda <span className="text-[#C448FA]">Avanzada</span>
                        </h1>
                        <p className="px-1 text-[11px] font-black uppercase italic tracking-[0.4em] text-slate-500">
                            Metadata-Driven Discovery, Cross-Storage Query & Full OCR Indexing
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap gap-4">
                     <Button className="h-14 px-10 rounded-[1.5rem] bg-[#C448FA] text-white text-[11px] font-black uppercase italic tracking-[0.2em] shadow-sm dark:shadow-[0_10px_30px_rgba(196,72,250,0.3)] hover:scale-105 transition-all flex items-center gap-3">
                        <Zap size={18} /> Búsqueda por IA
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-12">
                {/* Search Filters */}
                <aside className="xl:col-span-4 space-y-8">
                     <PremiumShell className="p-10 space-y-10">
                         <h4 className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase underline decoration-[#C448FA]/40 decoration-4 underline-offset-8">Faceteado GDoc</h4>
                         
                         <div className="space-y-8">
                              {/* Search Input */}
                              <div className="space-y-3">
                                  <label className="text-[8px] font-black text-slate-500 uppercase tracking-widest italic">Query de Texto / OCR</label>
                                  <div className="relative">
                                      <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-700" size={14} />
                                      <Input placeholder="CONTENIDO O NOMBRE..." className="h-12 pl-10 bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/5 rounded-xl text-[10px] font-black italic tracking-widest text-slate-800 dark:text-white focus:border-[#C448FA]/20 transition-all placeholder:text-slate-800" />
                                  </div>
                              </div>

                              {/* Dropdowns Mock */}
                              {[
                                  { label: 'Tipo Documental', icon: Tags, value: 'Todos los tipos' },
                                  { label: 'Origen (Storage)', icon: Database, value: 'Cualquier Conector' },
                                  { label: 'Rango de Fechas', icon: Calendar, value: 'Últimos 12 meses' },
                                  { label: 'Estado GRC', icon: CheckCircle2, value: 'Cualquier Estado' },
                              ].map((f, i) => (
                                  <div key={i} className="space-y-2">
                                      <label className="text-[8px] font-black text-slate-700 uppercase tracking-widest italic">{f.label}</label>
                                      <div className="h-12 w-full bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5 rounded-xl flex items-center justify-between px-4 cursor-pointer hover:border-slate-300 dark:border-white/10 transition-all group">
                                          <div className="flex items-center gap-3">
                                              <f.icon size={14} className="text-slate-700 group-hover:text-[#C448FA] transition-colors" />
                                              <span className="text-[9px] font-black text-slate-700 dark:text-white/50 uppercase italic tracking-widest">{f.value}</span>
                                          </div>
                                          <ChevronDown size={14} className="text-slate-800" />
                                      </div>
                                  </div>
                              ))}

                              <Button className="w-full h-14 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:bg-white/10 text-slate-800 dark:text-white text-[10px] font-black uppercase italic tracking-[0.2em] rounded-2xl transition-all">Ejecutar Búsqueda</Button>
                         </div>
                     </PremiumShell>
                </aside>

                {/* Search Results Placeholder */}
                <main className="xl:col-span-8">
                     <PremiumShell className="p-10 lg:p-16 h-full border-dashed border-[#C448FA]/20 flex flex-col items-center justify-center text-center space-y-8">
                         <div className="relative h-24 w-24">
                              <SearchCode size={96} className="text-slate-900 absolute top-0 left-0" />
                              <motion.div 
                                animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.6, 0.3] }}
                                transition={{ duration: 4, repeat: Infinity }}
                                className="h-24 w-24 bg-[#C448FA]/5 absolute top-0 left-0 rounded-full blur-2xl" 
                              />
                         </div>
                         <div className="space-y-4 max-w-sm">
                            <h3 className="text-[14px] font-black uppercase tracking-widest text-slate-800 dark:text-white italic">Motor de Descubrimiento Listo</h3>
                            <p className="text-[10px] font-bold text-slate-700 uppercase tracking-widest leading-relaxed italic">
                                Introduce una referencia, nombre o frase contenida en un documento para iniciar el escaneo neural sobre el repositorio global.
                            </p>
                         </div>
                         <div className="flex gap-4">
                              <Badge className="bg-slate-100 dark:bg-white/5 text-slate-800 border-none font-black text-[8px] uppercase tracking-widest py-2 px-4 italic">Búsqueda Exacta</Badge>
                              <Badge className="bg-slate-100 dark:bg-white/5 text-slate-800 border-none font-black text-[8px] uppercase tracking-widest py-2 px-4 italic">Fuzzy Matching</Badge>
                              <Badge className="bg-slate-100 dark:bg-white/5 text-slate-800 border-none font-black text-[8px] uppercase tracking-widest py-2 px-4 italic">Metadata Only</Badge>
                         </div>
                     </PremiumShell>
                </main>
            </div>
        </div>
    );
}
