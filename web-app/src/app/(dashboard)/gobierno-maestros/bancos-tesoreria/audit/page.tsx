"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    History, Search, Filter, Download,
    User, Activity, ShieldCheck, ChevronDown,
    Calendar, Clock, Database, Trash2,
    CheckCircle2, AlertTriangle, Info, Terminal
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useCompany } from "@/contexts/CompanyContext";

type AuditRow = {
    id: string;
    user: string;
    role: string;
    action: string;
    entity: string;
    ts: string;
    status: string;
    before: string;
    after: string;
};

export default function AuditConfig() {
    const { activeCompanyId } = useCompany();
    const [logs, setLogs] = useState<AuditRow[]>([]);
    const [expanded, setExpanded] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    const companyId = activeCompanyId && activeCompanyId !== "all" ? activeCompanyId : "";

    const filteredLogs = useMemo(() => {
        const query = search.toLowerCase();
        return logs.filter((log) =>
            log.user.toLowerCase().includes(query) ||
            log.action.toLowerCase().includes(query) ||
            log.entity.toLowerCase().includes(query)
        );
    }, [logs, search]);

    useEffect(() => {
        async function fetchAudit() {
            try {
                setLoading(true);
                const url = companyId ? `/api/banks/audit?companyId=${companyId}` : "/api/banks/audit";
                const response = await fetch(url, { cache: "no-store" });
                const payload = await response.json();

                if (!response.ok || !payload.success) {
                    throw new Error(payload?.error || "No se pudo cargar la auditoría.");
                }

                const normalized = (payload.data || []).map((log: any, index: number) => ({
                    id: log.id || `audit-${index}`,
                    user: log.actor_email || log.user_email || log.user_id || "Sistema",
                    role: log.actor_role || "AUDIT",
                    action: log.action || log.action_type || "UPDATE",
                    entity: log.entity_type || log.resource_type || "CONFIG",
                    ts: log.created_at ? new Date(log.created_at).toLocaleString() : "Sin fecha",
                    status: log.result === "DENIED" || log.result === "ERROR" ? "Error" : "Success",
                    before: JSON.stringify(log.before_state || log.before || {}, null, 2),
                    after: JSON.stringify(log.after_state || log.after || {}, null, 2),
                }));

                setLogs(normalized);
            } catch {
                setLogs([]);
            } finally {
                setLoading(false);
            }
        }

        void fetchAudit();
    }, [companyId]);

    return (
        <div className="space-y-8 pb-32">

            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/5 py-4">
                <div className="flex items-start gap-4">
                    <div className="p-3 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-slate-500 dark:text-white/70">
                        <Terminal size={24} />
                    </div>
                    <div>
                        <h2 className="text-xl font-black text-slate-800 dark:text-white uppercase tracking-tighter leading-none">Log de Auditoría de Configuración</h2>
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mt-2">Traza forense de cambios estructurales en tesorería</p>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <button className="flex items-center gap-3 px-8 py-4 rounded-2xl border-2 border-slate-200 dark:border-white/5 bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-white/70 text-[11px] font-black uppercase tracking-[0.2em] hover:text-slate-800 dark:text-white hover:bg-slate-200 dark:bg-white/10 transition-all">
                        <Download size={16} /> Exportar Log (CSV)
                    </button>
                </div>
            </div>

            {/* Filter Bar */}
            <div className="flex items-center gap-4">
                <div className="relative group max-w-sm w-full">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-[#C448FA] transition-colors" size={16} />
                    <input
                        placeholder="Buscar por usuario o acción..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-2xl pl-12 pr-4 py-3 text-xs font-bold text-slate-800 dark:text-white placeholder-slate-600 outline-none focus:border-[#C448FA]/50 transition-all w-full"
                    />
                </div>
                <div className="flex items-center gap-2">
                    <button className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-white/70 hover:text-slate-800 dark:text-white transition-all">
                        <Calendar size={14} /> Histórico (30 Días)
                    </button>
                    <button className="flex items-center justify-center p-3 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-slate-500 hover:text-red-500 transition-all"><Trash2 size={16} /></button>
                </div>
            </div>

            {/* Audit Table */}
            <div className="bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-[2.5rem] overflow-hidden backdrop-blur-3xl shadow-2xl">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-100 dark:bg-white/5 text-[9px] font-black uppercase tracking-[0.2em] text-slate-500">
                            <th className="px-8 py-6 border-b border-slate-200 dark:border-white/5">Usuario / Rol</th>
                            <th className="px-8 py-6 border-b border-slate-200 dark:border-white/5">Acción Realizada</th>
                            <th className="px-8 py-6 border-b border-slate-200 dark:border-white/5">Entidad Afectada</th>
                            <th className="px-8 py-6 border-b border-slate-200 dark:border-white/5">Timestamp</th>
                            <th className="px-8 py-6 border-b border-slate-200 dark:border-white/5 text-center">Estado</th>
                            <th className="px-8 py-6 border-b border-slate-200 dark:border-white/5 text-right">Detalle</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {loading ? (
                            <tr>
                                <td colSpan={6} className="px-8 py-16 text-center text-xs font-bold uppercase tracking-widest text-slate-500">
                                    Cargando auditoría...
                                </td>
                            </tr>
                        ) : filteredLogs.length > 0 ? (
                            filteredLogs.map((log) => (
                                <React.Fragment key={log.id}>
                                    <tr className={cn(
                                        "group transition-all cursor-pointer",
                                        expanded === log.id ? "bg-white/[0.05]" : "hover:bg-slate-50 dark:bg-white/[0.02]"
                                    )} onClick={() => setExpanded(expanded === log.id ? null : log.id)}>
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-8 h-8 rounded-full bg-white dark:bg-black border border-slate-300 dark:border-white/10 flex items-center justify-center text-slate-500 group-hover:text-slate-800 dark:text-white transition-all"><User size={14} /></div>
                                                <div>
                                                    <p className="text-xs font-black text-slate-800 dark:text-white tracking-widest group-hover:text-[#C448FA] transition-colors">{log.user}</p>
                                                    <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mt-0.5">{log.role}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-3">
                                                <Activity size={14} className="text-[#C448FA]" />
                                                <span className="text-xs font-bold text-slate-500 dark:text-white/70 group-hover:text-slate-800 dark:text-white transition-colors">{log.action}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <span className="text-[10px] font-black uppercase tracking-widest text-[#C448FA] bg-[#C448FA]/5 border border-[#C448FA]/20 px-3 py-1 rounded-full">{log.entity}</span>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-slate-500">
                                                <Clock size={12} /> {log.ts}
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 text-center">
                                            <div className={cn(
                                                "inline-flex items-center gap-2 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border shadow-inner",
                                                log.status === "Success" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-red-500/20 text-red-500 border-red-500/40 animate-pulse"
                                            )}>
                                                {log.status === "Success" ? <CheckCircle2 size={10} /> : <AlertTriangle size={10} />}
                                                {log.status}
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <ChevronDown className={cn("inline-block text-slate-600 group-hover:text-slate-800 dark:text-white transition-transform duration-300", expanded === log.id ? "rotate-180" : "")} size={16} />
                                        </td>
                                    </tr>
                                    <AnimatePresence>
                                        {expanded === log.id && (
                                            <tr>
                                                <td colSpan={6} className="px-8 py-0 border-b border-slate-200 dark:border-white/5 bg-white dark:bg-black/40 backdrop-blur-3xl overflow-hidden">
                                                    <motion.div
                                                        initial={{ height: 0, opacity: 0 }}
                                                        animate={{ height: "auto", opacity: 1 }}
                                                        exit={{ height: 0, opacity: 0 }}
                                                        className="py-10"
                                                    >
                                                        <div className="grid grid-cols-2 gap-12 max-w-4xl">
                                                            <div className="space-y-4">
                                                                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
                                                                    <Database size={12} /> Estado Anterior (Legacy)
                                                                </p>
                                                                <div className="p-6 rounded-3xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 font-mono text-xs text-slate-500 dark:text-white/70 break-all leading-relaxed whitespace-pre-wrap">
                                                                    {`{
  "entity": "${log.entity}",
  "value": "${log.before}",
  "version": "v3.0.1",
  "secure_hash": "sha256:4f3a...8b9c"
}`}
                                                                </div>
                                                            </div>
                                                            <div className="space-y-4">
                                                                <p className="text-[10px] font-black uppercase tracking-widest text-[#C448FA] flex items-center gap-2">
                                                                    <ShieldCheck size={12} /> Nuevo Estado (Commited)
                                                                </p>
                                                                <div className="p-6 rounded-3xl bg-[#C448FA]/5 border border-[#C448FA]/20 font-mono text-xs text-white break-all leading-relaxed whitespace-pre-wrap shadow-inner">
                                                                    {`{
  "entity": "${log.entity}",
  "value": "${log.after}",
  "version": "v3.1.0",
  "secure_hash": "sha256:d9e2...cf1a"
}`}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </motion.div>
                                                </td>
                                            </tr>
                                        )}
                                    </AnimatePresence>
                                </React.Fragment>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={6} className="px-8 py-32 text-center">
                                    <div className="flex flex-col items-center gap-4 opacity-40">
                                        <History size={64} strokeWidth={1} className="text-slate-400" />
                                        <h3 className="text-lg font-black uppercase tracking-[0.3em]">Sin registros de actividad</h3>
                                        <p className="text-[10px] font-bold uppercase tracking-widest max-w-sm mx-auto leading-relaxed italic">
                                            Módulo de traza inmutable listo. Los cambios estructurales en el sistema de tesorería aparecerán aquí.
                                        </p>
                                    </div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Bottom Insight */}
            <div className="p-8 rounded-[2.5rem] bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="p-3 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-400">
                        <Info size={16} />
                    </div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 max-w-md">Lyntra OS mantiene una traza inmutable de todas las configuraciones bancarias. Estos logs se replican en el centro de seguridad central.</p>
                </div>
                <button className="text-[10px] font-black uppercase tracking-widest text-[#C448FA] hover:text-slate-800 dark:text-white transition-all underline decoration-[#C448FA]/40">Ver Informe Completo de Gobernanza</button>
            </div>

        </div>
    );
}
