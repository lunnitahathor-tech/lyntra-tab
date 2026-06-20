"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
    Settings,
    ArrowLeft,
    Sliders,
    Zap,
    Globe,
    Lock,
    Bell,
    Cpu,
    Database,
    Cable,
    Search,
    RefreshCw,
    ShieldCheck,
    Cloud,
    FolderSync,
    BadgeCheck,
    ArrowUpRight,
    AlertTriangle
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

export default function DocumentalParametros() {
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
                            <Settings size={14} /> GDoc Core System Parameters & Global Rules
                        </div>
                        <h1 className="text-6xl font-black uppercase italic leading-none tracking-tighter text-slate-800 dark:text-white">
                            Parámetros <span className="text-[#C448FA]">Globales</span>
                        </h1>
                        <p className="px-1 text-[11px] font-black uppercase italic tracking-[0.4em] text-slate-500">
                            Technical Configuration, Infrastructure Settings & AI Logic Defaults
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap gap-4">
                     <Button className="h-14 px-10 rounded-[1.5rem] bg-slate-100 dark:bg-white/5 text-slate-800 dark:text-white text-[11px] font-black uppercase italic tracking-[0.2em] border border-slate-200 dark:border-white/5 hover:bg-slate-200 dark:bg-white/10 transition-all flex items-center gap-3">
                        <RefreshCw size={18} /> Reiniciar Defaults
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-12">
                {/* Settings Panels */}
                <main className="xl:col-span-8 space-y-10">
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          {[
                              { label: 'Infraestructura Ingesta', icon: Cpu, desc: 'Balanceo de carga OCR y priorización de hilos.' },
                              { label: 'Políticas de IA', icon: Zap, desc: 'Umbrales de confianza para clasificación automática.' },
                              { label: 'Estrategia de Sync', icon: FolderSync, desc: 'Frecuencia de actualización de metadatos externos.' },
                              { label: 'GRC Shield', icon: BadgeCheck, desc: 'Reglas de cifrado y anonimización proactiva.' },
                          ].map((panel, i) => (
                              <PremiumShell key={i} className="p-10 space-y-6 group hover:bg-white/[0.04] hover:border-[#C448FA]/20 transition-all cursor-pointer">
                                  <div className="h-12 w-12 rounded-xl bg-slate-100 dark:bg-white/5 flex items-center justify-center text-[#C448FA] group-hover:scale-110 transition-transform">
                                      <panel.icon size={22} />
                                  </div>
                                  <div className="space-y-2">
                                      <h3 className="text-lg font-black italic text-slate-800 dark:text-white uppercase tracking-tighter">{panel.label}</h3>
                                      <p className="text-[9px] font-bold text-slate-700 uppercase italic tracking-widest leading-relaxed">{panel.desc}</p>
                                  </div>
                                  <div className="pt-4 flex items-center gap-2">
                                       <div className="h-1 w-full bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                                           <div className="h-full bg-[#C448FA]" style={{ width: '65%' }} />
                                       </div>
                                       <span className="text-[8px] font-black text-slate-800 uppercase">Configured</span>
                                  </div>
                              </PremiumShell>
                          ))}
                     </div>

                     <PremiumShell className="p-10 space-y-10">
                          <h4 className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">Endpoints de API & Webhooks</h4>
                          <div className="space-y-6">
                               {[
                                   { label: 'OCR Inflow Engine', url: 'https://api.lyntra.ia/v1/ocr-inflow', status: 'Healthy' },
                                   { label: 'Metadatos Webhook', url: 'https://sys.lyntra.os/hooks/gdoc-sync', status: 'Healthy' },
                               ].map((api, i) => (
                                   <div key={i} className="p-6 bg-white dark:bg-black rounded-2xl border border-slate-200 dark:border-white/5 flex items-center justify-between">
                                       <div className="space-y-1">
                                           <div className="text-[10px] font-black text-slate-800 dark:text-white italic uppercase">{api.label}</div>
                                           <div className="text-[8px] font-bold text-slate-700 uppercase tracking-widest flex items-center gap-2">
                                               <code>{api.url}</code>
                                           </div>
                                       </div>
                                       <Badge className="bg-emerald-500/10 text-emerald-500 border-none font-black text-[7px] uppercase px-4 py-2">{api.status}</Badge>
                                   </div>
                               ))}
                          </div>
                     </PremiumShell>
                </main>

                {/* Sidebar Context Info */}
                <aside className="xl:col-span-4 space-y-8">
                     <PremiumShell className="p-10 space-y-10 bg-gradient-to-br from-amber-500/5 to-transparent border-amber-500/10 shadow-amber-500/5">
                         <div className="flex items-center gap-4">
                             <AlertTriangle className="text-amber-500" size={24} />
                             <h4 className="text-[11px] font-black uppercase tracking-widest text-slate-800 dark:text-white italic">Hardening Documental</h4>
                         </div>
                         <div className="space-y-8">
                             <p className="text-[9px] font-bold text-slate-700 uppercase italic tracking-widest leading-relaxed">
                                 Los parámetros críticos de seguridad (Encryption Keys, Vault Access) requieren autorización dual fuera de este panel.
                             </p>
                             <div className="space-y-4">
                                 <Button className="w-full h-12 bg-slate-100 dark:bg-white/5 text-slate-800 dark:text-white text-[9px] font-black uppercase italic tracking-widest rounded-xl border border-slate-200 dark:border-white/5 hover:bg-slate-200 dark:bg-white/10 transition-all">Exportar Configuración</Button>
                                 <Button variant="ghost" className="w-full text-[9px] font-black uppercase text-slate-800 hover:text-slate-800 dark:text-white italic">Ver Registro de Cambios Técnicos</Button>
                             </div>
                         </div>
                     </PremiumShell>
                </aside>
            </div>
        </div>
    );
}
