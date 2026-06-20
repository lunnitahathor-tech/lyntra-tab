"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
    AlertCircle,
    Inbox,
    Loader2,
    RefreshCcw,
    ChevronRight,
    Search
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface PagePlaceholderProps {
    title: string;
    description: string;
    module?: string;
}

export function PagePlaceholder({ title, description, module = "LYNTRA ENTERPRISE" }: PagePlaceholderProps) {
    const [state, setState] = useState<'loading' | 'empty' | 'error' | 'ok'>('loading');

    useEffect(() => {
        const timer = setTimeout(() => {
            // Randomly set state for demonstration, but default to 'empty' or 'ok'
            setState('empty');
        }, 1500);
        return () => clearTimeout(timer);
    }, []);

    if (state === 'loading') {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh] space-y-6">
                <div className="relative">
                    <div className="absolute inset-0 bg-[#C448FA]/20 blur-2xl rounded-full animate-pulse" />
                    <Loader2 className="h-12 w-12 text-[#C448FA] animate-spin relative" />
                </div>
                <div className="text-center space-y-2">
                    <h3 className="text-sm font-semibold text-slate-500 dark:text-white/40">Cargando módulo</h3>
                    <p className="text-xs text-slate-500 dark:text-white/20">Inicializando {module}...</p>
                </div>
            </div>
        );
    }

    if (state === 'error') {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh] p-8">
                <div className="bg-red-500/10 border border-red-500/20 p-8 rounded-[2.5rem] max-w-md w-full text-center space-y-6 backdrop-blur-xl">
                    <div className="mx-auto w-16 h-16 rounded-2xl bg-red-500/20 flex items-center justify-center">
                        <AlertCircle className="h-8 w-8 text-red-500" />
                    </div>
                    <div className="space-y-2">
                        <h3 className="text-lg font-semibold text-slate-800 dark:text-white">Error de Conexión</h3>
                        <p className="text-sm text-slate-500 dark:text-white/40 leading-relaxed">
                            No se ha podido establecer comunicación con el nodo de datos para {title}.
                            Por favor, verifique sus permisos o intente de nuevo.
                        </p>
                    </div>
                    <Button
                        onClick={() => setState('loading')}
                        className="w-full bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:bg-white/10 border border-slate-300 dark:border-white/10 text-slate-800 dark:text-white rounded-xl h-11 font-semibold text-sm flex items-center justify-center gap-2"
                    >
                        <RefreshCcw className="h-4 w-4" />
                        Reintentar Protocolo
                    </Button>
                </div>
            </div>
        );
    }

    if (state === 'empty') {
        return (
            <div className="p-10 space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div className="space-y-4">
                        <div className="flex items-center gap-3">
                            <span className="px-3 py-1 bg-violet-500/10 border border-violet-500/20 rounded-full text-[10px] font-semibold text-violet-400 uppercase tracking-wide">
                                {module}
                            </span>
                            <div className="h-[1px] w-8 bg-slate-200 dark:bg-white/10" />
                            <span className="text-[10px] font-medium text-slate-500 dark:text-white/20 font-mono">v2.4.0</span>
                        </div>
                        <h1 className="text-3xl font-semibold text-slate-800 dark:text-white leading-tight">
                            {title}
                        </h1>
                        <p className="text-sm text-slate-500 dark:text-white/40 max-w-xl">
                            {description}
                        </p>
                    </div>

                    <Button className="h-12 px-8 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold text-sm shadow-lg transition-all active:scale-95 flex items-center gap-3">
                        Inicializar Módulo
                        <ChevronRight className="h-4 w-4" strokeWidth={3} />
                    </Button>
                </div>

                {/* Main Content Area - Empty State */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="md:col-span-2 aspect-[16/9] rounded-[3rem] border border-dashed border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-white/[0.02] flex flex-col items-center justify-center group overflow-hidden relative">
                        <div className="absolute inset-0 bg-[#C448FA]/5 opacity-0 group-hover:opacity-100 transition-opacity blur-3xl pointer-events-none" />

                        <div className="space-y-8 flex flex-col items-center relative z-10">
                            <div className="w-24 h-24 rounded-[2rem] bg-white/[0.03] border border-slate-200 dark:border-white/5 flex items-center justify-center transition-transform group-hover:scale-110 duration-500">
                                <Inbox className="h-10 w-10 text-slate-500 dark:text-white/10 group-hover:text-[#C448FA]/40 transition-colors" />
                            </div>
                            <div className="text-center space-y-4 max-w-xs px-6">
                                <h4 className="text-sm font-semibold text-slate-700 dark:text-white/60 mb-1">Área Vacía</h4>
                                <p className="text-xs text-slate-500 dark:text-white/20 leading-relaxed">
                                    No hay registros históricos ni telemetría activa en este sector.
                                    Comience la integración para ver datos en tiempo real.
                                </p>
                            </div>
                            <Button
                                variant="ghost"
                                className="text-xs font-medium text-violet-400 hover:bg-violet-500/10"
                            >
                                Vincular Fuente de Datos
                            </Button>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="p-8 rounded-[2.5rem] border border-slate-200 dark:border-white/5 bg-white/[0.03] space-y-6">
                            <h5 className="text-xs font-semibold text-slate-500 dark:text-white/40">Sugerencias</h5>
                            <div className="space-y-4">
                                {[
                                    "Configurar Webhooks de {title}",
                                    "Mapear entidades al Mapping Engine",
                                    "Establecer umbrales de riesgo"
                                ].map((step, i) => (
                                    <div key={i} className="flex gap-4 group cursor-pointer">
                                        <div className="h-5 w-5 rounded-full border border-slate-300 dark:border-white/10 flex items-center justify-center shrink-0 group-hover:border-[#C448FA] transition-colors">
                                            <span className="text-[8px] font-black text-slate-500 dark:text-white/20 group-hover:text-[#C448FA]">{i + 1}</span>
                                        </div>
                                        <p className="text-xs font-medium text-slate-700 dark:text-white/60 group-hover:text-white transition-colors">{step}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="p-8 rounded-[2.5rem] bg-gradient-to-br from-[#12121A] to-[#08080E] border border-slate-200 dark:border-white/5 relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-30 transition-opacity">
                                <Search className="h-12 w-12 text-[#C448FA]" />
                            </div>
                            <div className="relative z-10 space-y-3">
                                <h4 className="text-sm font-semibold text-slate-800 dark:text-white">Documentación</h4>
                                <p className="text-xs text-slate-500 dark:text-white/30 leading-relaxed">
                                    Aprenda los protocolos de seguridad y mapeo para este módulo operativo.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return null; // Should not happen in demo
}
