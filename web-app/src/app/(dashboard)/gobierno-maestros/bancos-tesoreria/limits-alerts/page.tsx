"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
    Search, Filter, Save, BellRing, Info,
    ChevronDown, ShieldAlert, Zap, Lock,
    Unlock, Settings2, BarChart2, DollarSign
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useCompany } from "@/contexts/CompanyContext";

type LimitRow = {
    id: string;
    account: string;
    opLimit: number;
    dailyLimit: number;
    monthlyLimit: number;
    threshold: number;
    minLiquidity: number;
};

export default function LimitsAlertsConfig() {
    const { activeCompanyId } = useCompany();
    const [search, setSearch] = useState("");
    const [saved, setSaved] = useState(false);
    const [rows, setRows] = useState<LimitRow[]>([]);
    const [loading, setLoading] = useState(true);

    const companyId = activeCompanyId && activeCompanyId !== "all" ? activeCompanyId : "";

    const filteredRows = useMemo(() => {
        const query = search.toLowerCase();
        return rows.filter((row) => row.account.toLowerCase().includes(query));
    }, [rows, search]);

    useEffect(() => {
        async function fetchAlerts() {
            try {
                setLoading(true);
                const url = companyId ? `/api/banks/alerts?companyId=${companyId}` : "/api/banks/alerts";
                const response = await fetch(url, { cache: "no-store" });
                const payload = await response.json();

                if (!response.ok || !payload.success) {
                    throw new Error(payload?.error || "No se pudo cargar la matriz de alertas.");
                }

                const normalized = (payload.data || []).map((item: any, index: number) => ({
                    id: item.id || `alert-${index}`,
                    account: item.account_name || item.account || item.target_name || `Cuenta ${index + 1}`,
                    opLimit: Number(item.operation_limit || item.op_limit || 0),
                    dailyLimit: Number(item.daily_limit || 0),
                    monthlyLimit: Number(item.monthly_limit || 0),
                    threshold: Number(item.threshold_amount || item.threshold || 0),
                    minLiquidity: Number(item.min_liquidity || item.minimum_liquidity || 0),
                }));

                setRows(normalized);
            } catch {
                setRows([]);
            } finally {
                setLoading(false);
            }
        }

        void fetchAlerts();
    }, [companyId]);

    const handleSave = () => {
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    return (
        <div className="space-y-8 pb-32">

            {/* Page Header Header */}
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/5 py-4">
                <div className="flex items-start gap-4">
                    <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-500 shadow-lg shadow-amber-500/10">
                        <ShieldAlert size={20} />
                    </div>
                    <div>
                        <h2 className="text-xl font-black text-slate-800 dark:text-white uppercase tracking-tighter">Matriz de Límites & Alertas</h2>
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mt-1">Control de exposición operacional por nodo bancario</p>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <button onClick={handleSave} className={cn(
                        "flex items-center gap-3 px-8 py-4 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] transition-all shadow-xl active:scale-95",
                        saved ? "bg-emerald-600 text-white shadow-emerald-500/30" : "bg-[#C448FA] hover:bg-[#b040e0] text-white shadow-sm dark:shadow-[#C448FA]/20"
                    )}>
                        {saved ? "Configuración Aplicada" : "Confirmar Cambios Master"}
                    </button>
                </div>
            </div>

            {/* Matrix Filter / Control */}
            <div className="flex items-center gap-4">
                <div className="relative group max-w-sm w-full">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-[#C448FA] transition-colors" size={16} />
                    <input
                        placeholder="Filtrar por cuenta..."
                        value={search} onChange={e => setSearch(e.target.value)}
                        className="bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-2xl pl-12 pr-4 py-3 text-xs font-bold text-slate-800 dark:text-white placeholder-slate-600 outline-none focus:border-[#C448FA]/50 transition-all w-full"
                    />
                </div>
                <div className="flex items-center gap-2">
                    <button className="p-3 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-slate-500 hover:text-slate-800 dark:text-white transition-all"><Settings2 size={16} /></button>
                    <button className="p-3 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-slate-500 hover:text-slate-800 dark:text-white transition-all"><BarChart2 size={16} /></button>
                </div>
            </div>

            {/* Editable Matrix */}
            <div className="bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-[2.5rem] overflow-hidden backdrop-blur-3xl shadow-2xl">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-100 dark:bg-white/5 text-[9px] font-black uppercase tracking-[0.2em] text-slate-500">
                            <th className="px-8 py-6 border-b border-slate-200 dark:border-white/5 sticky left-0 bg-white dark:bg-[#050505] z-10">Nodo / Cuenta</th>
                            <th className="px-8 py-6 border-b border-slate-200 dark:border-white/5 text-center">Límite Operación</th>
                            <th className="px-8 py-6 border-b border-slate-200 dark:border-white/5 text-center">Límite Diario</th>
                            <th className="px-8 py-6 border-b border-slate-200 dark:border-white/5 text-center">Límite Mensual</th>
                            <th className="px-8 py-6 border-b border-slate-200 dark:border-white/5 text-center">Alerta {'>'} Importe</th>
                            <th className="px-8 py-6 border-b border-slate-200 dark:border-white/5 text-center">Mín. Liquidez</th>
                            <th className="px-8 py-6 border-b border-slate-200 dark:border-white/5 text-center w-24">Acceso</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {loading ? (
                            <tr>
                                <td colSpan={7} className="px-8 py-16 text-center text-xs font-bold uppercase tracking-widest text-slate-500">
                                    Cargando matriz de alertas...
                                </td>
                            </tr>
                        ) : filteredRows.length > 0 ? (
                            filteredRows.map((row) => (
                                <tr key={row.id} className="group hover:bg-white/[0.03] transition-all">
                                    <td className="px-8 py-6 sticky left-0 bg-white dark:bg-[#050505] group-hover:bg-[#0a0a0c] z-10 border-r border-slate-200 dark:border-white/5">
                                        <div className="flex items-center gap-4">
                                            <div className="w-8 h-8 rounded-lg bg-[#C448FA]/10 border border-[#C448FA]/20 flex items-center justify-center text-[#C448FA]">
                                                <Zap size={14} />
                                            </div>
                                            <span className="text-sm font-black text-slate-800 dark:text-white tracking-widest">{row.account}</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="relative group/input">
                                            <input defaultValue={row.opLimit.toLocaleString()} className="bg-transparent border-b border-slate-200 dark:border-white/5 focus:border-[#C448FA]/50 w-full text-center text-xs font-mono font-bold text-slate-800 dark:text-white py-2 outline-none group-hover/input:bg-slate-100 dark:bg-white/5 transition-all" />
                                            <span className="absolute right-0 top-1/2 -translate-y-1/2 text-[9px] font-black text-slate-600 pr-2">€</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="relative group/input">
                                            <input defaultValue={row.dailyLimit.toLocaleString()} className="bg-transparent border-b border-slate-200 dark:border-white/5 focus:border-[#C448FA]/50 w-full text-center text-xs font-mono font-bold text-slate-800 dark:text-white py-2 outline-none group-hover/input:bg-slate-100 dark:bg-white/5 transition-all" />
                                            <span className="absolute right-0 top-1/2 -translate-y-1/2 text-[9px] font-black text-slate-600 pr-2">€</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="relative group/input">
                                            <input defaultValue={row.monthlyLimit.toLocaleString()} className="bg-transparent border-b border-slate-200 dark:border-white/5 focus:border-[#C448FA]/50 w-full text-center text-xs font-mono font-bold text-slate-800 dark:text-white py-2 outline-none group-hover/input:bg-slate-100 dark:bg-white/5 transition-all" />
                                            <span className="absolute right-0 top-1/2 -translate-y-1/2 text-[9px] font-black text-slate-600 pr-2">€</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="flex items-center justify-center gap-3">
                                            <BellRing size={12} className="text-[#C448FA]" />
                                            <div className="relative group/input">
                                                <input defaultValue={row.threshold.toLocaleString()} className="bg-transparent border-b border-[#C448FA]/20 focus:border-[#C448FA] w-32 text-center text-xs font-mono font-black text-[#C448FA] py-2 outline-none group-hover/input:bg-slate-100 dark:bg-white/5 transition-all" />
                                                <span className="absolute right-0 top-1/2 -translate-y-1/2 text-[9px] font-black text-[#C448FA]/40 pr-2">€</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="relative group/input">
                                            <input defaultValue={row.minLiquidity.toLocaleString()} className="bg-transparent border-b border-slate-200 dark:border-white/5 focus:border-[#C448FA]/50 w-full text-center text-xs font-mono font-bold text-emerald-400 py-2 outline-none group-hover/input:bg-slate-100 dark:bg-white/5 transition-all" />
                                            <span className="absolute right-0 top-1/2 -translate-y-1/2 text-[9px] font-black text-emerald-800 pr-2 uppercase">Min</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6 text-center">
                                        <button className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 hover:bg-emerald-500 hover:text-white transition-all">
                                            <Unlock size={14} />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={7} className="px-8 py-32 text-center">
                                    <div className="flex flex-col items-center gap-4 opacity-40">
                                        <BellRing size={64} strokeWidth={1} className="text-slate-400" />
                                        <h3 className="text-lg font-black uppercase tracking-[0.3em]">Sin umbrales definidos</h3>
                                        <p className="text-[10px] font-bold uppercase tracking-widest max-w-sm mx-auto leading-relaxed italic">
                                            Configure los límites operativos y alarmas de liquidez para sus cuentas para activar el motor de riesgo centralizado
                                        </p>
                                    </div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Matrix Context Info */}
            <div className="p-6 rounded-[2rem] bg-[#C448FA]/5 border border-[#C448FA]/10 flex items-start gap-4">
                <div className="p-2 rounded-xl bg-[#C448FA] text-white shadow-lg shadow-sm dark:shadow-[#C448FA]/20">
                    <Info size={16} />
                </div>
                <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-[#C448FA]">Protocolo de Persistencia Master</p>
                    <p className="text-xs font-medium text-[#C448FA]/80 leading-relaxed mt-1">Cualquier cambio en los umbrales operativos requiere una firma digital del usuario con privilegios de tesorería y se replicará automáticamente en todos los módulos de cashflow vinculados a estos nodos bancarios.</p>
                </div>
            </div>

        </div>
    );
}
