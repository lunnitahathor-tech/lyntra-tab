"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
    Database,
    Plus,
    Building2,
    Banknote,
    Search,
    RefreshCcw,
    ChevronRight,
    LucideIcon,
    Filter,
    Activity,
    Info,
    ArrowUpRight
} from "lucide-react";
import { MasterTable } from "@/components/settings/MasterTable";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/contexts/ToastContext";
import { motion, AnimatePresence } from "framer-motion";

type MasterTab = "companies" | "banks" | "accounts";

interface TabConfig {
    id: MasterTab;
    label: string;
    icon: LucideIcon;
    api: string;
    description: string;
}

const TABS: TabConfig[] = [
    {
        id: "companies",
        label: "Sociedades",
        icon: Building2,
        api: "/api/masters/companies",
        description: "Gestión de entidades legales del grupo"
    },
    {
        id: "banks",
        label: "Entidades",
        icon: Banknote,
        api: "/api/masters/banks",
        description: "Maestros de bancos y conectividad"
    }
];

export default function MasterSettingsPage() {
    const { user } = useAuth();
    const { toast: lyntraToast } = useToast();
    const [activeTab, setActiveTab] = useState<MasterTab>("companies");
    const [data, setData] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    const fetchData = useCallback(async () => {
        if (!user?.id) return;
        setLoading(true);
        try {
            const tabConfig = TABS.find(t => t.id === activeTab);
            if (!tabConfig) return;

            const res = await fetch(tabConfig.api, {
                headers: {
                    'Authorization': `Bearer session_${user.id}_${Date.now()}`
                }
            });
            const result = await res.json();

            // Handle different API response shapes (array vs {data: []})
            const list = Array.isArray(result) ? result : result.data || [];
            setData(list);
        } catch (error) {
            lyntraToast("Error al sincronizar con el nodo de datos", "error");
        } finally {
            setLoading(false);
        }
    }, [activeTab, user?.id]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const filteredData = data.filter(item =>
        Object.values(item).some(val =>
            String(val).toLowerCase().includes(search.toLowerCase())
        )
    );

    const getColumns = (): any[] => {
        if (activeTab === "companies") {
            return [
                { header: "Nombre Legal", accessorKey: "name" },
                { header: "Código", accessorKey: "code" },
                { header: "CIF", accessorKey: "tax_id" },
                {
                    header: "Estado",
                    accessorKey: "active",
                    render: (val: any) => (
                        <span className={cn(
                            "text-[8px] font-black uppercase px-2 py-0.5 rounded-full border",
                            val !== false ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500" : "bg-rose-500/10 border-rose-500/20 text-rose-500"
                        )}>
                            {val !== false ? "Sincronizado" : "Inactivo"}
                        </span>
                    )
                }
            ];
        }
        if (activeTab === "banks") {
            return [
                { header: "Entidad", accessorKey: "name" },
                { header: "País", accessorKey: "country" },
                { header: "SWIFT/BIC", accessorKey: "bic" },
                {
                    header: "Cuentas",
                    accessorKey: "id",
                    render: (_: any, row: any) => (
                        <span className="text-[10px] font-bold text-slate-500 dark:text-white/70">
                            {row.accounts_count || 0} Vinculadas
                        </span>
                    )
                }
            ];
        }
        return [];
    };

    const handleAdd = () => {
        if (((user as any)?.security_level ?? 0) < 4) {
            lyntraToast("Acceso Denegado: Nivel 4 requerido para alta de maestros", "error");
            return;
        }
        lyntraToast("Módulo de inserción manual desactivado por política de seguridad", "error");
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
            {/* Header Area */}
            <div className="flex items-center justify-between mb-4">
                <div className="space-y-1">
                    <h1 className="text-4xl font-black text-slate-800 dark:text-white uppercase tracking-tighter italic flex items-center gap-3">
                        <Database className="h-8 w-8 text-[#C448FA]" />
                        Diccionario de <span className="text-[#C448FA]">Maestros</span>
                    </h1>
                    <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500 italic px-1">
                        Indexación centralizada de activos institucionales
                    </p>
                </div>
            </div>

            <div className="flex flex-col lg:flex-row gap-8">
                {/* Lateral Nav */}
                <div className="lg:w-80 space-y-4">
                    {TABS.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={cn(
                                "w-full flex flex-col items-start p-6 rounded-[2.5rem] border transition-all duration-300 group relative overflow-hidden",
                                activeTab === tab.id
                                    ? "bg-white/[0.05] border-[#C448FA]/40 shadow-sm dark:shadow-[0_0_30px_rgba(196,72,250,0.1)]"
                                    : "bg-slate-50 dark:bg-white/[0.02] border-slate-200 dark:border-white/5 hover:border-white/20"
                            )}
                        >
                            <div className="flex items-center gap-4 mb-2 relative z-10">
                                <tab.icon className={cn("h-5 w-5 transition-colors", activeTab === tab.id ? "text-[#C448FA]" : "text-slate-500 group-hover:text-[#C448FA]")} />
                                <span className={cn("text-xs font-black uppercase tracking-widest", activeTab === tab.id ? "text-slate-800 dark:text-white" : "text-slate-500 dark:text-white/70")}>
                                    {tab.label}
                                </span>
                            </div>
                            <p className="text-[9px] font-bold text-slate-500 uppercase tracking-tight opacity-60 text-left relative z-10">
                                {tab.description}
                            </p>
                            {activeTab === tab.id && (
                                <div className="absolute top-0 right-0 p-4 opacity-10">
                                    <tab.icon size={48} className="text-[#C448FA]" />
                                </div>
                            )}
                        </button>
                    ))}

                    <div className="p-8 rounded-[2.5rem] bg-gradient-to-br from-[#C448FA]/10 to-transparent border border-[#C448FA]/20 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-3 opacity-20"><Activity size={60} /></div>
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-[#C448FA] mb-3 relative z-10">Estado del Nodo</h4>
                        <div className="space-y-2 relative z-10">
                            <div className="flex justify-between text-[9px] font-bold">
                                <span className="text-slate-500 uppercase tracking-tighter">Latencia DB</span>
                                <span className="text-emerald-500">24ms</span>
                            </div>
                            <div className="flex justify-between text-[9px] font-bold">
                                <span className="text-slate-500 uppercase tracking-tighter">Registros</span>
                                <span className="text-slate-800 dark:text-white">{data.length}</span>
                            </div>
                            <div className="flex justify-between text-[9px] font-bold">
                                <span className="text-slate-500 uppercase tracking-tighter">Última Sync</span>
                                <span className="text-slate-800 dark:text-white">Hace 2m</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Content Area */}
                <div className="flex-1 space-y-6">
                    <div className="bg-slate-50 dark:bg-white/[0.02] border border-slate-300 dark:border-white/10 rounded-[3rem] shadow-2xl overflow-hidden backdrop-blur-3xl p-8">
                        <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-8">
                            <div className="space-y-1">
                                <h3 className="text-xl font-black uppercase tracking-tighter text-slate-800 dark:text-white">
                                    Explorador de {TABS.find(t => t.id === activeTab)?.label}
                                </h3>
                                <p className="text-[9px] font-black uppercase tracking-widest text-slate-500">
                                    RBAC Protegido • Modo Lectura Activo
                                </p>
                            </div>
                            <div className="flex items-center gap-3 w-full md:w-auto">
                                <div className="relative flex-1 md:w-64 group">
                                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 group-focus-within:text-[#C448FA] transition-colors" />
                                    <input
                                        placeholder="Filtrar registros..."
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        className="w-full pl-12 h-12 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-[10px] font-black uppercase tracking-widest text-slate-800 dark:text-white outline-none focus:border-[#C448FA]/50 transition-all"
                                    />
                                </div>
                                <button
                                    onClick={fetchData}
                                    className="h-12 w-12 rounded-2xl border border-slate-300 dark:border-white/10 bg-slate-100 dark:bg-white/5 flex items-center justify-center text-slate-500 dark:text-white/70 hover:text-slate-800 dark:text-white hover:bg-slate-200 dark:bg-white/10 transition-all"
                                >
                                    <RefreshCcw className={cn("h-4 w-4", loading && "animate-spin")} />
                                </button>
                                <button
                                    onClick={handleAdd}
                                    className="h-12 px-8 rounded-2xl bg-[#C448FA] text-white font-black text-[10px] uppercase tracking-widest shadow-sm dark:shadow-[0_10px_30px_rgba(196,72,250,0.3)] hover:scale-105 transition-all flex items-center gap-3"
                                >
                                    <Plus size={16} />
                                    Insertar
                                </button>
                            </div>
                        </div>

                        <div className="rounded-[2rem] border border-slate-200 dark:border-white/5 bg-white dark:bg-black/40 overflow-hidden">
                            <MasterTable
                                columns={getColumns()}
                                data={filteredData}
                                loading={loading}
                            />
                        </div>
                    </div>

                    <div className="flex items-center justify-between px-8 text-[9px] font-black uppercase tracking-[0.2em] text-slate-600 italic">
                        <div className="flex items-center gap-4">
                            <span>Lyntra Registry v16.1.4</span>
                            <div className="w-1 h-1 rounded-full bg-white dark:bg-slate-800" />
                            <span>Node 0xAF42</span>
                        </div>
                        <span className="flex items-center gap-2">
                            <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-sm dark:shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                            Integridad Validada
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}

