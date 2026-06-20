"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
    ShieldEllipsis,
    ArrowLeft,
    Search,
    Filter,
    ArrowUpRight,
    History,
    Eye,
    Download,
    Lock,
    Users,
    Activity,
    Clock7,
    ShieldCheck,
    AlertTriangle,
    BadgeCheck,
    FileText,
    ExternalLink
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

const auditLogs = [
    { id: 'AUD-001', event: 'Visualización Documento', actor: 'E. Sanchez', target: 'DOC-Santander-24', timestamp: 'Hace 2m', ip: '192.168.1.42', status: 'Success' },
    { id: 'AUD-002', event: 'Cambio Metadato', actor: 'System (AI)', target: 'EXP-901', timestamp: 'Hace 5m', ip: 'internal', status: 'Success' },
    { id: 'AUD-003', event: 'Intento Acceso Fallido', actor: 'Unknown', target: 'SEC-Vault-Legal', timestamp: 'Hace 12m', ip: '45.10.22.102', status: 'Critical' },
    { id: 'AUD-004', event: 'Exportación Masiva', actor: 'J. Doe (Admin)', target: 'Repositorio GDoc', timestamp: 'Hace 1h', ip: '10.0.0.5', status: 'Warning' },
    { id: 'AUD-005', event: 'Purga Lógica', actor: 'System (Retention)', target: 'Archive-2014', timestamp: 'Ayer', ip: 'internal', status: 'Success' },
];

function PremiumShell({ children, className }: { children: React.ReactNode, className?: string }) {
    return (
        <div className={cn("rounded-[2.5rem] border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-white/[0.02] backdrop-blur-3xl overflow-hidden shadow-2xl", className)}>
            {children}
        </div>
    );
}

export default function DocumentalAuditoria() {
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
                            <ShieldEllipsis size={14} /> GRC Immutable Logs & Traceability Shield
                        </div>
                        <h1 className="text-6xl font-black uppercase italic leading-none tracking-tighter text-slate-800 dark:text-white">
                            Auditoría <span className="text-[#C448FA]">Documental</span>
                        </h1>
                        <p className="px-1 text-[11px] font-black uppercase italic tracking-[0.4em] text-slate-500">
                            Immutable Event Ledgers, Access History & Legal Evidence Trace
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap gap-4">
                    <div className="relative group lg:w-96">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-hover:text-[#C448FA] transition-colors" size={18} />
                        <Input 
                            placeholder="FILTRAR POR ACTOR / EVENTO..." 
                            className="h-14 pl-12 bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/5 rounded-2xl text-[10px] font-black italic tracking-widest text-slate-800 dark:text-white focus:border-[#C448FA]/30 transition-all placeholder:text-slate-700"
                        />
                    </div>
                     <Button className="h-14 px-8 bg-slate-100 dark:bg-white/5 rounded-2xl text-[10px] font-black uppercase italic tracking-widest text-slate-500 dark:text-white/70 hover:bg-slate-200 dark:bg-white/10 flex items-center gap-3">
                        <Download size={18} /> Exportar Ledger
                    </Button>
                </div>
            </div>

            {/* Audit Table */}
            <PremiumShell className="p-10 space-y-10">
                 <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="text-[9px] font-black uppercase tracking-widest text-slate-600 italic">
                            <tr className="border-b border-slate-200 dark:border-white/5 text-slate-700">
                                <th className="px-6 pb-6">ID Evento</th>
                                <th className="px-6 pb-6">Tipo Acción</th>
                                <th className="px-6 pb-6">Actor / Identidad</th>
                                <th className="px-6 pb-6">Objetivo (Tag)</th>
                                <th className="px-6 pb-6">Timestamp</th>
                                <th className="px-6 pb-6 text-right">Estado</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {auditLogs.map((log, i) => (
                                <tr key={log.id} className="group hover:bg-white/[0.01] transition-colors">
                                    <td className="px-6 py-7">
                                        <div className="text-[10px] font-black text-slate-500 uppercase italic tracking-tighter">{log.id}</div>
                                    </td>
                                    <td className="px-6 py-7">
                                        <div className="text-[11px] font-black text-slate-800 dark:text-white italic uppercase tracking-widest">{log.event}</div>
                                    </td>
                                    <td className="px-6 py-7">
                                         <div className="flex items-center gap-3">
                                              <div className="h-8 w-8 rounded-lg bg-slate-100 dark:bg-white/5 flex items-center justify-center text-[#C448FA] font-black uppercase text-[8px]">{log.actor.split(' ').map(n=>n[0]).join('')}</div>
                                              <div>
                                                  <div className="text-[10px] font-black text-slate-500 dark:text-white/70 uppercase italic">{log.actor}</div>
                                                  <div className="text-[8px] font-bold text-slate-800 uppercase tracking-widest">{log.ip}</div>
                                              </div>
                                         </div>
                                    </td>
                                    <td className="px-6 py-7">
                                         <div className="flex items-center gap-2 text-[9px] font-black text-[#C448FA] uppercase tracking-widest italic group-hover:translate-x-1 transition-transform">
                                             <FileText size={14} /> {log.target}
                                         </div>
                                    </td>
                                    <td className="px-6 py-7">
                                         <div className="text-[10px] font-black text-slate-500 uppercase italic leading-none">{log.timestamp}</div>
                                    </td>
                                    <td className="px-6 py-7 text-right">
                                         <Badge className={cn(
                                             "font-black text-[7px] uppercase border-none tracking-widest px-3",
                                             log.status === 'Success' ? 'bg-emerald-500/10 text-emerald-500' : 
                                             log.status === 'Critical' ? 'bg-rose-500/10 text-rose-500 shadow-sm dark:shadow-[0_0_15px_rgba(244,63,94,0.1)]' : 'bg-amber-500/10 text-amber-500'
                                         )}>{log.status}</Badge>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                 </div>

                 {/* Integrity Footer */}
                 <div className="pt-10 border-t border-slate-200 dark:border-white/5 flex flex-col md:flex-row justify-between items-center gap-8">
                      <div className="flex items-center gap-4">
                           <BadgeCheck className="text-[#C448FA]" size={24} />
                           <div className="space-y-1">
                               <div className="text-[10px] font-black text-slate-800 dark:text-white uppercase italic tracking-widest">Blockchain Hash Integrity</div>
                               <div className="text-[8px] font-bold text-slate-700 uppercase tracking-widest">Hash de Bloque: 0x4f28...e391 | Verificado en tiempo real</div>
                           </div>
                      </div>
                      <div className="flex gap-4">
                           <Button variant="ghost" className="h-12 px-8 bg-slate-100 dark:bg-white/5 rounded-xl text-[9px] font-black uppercase text-slate-500 hover:text-slate-800 dark:text-white flex items-center gap-3">
                               <History size={16} /> Ver Histórico Completo
                           </Button>
                      </div>
                 </div>
            </PremiumShell>
        </div>
    );
}
