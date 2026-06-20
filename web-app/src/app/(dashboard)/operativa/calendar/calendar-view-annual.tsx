"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { CAPAS_CALENDARIO } from "./calendar-filters";
import { AlertCircle, TrendingUp, Calendar as CalendarIcon } from "lucide-react";

interface AnnualViewProps {
    year: number;
    eventos: any[];
    activeLayers: string[];
}

export function CalendarViewAnnual({ year, eventos, activeLayers }: AnnualViewProps) {
    const meses = [
        "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
        "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
    ];

    // Lógica para calcular la "densidad" de eventos por mes para el Heatmap
    const getCargaMensual = (mesIndex: number) => {
        const eventosMes = eventos.filter(e =>
            e.mes === mesIndex && activeLayers.includes(e.tipo)
        );
        if (eventosMes.length > 5) return "high";
        if (eventosMes.length > 2) return "medium";
        return "low";
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 animate-in slide-in-from-bottom-4 duration-700">
            {meses.map((mes, index) => {
                const carga = getCargaMensual(index);

                return (
                    <Card
                        key={mes}
                        className={cn(
                            "bg-white dark:bg-[#0a0a0a]/40 border-slate-200 dark:border-white/5 rounded-[2rem] p-6 hover:border-white/20 transition-all group cursor-pointer relative overflow-hidden",
                            carga === "high" && "ring-1 ring-rose-500/30"
                        )}
                    >
                        {/* Indicador de Carga (Heatmap sutil) */}
                        <div className={cn(
                            "absolute top-0 right-0 w-24 h-24 blur-[60px] opacity-20 -mr-10 -mt-10 transition-colors",
                            carga === "high" ? "bg-rose-500" : carga === "medium" ? "bg-amber-500" : "bg-indigo-500"
                        )} />

                        <div className="relative z-10 space-y-4">
                            <div className="flex justify-between items-start">
                                <h3 className="text-xl font-black text-slate-800 dark:text-white italic uppercase tracking-tighter">{mes}</h3>
                                {carga === "high" && <AlertCircle className="h-4 w-4 text-rose-500 animate-pulse" />}
                            </div>

                            {/* Mini Grid de Días (Representación visual) */}
                            <div className="grid grid-cols-7 gap-1 opacity-40 group-hover:opacity-100 transition-opacity">
                                {Array.from({ length: 28 }).map((_, i) => (
                                    <div key={i} className="h-1 w-full bg-slate-200 dark:bg-white/10 rounded-full overflow-hidden">
                                        {/* Pintamos puntos si hay eventos en ese día simulado */}
                                        {eventos.some(e => e.mes === index && e.dia === i + 1 && activeLayers.includes(e.tipo)) && (
                                            <div className="h-full bg-indigo-500 w-full" />
                                        )}
                                    </div>
                                ))}
                            </div>

                            {/* Desglose de Hitos por Capa */}
                            <div className="pt-2 space-y-2">
                                {Object.values(CAPAS_CALENDARIO).map(capa => {
                                    const count = eventos.filter(e => e.mes === index && e.tipo === capa.id).length;
                                    if (count === 0 || !activeLayers.includes(capa.id)) return null;

                                    return (
                                        <div key={capa.id} className="flex justify-between items-center">
                                            <span className="text-[8px] font-black uppercase text-slate-500 tracking-widest">{capa.label}</span>
                                            <span className={cn("text-[9px] font-bold px-2 py-0.5 rounded-full border border-slate-200 dark:border-white/5", capa.textColor)}>
                                                {count}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="pt-4 mt-2 border-t border-slate-200 dark:border-white/5 flex justify-between items-center">
                                <p className="text-[10px] font-black text-slate-600 uppercase">Previsión</p>
                                <TrendingUp className="h-3 w-3 text-slate-700" />
                            </div>
                        </div>
                    </Card>
                );
            })}
        </div>
    );
}
