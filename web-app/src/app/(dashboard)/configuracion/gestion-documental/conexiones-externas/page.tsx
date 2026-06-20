"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
    Link2,
    ArrowLeft,
    Cable,
    Search,
    Filter,
    ArrowUpRight,
    TrendingUp,
    ShieldCheck,
    AlertTriangle,
    Database,
    Plus,
    Cloud,
    FolderSync,
    Lock,
    Globe,
    Zap,
    RefreshCw,
    Network
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

const connectors = [
    { id: 'CON-001', name: 'Microsoft SharePoint', type: 'Cloud Storage', status: 'Connected', usage: '640 GB', latency: '42ms', color: 'text-blue-500' },
    { id: 'CON-002', name: 'Amazon S3 (Cold Storage)', type: 'Object Storage', status: 'Connected', usage: '420 GB', latency: '124ms', color: 'text-orange-500' },
    { id: 'CON-003', name: 'Google Drive Enterprise', type: 'Cloud Storage', status: 'Connecting...', usage: '180 GB', latency: '--', color: 'text-emerald-500' },
    { id: 'CON-004', name: 'SFTP Servidores Legado', type: 'Protocol', status: 'Standby', usage: '12 GB', latency: '210ms', color: 'text-slate-400' },
];

function PremiumShell({ children, className }: { children: React.ReactNode, className?: string }) {
    return (
        <div className={cn("rounded-[2.5rem] border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-white/[0.02] backdrop-blur-3xl overflow-hidden shadow-2xl", className)}>
            {children}
        </div>
    );
}

export default function DocumentalConexiones() {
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
                            <Link2 size={14} /> Global Storage Connectors & API Gateways
                        </div>
                        <h1 className="text-6xl font-black uppercase italic leading-none tracking-tighter text-slate-800 dark:text-white">
                            Conexiones <span className="text-[#C448FA]">Externas</span>
                        </h1>
                        <p className="px-1 text-[11px] font-black uppercase italic tracking-[0.4em] text-slate-500">
                            Zero Binary Internal Storage Strategy: Connectors & Sync Hub
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap gap-4">
                     <Button className="h-14 px-10 rounded-[1.5rem] bg-[#C448FA] text-white text-[11px] font-black uppercase italic tracking-[0.2em] shadow-sm dark:shadow-[0_10px_30px_rgba(196,72,250,0.3)] hover:scale-105 transition-all flex items-center gap-3">
                        <Plus size={18} /> Añadir Conector
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-12">
                {/* Connector List */}
                <main className="xl:col-span-8 space-y-10">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                         {connectors.map((con, i) => (
                             <motion.div key={con.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                                 <PremiumShell className="p-10 space-y-8 group hover:border-[#C448FA]/20 transition-all cursor-pointer">
                                     <div className="flex justify-between items-start">
                                         <div className={cn("h-14 w-14 rounded-2xl bg-slate-100 dark:bg-white/5 flex items-center justify-center transition-all group-hover:bg-[#C448FA]/10", con.color)}>
                                              <Cloud size={28} />
                                         </div>
                                         <Badge className={cn(
                                             "font-black text-[7px] uppercase border-none tracking-[0.2em] px-4",
                                             con.status === 'Connected' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-[#C448FA]/10 text-[#C448FA] animate-pulse'
                                         )}>{con.status}</Badge>
                                     </div>

                                     <div className="space-y-1">
                                         <h3 className="text-xl font-black italic text-slate-800 dark:text-white uppercase tracking-tighter group-hover:text-[#C448FA] transition-colors">{con.name}</h3>
                                         <p className="text-[9px] font-black text-slate-700 uppercase tracking-widest italic leading-relaxed">{con.type}</p>
                                     </div>

                                     <div className="pt-8 border-t border-slate-200 dark:border-white/5 flex justify-between items-center">
                                          <div className="space-y-1">
                                               <div className="text-[12px] font-black text-slate-800 dark:text-white italic tracking-tighter">{con.usage}</div>
                                               <div className="text-[7px] font-black text-slate-800 uppercase tracking-widest">Almacenado</div>
                                          </div>
                                          <div className="space-y-1 text-right">
                                               <div className="text-[12px] font-black text-slate-500 italic tracking-tighter">{con.latency}</div>
                                               <div className="text-[7px] font-black text-slate-800 uppercase tracking-widest">Latencia</div>
                                          </div>
                                     </div>

                                     <div className="flex items-center gap-4 pt-4">
                                          <Button variant="ghost" className="h-10 flex-1 bg-slate-100 dark:bg-white/5 rounded-xl text-[8px] font-black uppercase text-slate-500 hover:text-[#C448FA] transition-all">Test Sync</Button>
                                          <Button variant="ghost" size="icon" className="h-10 w-10 text-slate-800 hover:text-slate-800 dark:text-white">
                                              <ArrowUpRight size={18} />
                                          </Button>
                                     </div>
                                 </PremiumShell>
                             </motion.div>
                         ))}
                    </div>
                </main>

                {/* Network Health / Global Metrics */}
                <aside className="xl:col-span-4 space-y-8">
                     <PremiumShell className="p-10 space-y-10 bg-gradient-to-br from-cyan-500/5 to-transparent border-cyan-500/10 shadow-cyan-500/5">
                         <div className="flex items-center gap-4">
                             <Network className="text-cyan-400" size={24} />
                             <h4 className="text-[11px] font-black uppercase tracking-widest text-slate-800 dark:text-white italic">Estado de la Red GDoc</h4>
                         </div>
                         <div className="space-y-10">
                              <div className="space-y-1">
                                  <div className="text-[36px] font-black italic text-slate-800 dark:text-white tracking-tighter leading-none">99.98%</div>
                                  <div className="text-[9px] font-black text-cyan-400 uppercase italic tracking-widest">Uptime Connectors</div>
                              </div>
                              
                              <div className="space-y-6">
                                  <h5 className="text-[9px] font-black text-slate-600 uppercase tracking-widest italic font-bold">Distribución de Carga</h5>
                                  <div className="flex gap-2 h-8">
                                      <div className="bg-blue-500 h-full rounded-l-lg hover:brightness-110 transition-all cursor-crosshair" style={{ width: '50%' }} />
                                      <div className="bg-orange-500 h-full hover:brightness-110 transition-all cursor-crosshair" style={{ width: '30%' }} />
                                      <div className="bg-emerald-500 h-full rounded-r-lg hover:brightness-110 transition-all cursor-crosshair" style={{ width: '20%' }} />
                                  </div>
                              </div>

                              <div className="space-y-4 pt-4">
                                   <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest italic text-slate-500">
                                       <span>Sync proactiva</span>
                                       <span className="text-emerald-500">Live</span>
                                   </div>
                                   <Button className="w-full h-12 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5 text-[9px] font-black uppercase italic text-slate-800 dark:text-white tracking-widest rounded-xl hover:bg-slate-200 dark:bg-white/10 transition-all">Consolidar Metadatos</Button>
                              </div>
                         </div>
                     </PremiumShell>
                </aside>
            </div>
        </div>
    );
}
