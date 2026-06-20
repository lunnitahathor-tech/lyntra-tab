"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { 
    Search, ArrowLeft, Download, Filter, 
    History, ShieldCheck, AlertTriangle, ListFilter,
    FileSearch, Database, Activity, RefreshCcw
} from "lucide-react";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { Button } from "@/components/ui/button";
import { Shell } from "@/shared/components/v2/Shell";
import { useToast } from "@/contexts/ToastContext";
import { cn } from "@/lib/utils";

export default function AuditInternaPage() {
    const router = useRouter();
    const { toast } = useToast();

    const logs = [
        { 
            id: "1", 
            action: "BLOQUEO_MENSUAL", 
            detail: "Cierre de periodo Q1-2026. Libro mayor bloqueado.", 
            user: "Admin System", 
            timestamp: "2026-03-31T23:59:00Z", 
            status: "SUCCESS",
            ip: "10.0.4.122"
        },
        { 
            id: "2", 
            action: "EXPORT_AUDIT_TRIAL", 
            detail: "Generación de traza inmutable para auditoría externa Big4.", 
            user: "Elena G. (CFO)", 
            timestamp: "2026-04-01T09:12:45Z", 
            status: "SUCCESS",
            ip: "192.168.1.45"
        },
        { 
            id: "3", 
            action: "OVERRIDE_RECON", 
            detail: "Fuerza de emparejamiento manual en Caso #8812 - Diferencia €0.02.", 
            user: "Juan R. (Tesorero)", 
            timestamp: "2026-04-03T16:30:11Z", 
            status: "WARNING",
            ip: "192.168.1.12"
        },
        { 
            id: "4", 
            action: "SECURITY_LOG_ACCESS", 
            detail: "Intento de acceso a llaves de API de Swift sin autorización.", 
            user: "Unknown", 
            timestamp: "2026-04-05T10:05:44Z", 
            status: "ALERT",
            ip: "85.22.129.4"
        },
        { 
            id: "5", 
            action: "SYNC_ERP_POST", 
            detail: "Sincronización de asientos contables con SAP S/4HANA consolidada.", 
            user: "Lyntra Sync", 
            timestamp: "2026-04-05T20:45:00Z", 
            status: "SUCCESS",
            ip: "Cloud Engine"
        },
    ];

    return (
        <EnterprisePageTemplate
            title="Auditoría Interna"
            description="Motor de Logging Forense & Control GRC Inmutable"
            breadcrumb={["Cierre & Auditoría", "Auditoría Interna"]}
            headerMetrics={
                <div className="flex gap-12">
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-amber-500">Eventos Hoy</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">1,244</div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-[#00FFCC]">Estado de Red</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">SECURE</div>
                    </div>
                </div>
            }
            actions={
                <div className="flex items-center gap-3">
                    <Button variant="ghost" onClick={() => router.push('/cierre-auditoria')} className="h-10 px-4 rounded-xl flex items-center gap-2 group transition-all">
                        <ArrowLeft size={16} />
                        <span className="text-[10px] font-black uppercase tracking-widest">Atrás</span>
                    </Button>
                    <Button onClick={() => toast("Exportando log de auditoría...", "info")} className="h-12 px-8 rounded-xl bg-[#00FFCC] text-black text-[10px] font-black uppercase italic tracking-[0.2em] shadow-lg shadow-[#00FFCC]/20 hover:scale-105 transition-all flex items-center gap-3">
                        <Download size={16} /> Exportar Log
                    </Button>
                </div>
            }
        >
            <Shell className="p-10 space-y-8">
                <div className="flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <h4 className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">Traceabilidad GFS v2</h4>
                        <div className="flex items-center gap-2 px-3 py-1 bg-amber-500/10 border border-amber-500/20 rounded-full">
                            <ShieldCheck size={10} className="text-amber-500" />
                            <span className="text-[8px] font-black uppercase text-amber-500">Log Inmutable Activo</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl border border-slate-200 dark:border-white/5">
                            <ListFilter size={16} />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl border border-slate-200 dark:border-white/5">
                            <Search size={16} />
                        </Button>
                    </div>
                </div>

                <div className="space-y-4">
                    {logs.map((log, i) => (
                        <div key={log.id} className="grid grid-cols-[1.5fr_3fr_1.5fr_1fr_1fr] items-center gap-6 p-6 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-2xl group hover:bg-slate-100 dark:hover:bg-white/[0.04] transition-all">
                            <div className="flex items-center gap-4">
                                <div className={cn(
                                    "h-10 w-10 rounded-xl flex items-center justify-center border",
                                    log.status === 'SUCCESS' ? "bg-emerald-500/5 border-emerald-500/10 text-emerald-500" :
                                    log.status === 'WARNING' ? "bg-amber-500/5 border-amber-500/10 text-amber-500" :
                                    "bg-red-500/5 border-red-500/10 text-red-500"
                                )}>
                                    <Activity size={18} />
                                </div>
                                <div className="space-y-0.5">
                                    <div className="text-[10px] font-black italic text-slate-800 dark:text-white uppercase tracking-tighter">{log.action}</div>
                                    <div className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">{log.id}</div>
                                </div>
                            </div>

                            <div className="text-[9px] font-medium text-slate-600 dark:text-slate-400 leading-relaxed uppercase tracking-tight">
                                {log.detail}
                            </div>

                            <div className="flex flex-col gap-0.5">
                                <div className="text-[9px] font-black text-slate-800 dark:text-white uppercase tracking-tighter">{log.user}</div>
                                <div className="text-[8px] font-bold text-slate-500 uppercase tracking-widest italic">{log.ip}</div>
                            </div>

                            <div className="text-[9px] font-black text-slate-800 dark:text-white uppercase tracking-tighter">
                                {new Date(log.timestamp).toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' })}
                            </div>

                            <div className="flex justify-end">
                                <span className={cn(
                                    "text-[8px] font-black uppercase tracking-[0.1em] px-3 py-1 rounded-full border",
                                    log.status === 'SUCCESS' ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500" :
                                    log.status === 'WARNING' ? "bg-amber-500/10 border-amber-500/20 text-amber-500" :
                                    "bg-red-500/10 border-red-500/20 text-red-500"
                                )}>
                                    {log.status}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="flex justify-center pt-6">
                    <Button variant="outline" className="h-10 px-8 rounded-xl border border-slate-200 dark:border-white/5 text-[9px] font-black uppercase tracking-widest hover:bg-slate-50 dark:hover:bg-white/5 transition-all">
                        Cargar más registros forenses
                    </Button>
                </div>
            </Shell>
        </EnterprisePageTemplate>
    );
}
