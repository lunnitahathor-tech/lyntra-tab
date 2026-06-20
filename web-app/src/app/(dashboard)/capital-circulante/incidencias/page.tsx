
"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
    AlertTriangle, ArrowLeft, Plus, Search, Filter,
    ArrowRight, Users, ShieldCheck, CheckCircle2,
    Clock, Download, MessageSquare, AlertCircle,
    FileSearch, ShieldAlert, Activity
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/contexts/ToastContext";
import { useCompany } from "@/contexts/CompanyContext";
import { ChatButton } from "@/components/chat/ChatButton";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { Shell } from "@/shared/components/v2/Shell";

export default function IncidenciasCirculantePage() {
    const router = useRouter();
    const { toast } = useToast();
    const { activeCompanyId, activeCompany } = useCompany();
    const [loading, setLoading] = useState(false);
    const handleBack = () => router.push('/capital-circulante');

    // For now, incidents are managed via CRM/Chat integration
    const incidents: any[] = [];

    return (
        <EnterprisePageTemplate
            title="Incidencias & Disputas"
            description={`${activeCompanyId === 'all' ? 'Consolidación Global' : activeCompany?.name || '...'} · Dispute Resolution & Exception Management`}
            breadcrumb={["Capital Circulante", "Incidencias"]}
            headerMetrics={
                <div className="flex gap-12">
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-[#BC13FE]">Expedientes Abiertos</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">0</div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-emerald-500">Resolución Promedio</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">---</div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-rose-500">Riesgo Legal</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">€0</div>
                    </div>
                </div>
            }
            actions={
                <div className="flex items-center gap-3">
                    <Button
                        variant="ghost"
                        onClick={handleBack}
                        className="h-10 px-4 text-slate-500 hover:text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 rounded-xl flex items-center gap-2 group transition-all"
                    >
                        <ArrowLeft size={16} />
                        <span className="text-[10px] font-black uppercase tracking-widest">Atrás</span>
                    </Button>
                    <Button 
                        onClick={() => toast("Iniciando flujo de reclamación legal...", "success")}
                        className="h-12 px-6 rounded-xl bg-orange-500 text-white text-[10px] font-black uppercase italic tracking-widest hover:bg-orange-600 transition-all shadow-lg shadow-orange-500/20"
                    >
                        <ShieldAlert size={16} className="mr-2" /> Acción Preventiva
                    </Button>
                    <Button 
                        onClick={() => toast("Registrando incidencia en CRM...", "success")}
                        className="h-12 px-8 rounded-xl bg-[#BC13FE] text-white text-[10px] font-black uppercase italic tracking-widest shadow-lg shadow-[#BC13FE]/20 hover:scale-105 transition-all"
                    >
                        <Plus size={16} className="mr-2" /> Nueva Disputa
                    </Button>
                </div>
            }
        >
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-12">
                <div className="xl:col-span-8 space-y-10">
                     <Shell className="p-10 space-y-10">
                        <div className="flex justify-between items-center">
                            <h4 className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase italic">Cola de Excepciones Operativas</h4>
                            <div className="flex items-center gap-4">
                                <Button variant="ghost" className="h-10 text-[9px] font-black uppercase text-slate-500 hover:text-slate-800 dark:text-white border border-slate-200 dark:border-white/5 rounded-xl">
                                    <Filter size={14} className="mr-2" /> Filtrar Por Prioridad
                                </Button>
                            </div>
                        </div>

                        <div className="space-y-6">
                            {incidents.length > 0 ? (
                                incidents.map((inc, i) => (
                                    <motion.div 
                                        key={inc.id} 
                                        initial={{ opacity: 0, x: -10 }} 
                                        animate={{ opacity: 1, x: 0 }} 
                                        transition={{ delay: i * 0.1 }}
                                    >
                                        <div className="p-8 bg-slate-100 dark:bg-white/[0.01] border border-slate-200 dark:border-white/5 rounded-[2.5rem] group hover:bg-slate-200 dark:hover:bg-white/[0.03] transition-all flex items-center justify-between">
                                            <div className="flex items-center gap-8">
                                                <div className={cn(
                                                    "h-14 w-14 rounded-[1.2rem] flex items-center justify-center border",
                                                    inc.priority === 'Critical' ? "bg-rose-500/5 border-rose-500/10 text-rose-500" :
                                                    inc.priority === 'High' ? "bg-amber-500/5 border-amber-500/10 text-amber-500" : "bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 text-slate-500"
                                                )}>
                                                    {inc.priority === 'Critical' ? <ShieldAlert size={24} /> : <AlertCircle size={24} />}
                                                </div>
                                                <div>
                                                    <div className="text-[11px] font-black italic text-slate-800 dark:text-white uppercase tracking-tighter group-hover:text-[#BC13FE] transition-colors">{inc.subject}</div>
                                                    <div className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">{inc.client} | {inc.id}</div>
                                                    <Badge className="mt-2 bg-white dark:bg-white/5 text-[7px] font-black uppercase text-slate-500 border border-slate-200 dark:border-white/10 px-3 py-1 rounded-lg">{inc.type}</Badge>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-8">
                                                 <div className="text-right">
                                                     <div className="text-[10px] font-black italic text-[#BC13FE] uppercase">{inc.status}</div>
                                                     <div className="text-[8px] font-bold text-slate-500 uppercase">{inc.date}</div>
                                                 </div>
                                                 <Button variant="ghost" size="icon" className="h-12 w-12 bg-white dark:bg-white/5 rounded-xl hover:text-slate-800 dark:text-white shadow-sm border border-slate-200 dark:border-white/5 transition-all">
                                                     <ArrowRight size={18} />
                                                 </Button>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))
                            ) : (
                                <div className="py-24 text-center opacity-30 flex flex-col items-center gap-6">
                                    <ShieldCheck size={64} strokeWidth={1} className="text-slate-400" />
                                    <div className="space-y-2">
                                        <h3 className="text-xl font-black uppercase tracking-[0.2em]">Paz Operativa</h3>
                                        <p className="text-[10px] font-bold uppercase tracking-widest italic max-w-sm mx-auto leading-relaxed">
                                            No se han detectado disputas o incidencias críticas abiertas en el perímetro actual.
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                     </Shell>
                </div>

                <div className="xl:col-span-4 space-y-10">
                    <Shell className="p-10 space-y-8 bg-gradient-to-br from-indigo-500/5 to-transparent border-indigo-500/10">
                         <div className="flex items-center gap-4">
                             <MessageSquare className="text-indigo-500" size={28} />
                             <h5 className="text-[13px] font-black uppercase tracking-widest text-slate-800 dark:text-white italic text-indigo-500">Conciliación Activa</h5>
                         </div>
                         <div className="space-y-6">
                             <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest leading-relaxed italic">
                                 Utilice el sistema de chat integrado para resolver discrepancias de facturación directamente con los gestores de cuenta.
                             </p>
                             <Button className="w-full h-14 bg-white dark:bg-white/5 text-slate-800 dark:text-white text-[10px] font-black uppercase italic tracking-widest rounded-xl hover:scale-105 transition-all border border-slate-200 dark:border-white/5">
                                Abrir Centro de Mensajes
                             </Button>
                         </div>
                    </Shell>

                    <Shell className="p-10 space-y-8">
                         <div className="flex items-center gap-4">
                             <Activity className="text-slate-500" size={20} />
                             <h5 className="text-[11px] font-black uppercase tracking-widest text-slate-800 dark:text-white italic">Últimas Intervenciones</h5>
                         </div>
                         <div className="space-y-4">
                            <div className="py-12 text-center opacity-20">
                                <p className="text-[8px] font-black uppercase tracking-[0.2em]">Sin actividad reciente</p>
                            </div>
                         </div>
                    </Shell>
                </div>
            </div>
        </EnterprisePageTemplate>
    );
}

