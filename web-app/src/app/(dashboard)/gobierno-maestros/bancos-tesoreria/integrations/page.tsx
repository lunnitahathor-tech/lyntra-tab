"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    PlugZap, Database, FileSpreadsheet, Key,
    RefreshCw, CheckCircle2, AlertCircle, ChevronRight,
    Search, Activity, Zap, Globe, Info, Download,
    Upload, Settings2, ShieldCheck, Cpu
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useCompany } from "@/contexts/CompanyContext";

type IntegrationRow = {
    id: string;
    account: string;
    provider: string;
    method: string;
    status: string;
    lastSync: string;
    autoSync: boolean;
};

export default function IntegrationsConfig() {
    const { activeCompanyId } = useCompany();
    const [integrations, setIntegrations] = useState<IntegrationRow[]>([]);
    const [loading, setLoading] = useState(true);

    const companyId = activeCompanyId && activeCompanyId !== "all" ? activeCompanyId : "";

    useEffect(() => {
        async function fetchConnections() {
            if (!companyId) {
                setIntegrations([]);
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                const response = await fetch(`/api/banks/connections?company_id=${companyId}`, { cache: "no-store" });
                const payload = await response.json();

                if (!response.ok || !payload.success) {
                    throw new Error(payload?.error || "No se pudieron cargar las integraciones.");
                }

                const normalized = (payload.data || []).map((connection: any) => ({
                    id: connection.id,
                    account: connection.friendly_name || connection.institution_name || "Conexión bancaria",
                    provider: connection.provider || "BANKING",
                    method: connection.provider || "Direct API",
                    status: connection.status || "Pending",
                    lastSync: connection.updated_at ? new Date(connection.updated_at).toLocaleDateString() : "Sin sincronía",
                    autoSync: connection.status === "ACTIVE",
                }));

                setIntegrations(normalized);
            } catch {
                setIntegrations([]);
            } finally {
                setLoading(false);
            }
        }

        void fetchConnections();
    }, [companyId]);

    return (
        <div className="space-y-10 pb-32">

            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/5 py-4">
                <div className="flex items-start gap-4">
                    <div className="p-3 rounded-2xl bg-[#C448FA]/10 border border-[#C448FA]/20 text-[#C448FA] shadow-lg shadow-sm dark:shadow-[#C448FA]/10">
                        <PlugZap size={24} />
                    </div>
                    <div>
                        <h2 className="text-xl font-black text-slate-800 dark:text-white uppercase tracking-tighter">Motor de Integraciones Bancarias</h2>
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mt-1">Conectividad multicanal y sincronización master de datos</p>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <button className="flex items-center gap-3 px-8 py-4 rounded-2xl border-2 border-slate-200 dark:border-white/5 bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-white/70 text-[11px] font-black uppercase tracking-[0.2em] hover:text-slate-800 dark:text-white hover:bg-slate-200 dark:bg-white/10 transition-all">
                        <Download size={16} /> Ver Catálogo PSD2
                    </button>
                    <button className="flex items-center gap-3 px-8 py-4 rounded-2xl bg-[#C448FA] hover:bg-[#b040e0] text-white text-[11px] font-black uppercase tracking-[0.2em] transition-all shadow-xl shadow-sm dark:shadow-[#C448FA]/20 active:scale-95">
                        <Plus size={18} /> Nueva Conexión API
                    </button>
                </div>
            </div>

            {/* Integration Grid */}
            <div className={cn(
                "grid gap-8",
                integrations.length > 0 ? "grid-cols-2" : "grid-cols-1"
            )}>
                {loading ? (
                    <div className="py-20 text-center bg-white/[0.02] border border-white/5 rounded-[2.5rem] backdrop-blur-3xl">
                        <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-50">Cargando integraciones...</p>
                    </div>
                ) : integrations.length > 0 ? (
                    integrations.map((int, i) => (
                        <motion.div
                            key={int.id}
                            whileHover={{ scale: 1.01 }}
                            className="p-8 rounded-[2.5rem] bg-white/[0.03] border border-slate-300 dark:border-white/10 backdrop-blur-3xl shadow-2xl relative overflow-hidden group hover:border-[#C448FA]/30 transition-all"
                        >
                            <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none group-hover:opacity-10 transition-opacity">
                                <Cpu size={120} />
                            </div>

                            <div className="flex items-start justify-between mb-8">
                                <div className="flex items-center gap-4">
                                    <div className={cn(
                                        "p-4 rounded-2xl shadow-xl ring-4 ring-white/5 border border-slate-300 dark:border-white/10",
                                        int.method === "PSD2 Open Banking" ? "bg-blue-600/10 text-blue-400" :
                                            int.method === "Direct API" ? "bg-[#C448FA]/10 text-[#C448FA]" :
                                                "bg-slate-500/10 text-slate-400"
                                    )}>
                                        {int.method.includes("API") ? <Zap size={24} /> : int.method.includes("PSD2") ? <PlugZap size={24} /> : <FileSpreadsheet size={24} />}
                                    </div>
                                    <div className="space-y-1">
                                        <h3 className="text-lg font-black text-slate-800 dark:text-white uppercase tracking-tighter leading-none">{int.account}</h3>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">{int.provider}</p>
                                    </div>
                                </div>
                                <div className={cn(
                                    "flex items-center gap-3 px-4 py-2 rounded-full border text-[10px] font-black uppercase tracking-widest",
                                    int.status === "Active" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" :
                                        int.status === "Pending" ? "bg-amber-500/10 text-amber-400 border-amber-500/20 animate-pulse" :
                                            "bg-slate-100 dark:bg-white/5 text-slate-500 border-slate-300 dark:border-white/10"
                                )}>
                                    {int.status} <div className={cn("w-1.5 h-1.5 rounded-full", int.status === "Active" ? "bg-emerald-500 shadow-sm dark:shadow-[0_0_8px_rgba(16,185,129,1)]" : "bg-slate-600")} />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-4 rounded-2xl bg-white dark:bg-black border border-slate-200 dark:border-white/5 space-y-1">
                                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-500">Protocolo Sincro</p>
                                    <p className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-tighter">{int.method}</p>
                                </div>
                                <div className="p-4 rounded-2xl bg-white dark:bg-black border border-slate-200 dark:border-white/5 space-y-1">
                                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-500">Última Sincronización</p>
                                    <div className="flex items-center gap-2">
                                        <RefreshCw size={12} className="text-[#C448FA] animate-spin-slow" />
                                        <p className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-tighter">{int.lastSync}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center justify-between mt-8 pt-6 border-t border-slate-200 dark:border-white/5">
                                <div className="flex items-center gap-4">
                                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-500">Auto-Sync ON</p>
                                    <button className={cn(
                                        "relative w-10 h-5 rounded-full transition-colors",
                                        int.autoSync ? "bg-[#C448FA]" : "bg-slate-700"
                                    )}>
                                        <div className={cn("absolute top-1 w-3 h-3 rounded-full bg-white transition-all shadow-sm dark:shadow-[0_0_10px_white]", int.autoSync ? "right-1" : "left-1")} />
                                    </button>
                                </div>
                                <div className="flex gap-2">
                                    <button className="p-3 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-slate-500 hover:text-slate-800 dark:text-white transition-all"><Settings2 size={16} /></button>
                                    <button className="p-3 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-slate-500 hover:text-slate-800 dark:text-white transition-all"><Database size={16} /></button>
                                    <button className="p-3 rounded-xl bg-[#C448FA]/5 border border-[#C448FA]/20 text-[#C448FA] hover:text-white hover:bg-[#C448FA] transition-all"><Key size={16} /></button>
                                </div>
                            </div>
                        </motion.div>
                    ))
                ) : (
                    <div className="py-20 text-center bg-white/[0.02] border border-white/5 rounded-[2.5rem] backdrop-blur-3xl">
                        <div className="flex flex-col items-center gap-4 opacity-40">
                            <PlugZap size={64} strokeWidth={1} className="text-slate-400" />
                            <h3 className="text-lg font-black uppercase tracking-[0.3em]">Sin conexiones activas</h3>
                            <p className="text-[10px] font-bold uppercase tracking-widest max-w-sm mx-auto leading-relaxed italic">
                                Motor de sincronización bancaria listo para procesar canales PSD2 y EBICS 3.0
                            </p>
                        </div>
                    </div>
                )}
            </div>

            {/* Placeholder / Empty State CTA */}
            <div className="p-12 rounded-[3.5rem] bg-slate-50 dark:bg-white/[0.02] border-2 border-dashed border-slate-200 dark:border-white/5 flex flex-col items-center justify-center text-center group hover:bg-[#C448FA]/5 hover:border-[#C448FA]/20 transition-all cursor-pointer">
                <div className="w-20 h-20 rounded-3xl bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 flex items-center justify-center text-slate-600 group-hover:text-[#C448FA] group-hover:scale-110 transition-all mb-6">
                    <PlugZap size={40} />
                </div>
                <h4 className="text-xl font-black text-slate-800 dark:text-white uppercase tracking-widest">Añadir Nueva Fuente de Datos</h4>
                <p className="text-xs font-medium text-slate-500 mt-2 uppercase tracking-widest leading-relaxed max-w-sm">Conecta con +2.000 bancos a nivel global mediante PSD2 o integra directamente tus sistemas legacy CSV/XLS.</p>
                <button className="mt-8 flex items-center gap-2 text-[11px] font-black uppercase tracking-[.25em] text-[#C448FA] group-hover:translate-x-4 transition-transform">EXPLORAR CONECTORES <ChevronRight size={18} /></button>
            </div>

        </div>
    );
}

const Plus = (props: any) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="M12 5v14" /></svg>
);
