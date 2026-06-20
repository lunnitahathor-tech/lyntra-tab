"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
    History,
    Search,
    Download,
    User,
    Clock,
    ArrowRight,
    Tag,
    ChevronLeft,
    ChevronRight,
    Eye
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCompany } from "@/contexts/CompanyContext";

type AuditRow = {
    id: string;
    created_at: string;
    user_name: string | null;
    action: string | null;
    section: string | null;
    before_value: string | null;
    after_value: string | null;
};

function compactPayload(value: string | null) {
    if (!value) return "Sin detalle";
    try {
        const parsed = JSON.parse(value);
        if (typeof parsed === "object" && parsed !== null) {
            return Object.entries(parsed)
                .slice(0, 2)
                .map(([key, val]) => `${key}: ${String(val)}`)
                .join(" · ");
        }
    } catch {
        return value;
    }
    return value;
}

export default function CashFlowAudit() {
    const { activeCompanyId } = useCompany();
    const [logs, setLogs] = useState<AuditRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [activeSection, setActiveSection] = useState("TODOS");

    useEffect(() => {
        async function loadAudit() {
            if (!activeCompanyId || activeCompanyId === "all") {
                setLogs([]);
                setLoading(false);
                return;
            }

            setLoading(true);
            try {
                const res = await fetch(`/api/cashflow-config?entity=audit&companyId=${activeCompanyId}`);
                const json = await res.json();
                setLogs(Array.isArray(json?.data) ? json.data : []);
            } catch (error) {
                console.error("[cashflow/audit] loadAudit", error);
                setLogs([]);
            } finally {
                setLoading(false);
            }
        }

        void loadAudit();
    }, [activeCompanyId]);

    const sections = useMemo(() => {
        const dynamic = Array.from(new Set(logs.map((log) => (log.section || "").toUpperCase()).filter(Boolean)));
        return ["TODOS", ...dynamic];
    }, [logs]);

    const filteredLogs = useMemo(() => {
        return logs.filter((log) => {
            const matchesSection = activeSection === "TODOS" || (log.section || "").toUpperCase() === activeSection;
            const haystack = `${log.user_name || ""} ${log.section || ""} ${log.action || ""}`.toUpperCase();
            const matchesSearch = !search.trim() || haystack.includes(search.trim().toUpperCase());
            return matchesSection && matchesSearch;
        });
    }, [logs, activeSection, search]);

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            <header className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-black uppercase tracking-tighter italic text-slate-800 dark:text-white flex items-center gap-3">
                        Registro de Auditoría
                        <span className="text-[10px] h-5 px-2 rounded-md bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-slate-500 dark:text-white/40 flex items-center font-black not-italic tracking-widest whitespace-nowrap">
                            <History className="h-3 w-3 mr-1" /> SOLO LECTURA
                        </span>
                    </h2>
                    <p className="text-[10px] font-bold text-slate-500 dark:text-white/40 uppercase tracking-widest">Trazabilidad completa de cambios estructurales y políticas</p>
                </div>
                <div className="flex gap-2">
                    <Button variant="ghost" disabled={filteredLogs.length === 0} className="rounded-2xl border border-slate-200 dark:border-white/5 hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 text-[10px] font-black uppercase tracking-widest text-slate-700 dark:text-white/60">
                        <Download className="h-4 w-4 mr-2" /> Exportar CSV
                    </Button>
                </div>
            </header>

            <div className="rounded-[2.5rem] bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 overflow-hidden shadow-2xl backdrop-blur-md">
                <div className="p-6 border-b border-slate-200 dark:border-white/5 flex flex-col md:flex-row gap-4 items-center justify-between">
                    <div className="relative w-full md:w-96">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 dark:text-white/20" />
                        <Input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="FILTRAR POR USUARIO O SECCIÓN..."
                            className="pl-12 h-11 rounded-xl bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/5 text-[10px] font-black uppercase tracking-widest focus:border-[#C448FA]/50"
                        />
                    </div>
                    <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 md:pb-0">
                        {sections.map((section) => (
                            <button key={section} onClick={() => setActiveSection(section)} className={cn(
                                "px-4 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all",
                                section === activeSection ? "bg-[#C448FA] text-white" : "bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-white/30 hover:bg-slate-200 dark:hover:bg-white/10"
                            )}>
                                {section}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-slate-200 dark:border-white/5 bg-white/[0.01]">
                                <th className="px-8 py-5 text-[10px] font-black text-slate-500 dark:text-white/20 uppercase tracking-[0.2em]">Fecha</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-500 dark:text-white/20 uppercase tracking-[0.2em]">Usuario</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-500 dark:text-white/20 uppercase tracking-[0.2em]">Acción</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-500 dark:text-white/20 uppercase tracking-[0.2em]">Sección</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-500 dark:text-white/20 uppercase tracking-[0.2em]">Antes / Después</th>
                                <th className="px-8 py-5 text-right"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/[0.03]">
                            {filteredLogs.length > 0 ? (
                                filteredLogs.map((log) => {
                                    const initials = (log.user_name || "SYS").split(" ").map((n) => n[0]).join("").slice(0, 2);
                                    const action = (log.action || "UPDATE").toUpperCase();
                                    return (
                                        <tr key={log.id} className="group hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors">
                                            <td className="px-8 py-5 whitespace-nowrap">
                                                <div className="flex items-center gap-3">
                                                    <Clock className="h-3.5 w-3.5 text-slate-500 dark:text-white/20" />
                                                    <span className="text-[10px] font-bold text-slate-700 dark:text-white/60">{new Date(log.created_at).toLocaleString()}</span>
                                                </div>
                                            </td>
                                            <td className="px-8 py-5 whitespace-nowrap">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-8 w-8 rounded-lg bg-slate-100 dark:bg-white/5 flex items-center justify-center text-[10px] font-black text-[#C448FA]">
                                                        {initials}
                                                    </div>
                                                    <span className="text-[10px] font-black text-slate-800 dark:text-white">{log.user_name || "Sistema"}</span>
                                                </div>
                                            </td>
                                            <td className="px-8 py-5 whitespace-nowrap">
                                                <span className={cn(
                                                    "text-[8px] font-black uppercase tracking-widest px-2 py-1 rounded-md",
                                                    action === "UPDATE" ? "bg-blue-500/10 text-blue-400" :
                                                        action === "CREATE" ? "bg-emerald-500/10 text-emerald-400" :
                                                            action === "DELETE" ? "bg-rose-500/10 text-rose-400" :
                                                                "bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-white/60"
                                                )}>
                                                    {action}
                                                </span>
                                            </td>
                                            <td className="px-8 py-5 whitespace-nowrap">
                                                <div className="flex items-center gap-2">
                                                    <Tag className="h-3 w-3 text-slate-500 dark:text-white/20" />
                                                    <span className="text-[10px] font-bold text-slate-700 dark:text-white/60 uppercase">{log.section || "General"}</span>
                                                </div>
                                            </td>
                                            <td className="px-8 py-5">
                                                <div className="flex items-center gap-3 max-w-xs">
                                                    <span className="text-[9px] font-medium text-slate-500 dark:text-white/20 truncate">{compactPayload(log.before_value)}</span>
                                                    <ArrowRight className="h-3 w-3 text-slate-500 dark:text-white/10 shrink-0" />
                                                    <span className="text-[9px] font-bold text-slate-700 dark:text-white/80 truncate">{compactPayload(log.after_value)}</span>
                                                </div>
                                            </td>
                                            <td className="px-8 py-5 text-right">
                                                <Button variant="ghost" size="icon" disabled className="h-8 w-8 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5">
                                                    <Eye className="h-4 w-4 text-slate-500 dark:text-white/40" />
                                                </Button>
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan={6} className="px-8 py-32 text-center text-slate-400">
                                        <div className="flex flex-col items-center gap-4 opacity-40">
                                            <History size={64} strokeWidth={1} />
                                            <h3 className="text-lg font-black uppercase tracking-[0.3em]">{loading ? "Cargando auditoría" : "Sin registros de actividad"}</h3>
                                            <p className="text-[10px] font-bold uppercase tracking-widest max-w-sm mx-auto leading-relaxed italic">
                                                {loading ? "Consultando los eventos reales de configuración." : "No hay eventos reales registrados todavía para la empresa activa."}
                                            </p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="p-6 bg-white/[0.01] border-t border-slate-200 dark:border-white/5 flex items-center justify-between">
                    <span className="text-[10px] font-black text-slate-500 dark:text-white/20 uppercase tracking-widest leading-none">
                        Mostrando {filteredLogs.length} de {logs.length} registros
                    </span>
                    <div className="flex items-center gap-2">
                        <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl border border-slate-200 dark:border-white/5 hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5" disabled>
                            <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl border border-slate-200 dark:border-white/5 hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5" disabled>
                            <ChevronRight className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
