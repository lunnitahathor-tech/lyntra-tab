"use client";

import React from "react";
import {
    Filter,
    Layers,
    Calendar as CalendarIcon,
    Eye,
    EyeOff,
    Download,
    History,
    Users
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

// Definición de las capas maestras de Lyntra
export const CAPAS_CALENDARIO = {
    impuestos: {
        id: 'impuestos',
        label: 'Impuestos',
        color: 'bg-rose-500',
        textColor: 'text-rose-500',
        shadow: 'shadow-rose-500/20',
        desc: 'Modelos AEAT / IGIC'
    },
    recibos_clientes: {
        id: 'recibos_clientes',
        label: 'Recibos Clientes',
        color: 'bg-emerald-500',
        textColor: 'text-emerald-500',
        shadow: 'shadow-emerald-500/20',
        desc: 'Cobros recurrentes'
    },
    cargos_banco: {
        id: 'cargos_banco',
        label: 'Cargos Banco',
        color: 'bg-indigo-500',
        textColor: 'text-indigo-500',
        shadow: 'shadow-indigo-500/20',
        desc: 'Préstamos y Suministros'
    }
};

interface CalendarFiltersProps {
    view: 'anual' | 'mensual' | 'semanal';
    setView: (view: 'anual' | 'mensual' | 'semanal') => void;
    activeLayers: string[];
    toggleLayer: (id: string) => void;
    onExport: () => void;
    onViewLogs: () => void;
}

export function CalendarFilters({
    view,
    setView,
    activeLayers,
    toggleLayer,
    onExport,
    onViewLogs
}: CalendarFiltersProps) {
    return (
        <div className="flex flex-col gap-6 bg-white dark:bg-[#0a0a0a]/60 backdrop-blur-xl p-6 rounded-[2.5rem] border border-slate-200 dark:border-white/5 shadow-2xl">

            {/* --- SELECTOR DE VISTA (ANUAL / MENSUAL / SEMANAL) --- */}
            <div className="space-y-3">
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] px-2 flex items-center gap-2">
                    <CalendarIcon className="h-3 w-3" /> Perspectiva Temporal
                </p>
                <div className="grid grid-cols-3 gap-2 bg-slate-100 dark:bg-white/5 p-1.5 rounded-2xl border border-slate-200 dark:border-white/5">
                    {(['anual', 'mensual', 'semanal'] as const).map((v) => (
                        <Button
                            key={v}
                            variant="ghost"
                            onClick={() => setView(v)}
                            className={cn(
                                "h-10 text-[9px] font-black uppercase tracking-widest rounded-xl transition-all",
                                view === v
                                    ? "bg-slate-200 dark:bg-white/10 text-slate-800 dark:text-white shadow-inner"
                                    : "text-slate-500 hover:text-slate-500 dark:text-white/70"
                            )}
                        >
                            {v}
                        </Button>
                    ))}
                </div>
            </div>

            {/* --- SELECTOR DE CAPAS POR COLOR --- */}
            <div className="space-y-3">
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] px-2 flex items-center gap-2">
                    <Layers className="h-3 w-3" /> Capas de Inteligencia
                </p>
                <div className="space-y-2">
                    {Object.values(CAPAS_CALENDARIO).map((capa) => {
                        const isActive = activeLayers.includes(capa.id);
                        return (
                            <button
                                key={capa.id}
                                onClick={() => toggleLayer(capa.id)}
                                className={cn(
                                    "w-full flex items-center justify-between p-3 rounded-2xl border transition-all duration-300 group",
                                    isActive
                                        ? `bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 ${capa.shadow}`
                                        : "bg-transparent border-transparent opacity-40 grayscale hover:grayscale-0 hover:opacity-100"
                                )}
                            >
                                <div className="flex items-center gap-3">
                                    <div className={cn("h-3 w-3 rounded-full shrink-0", capa.color)} />
                                    <div className="text-left">
                                        <p className="text-[10px] font-black text-slate-800 dark:text-white uppercase tracking-tight">{capa.label}</p>
                                        <p className="text-[8px] font-bold text-slate-600 uppercase italic">{capa.desc}</p>
                                    </div>
                                </div>
                                {isActive ? (
                                    <Eye className="h-3 w-3 text-indigo-400" />
                                ) : (
                                    <EyeOff className="h-3 w-3 text-slate-700" />
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* --- ACCIONES DE INTEGRIDAD Y EXPORTACIÓN --- */}
            <div className="pt-4 border-t border-slate-200 dark:border-white/5 space-y-2">
                <Button
                    onClick={onViewLogs}
                    variant="ghost"
                    className="w-full justify-start h-12 text-slate-500 dark:text-white/70 hover:text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 rounded-2xl px-4 group"
                >
                    <History className="mr-3 h-4 w-4 group-hover:rotate-[-45deg] transition-transform" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Logs de Auditoría</span>
                </Button>

                <Button
                    onClick={onExport}
                    variant="ghost"
                    className="w-full justify-start h-12 text-slate-400 hover:text-emerald-500 hover:bg-emerald-500/5 rounded-2xl px-4 group"
                >
                    <Download className="mr-3 h-4 w-4 group-hover:translate-y-1 transition-transform" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Exportar 2026</span>
                </Button>

                <Button
                    variant="ghost"
                    className="w-full justify-start h-12 text-slate-400 hover:text-indigo-400 hover:bg-indigo-400/5 rounded-2xl px-4"
                >
                    <Users className="mr-3 h-4 w-4" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Gestión de Usuarios</span>
                </Button>
            </div>

        </div>
    );
}
