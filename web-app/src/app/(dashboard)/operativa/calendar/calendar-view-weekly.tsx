"use client";

import React from "react";
import {
    Clock,
    User as UserIcon,
    MoreVertical,
    AlertCircle,
    Zap
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { CAPAS_CALENDARIO } from "./calendar-filters";
import { cn } from "@/lib/utils";

interface WeeklyViewProps {
    eventos: any[];
    activeLayers: string[];
    onEventClick: (event: any) => void;
}

export function CalendarViewWeekly({ eventos, activeLayers, onEventClick }: WeeklyViewProps) {
    const horas = Array.from({ length: 14 }, (_, i) => i + 8); // De 08:00 a 21:00
    const diasSemana = ["Lun 16", "Mar 17", "Mié 18", "Jue 19", "Vie 20", "Sáb 21", "Dom 22"];

    return (
        <div className="flex flex-col h-full bg-white dark:bg-[#050505] rounded-[3rem] border border-slate-200 dark:border-white/5 shadow-2xl overflow-hidden animate-in slide-in-from-right-4 duration-500">

            {/* --- CABECERA DE DÍAS --- */}
            <div className="grid grid-cols-[100px_1fr] border-b border-slate-200 dark:border-white/5 bg-white dark:bg-[#0a0a0a]">
                <div className="p-4 border-r border-slate-200 dark:border-white/5 flex items-center justify-center">
                    <Clock className="h-4 w-4 text-slate-600" />
                </div>
                <div className="grid grid-cols-7">
                    {diasSemana.map((dia, i) => (
                        <div key={i} className="p-4 text-center border-r border-slate-200 dark:border-white/5 last:border-r-0">
                            <p className="text-[10px] font-black text-slate-800 dark:text-white uppercase tracking-[0.2em] italic">{dia}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* --- CUERPO DE LA AGENDA --- */}
            <div className="flex-1 overflow-y-auto custom-scrollbar relative">

                {/* Línea de Tiempo Actual (Indicador IA) */}
                <div className="absolute left-0 right-0 border-t-2 border-indigo-500/50 z-20 top-[420px] pointer-events-none">
                    <div className="absolute -left-1 -top-1.5 h-3 w-3 rounded-full bg-indigo-500 shadow-sm dark:shadow-[0_0_10px_rgba(99,102,241,0.8)]" />
                </div>

                <div className="grid grid-cols-[100px_1fr]">
                    {/* Columna de Horas */}
                    <div className="bg-white dark:bg-[#0a0a0a]/50 border-r border-slate-200 dark:border-white/5">
                        {horas.map(h => (
                            <div key={h} className="h-24 p-4 text-right border-b border-white/[0.02]">
                                <span className="text-[10px] font-black text-slate-700 tabular-nums">{h}:00</span>
                            </div>
                        ))}
                    </div>

                    {/* Rejilla de Eventos Semanal */}
                    <div className="grid grid-cols-7 relative bg-[linear-gradient(to_bottom,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[length:100%_96px]">
                        {diasSemana.map((_, colIndex) => (
                            <div key={colIndex} className="relative h-full border-r border-white/[0.05] last:border-r-0">
                                {/* Mapeo de eventos en esta columna (Día) */}
                                {eventos
                                    .filter(e => e.col === colIndex && activeLayers.includes(e.tipo))
                                    .map((ev, i) => (
                                        <div
                                            key={i}
                                            onClick={() => onEventClick(ev)}
                                            className={cn(
                                                "absolute left-1 right-1 p-3 rounded-2xl border shadow-2xl cursor-pointer transition-all hover:scale-[1.02] hover:z-30 group",
                                                CAPAS_CALENDARIO[ev.tipo as keyof typeof CAPAS_CALENDARIO].color,
                                                "border-slate-300 dark:border-white/10 text-slate-800 dark:text-white"
                                            )}
                                            style={{ top: `${(ev.hora - 8) * 96 + 8}px`, height: '80px' }}
                                        >
                                            <div className="flex flex-col h-full justify-between">
                                                <div className="space-y-1">
                                                    <div className="flex justify-between items-start">
                                                        <p className="text-[9px] font-black uppercase tracking-tighter leading-none truncate">{ev.titulo}</p>
                                                        <Zap className="h-3 w-3 text-slate-700 dark:text-white/50" />
                                                    </div>
                                                    <p className="text-[7px] font-bold text-slate-700 dark:text-white/60 uppercase tracking-widest">{ev.hora}:00 - {ev.hora + 1}:00</p>
                                                </div>

                                                <div className="flex items-center justify-between border-t border-slate-300 dark:border-white/10 pt-2">
                                                    <div className="flex items-center gap-1.5">
                                                        <div className="h-4 w-4 rounded-full bg-white/20 flex items-center justify-center text-[7px] font-black uppercase">
                                                            {ev.responsable.charAt(0)}
                                                        </div>
                                                        <span className="text-[7px] font-black uppercase tracking-widest opacity-80">{ev.responsable}</span>
                                                    </div>
                                                    {ev.prioridad === "Alta" && <AlertCircle className="h-3 w-3 text-slate-800 dark:text-white animate-pulse" />}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
