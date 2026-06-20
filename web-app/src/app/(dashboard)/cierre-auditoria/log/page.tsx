
"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
    History, ArrowLeft, Download, Search, 
    Calendar, User, Lock, Activity, RefreshCcw, 
    Filter, Clock7, ArrowUpRight
} from "lucide-react";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { Button } from "@/components/ui/button";
import { Shell } from "@/shared/components/v2/Shell";
import { useToast } from "@/contexts/ToastContext";
import { cn } from "@/lib/utils";
import { useCompany } from "@/contexts/CompanyContext";

export default function BitacoraLogPage() {
    const router = useRouter();
    const { toast } = useToast();
    const { activeCompanyId, activeCompany } = useCompany();
    const [items, setItems] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const loadData = async () => {
        setLoading(true);
        try {
            const query = activeCompanyId && activeCompanyId !== 'all' ? `?company_id=${activeCompanyId}&limit=10` : '?limit=10';
            const res = await fetch(`/api/operativa/audit${query}`);
            const result = await res.json();
            if (result.success) {
                setItems(result.data || []);
            }
        } catch (err) {
            console.error("Error loading audit logs:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, [activeCompanyId]);

    return (
        <EnterprisePageTemplate
            title="Bitácora Operativa"
            description={`Historial Completo de Acciones · ${activeCompany?.name || 'Lyntra OS'}`}
            breadcrumb={["Cierre & Auditoría", "Bitácora Operativa"]}
            headerMetrics={
                <div className="flex gap-12">
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-[#00FFCC]">Eventos Cargados</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase uppercase">
                            {loading ? "..." : items.length}
                        </div>
                    </div>
                </div>
            }
            actions={
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => router.push('/cierre-auditoria')}
                        style={{
                            height: 40, padding: "0 16px", borderRadius: 10,
                            background: "var(--bg-surface2)", border: "0.5px solid var(--border-normal)",
                            display: "flex", alignItems: "center", gap: 8, cursor: "pointer",
                            fontFamily: "var(--font-mono)", fontSize: 9, fontWeight: 800,
                            textTransform: "uppercase", color: "var(--foreground)"
                        }}
                    >
                        <ArrowLeft size={14} /> Atrás
                    </button>
                    <Button onClick={() => loadData()} className="h-12 px-8 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-800 dark:text-white text-[10px] font-black uppercase italic tracking-[0.2em] hover:scale-105 transition-all flex items-center gap-3">
                        <RefreshCcw size={16} /> Refrescar
                    </Button>
                </div>
            }
        >
            <Shell className="p-10 space-y-10">
                <div className="flex justify-between items-center bg-slate-50 dark:bg-white/[0.02] p-8 rounded-[2rem] border border-slate-200 dark:border-white/5 gap-20">
                    <div className="flex-1 space-y-4">
                        <div className="flex items-center gap-3">
                            <Clock7 size={18} className="text-[#00FFCC]" />
                            <h4 className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase italic">Análisis Chronos de Eventos</h4>
                        </div>
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-loose">
                            Visualización de la secuencia de acciones inmutables registradas en el sistema. <span className="text-[#00FFCC]">Cumplimiento normativo GRC 100%.</span>
                        </p>
                    </div>
                </div>

                <div className="space-y-4">
                    {loading ? (
                        Array.from({ length: 4 }).map((_, i) => (
                            <div key={i} className="h-20 bg-slate-100 dark:bg-white/5 rounded-[2.5rem] animate-pulse" />
                        ))
                    ) : items.length > 0 ? (
                        items.map((log, i) => (
                            <div key={log.id} className="grid grid-cols-[1.5fr_3fr_1.5fr_1fr_0.5fr] items-center gap-10 p-8 bg-white dark:bg-white/[0.01] border border-slate-200 dark:border-white/5 rounded-[2.5rem] group hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-all relative overflow-hidden group">
                               <div className={cn(
                                   "absolute left-0 top-0 bottom-0 w-1",
                                   log.status === 'ERROR' ? "bg-red-500" :
                                   log.status === 'DENIED' ? "bg-amber-500" : "bg-emerald-500"
                               )} />
                               
                                <div className="flex items-center gap-4">
                                    <div className={cn(
                                        "h-12 w-12 rounded-2xl flex items-center justify-center border",
                                        log.status === 'ERROR' ? "bg-red-500/5 border-red-500/10 text-red-500" :
                                        log.status === 'DENIED' ? "bg-amber-500/5 border-amber-500/10 text-amber-500" :
                                        "bg-emerald-500/5 border-emerald-500/10 text-emerald-500"
                                    )}>
                                        <Activity size={20} />
                                    </div>
                                    <div className="space-y-0.5">
                                        <div className="text-[11px] font-black italic text-slate-800 dark:text-white uppercase tracking-tighter group-hover:text-[#BC13FE] transition-colors">{log.action || 'ACTION'}</div>
                                        <div className="text-[8px] font-bold text-slate-500 uppercase tracking-widest italic">{log.resource_type || 'RESOURCE'}</div>
                                    </div>
                                </div>

                                <div className="text-[10px] font-medium text-slate-600 dark:text-slate-400 leading-relaxed uppercase tracking-tight line-clamp-2">
                                    {log.details || log.description || 'No detail available'}
                                </div>

                                <div className="flex flex-col gap-0.5">
                                    <div className="text-[10px] font-black italic text-slate-800 dark:text-white uppercase tracking-tighter">{log.user_id?.slice(0,8) || 'SYSTEM'}</div>
                                    <div className="text-[8px] font-bold text-[#BC13FE] uppercase tracking-widest">{log.status}</div>
                                </div>

                                <div className="text-[10px] font-black text-slate-800 dark:text-white uppercase tracking-tighter italic">
                                    {new Date(log.timestamp).toLocaleTimeString()}
                                </div>

                                <div className="flex justify-end">
                                    <Button variant="ghost" size="icon" className="h-10 w-10 text-slate-400 group-hover:text-white transition-colors">
                                        <ArrowUpRight size={18} />
                                    </Button>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="p-20 text-center text-[10px] font-black uppercase tracking-[0.2em] italic text-slate-400">
                            No hay eventos registrados para este criterio
                        </div>
                    )}
                </div>
            </Shell>
        </EnterprisePageTemplate>
    );
}
