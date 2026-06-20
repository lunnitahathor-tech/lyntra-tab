"use client";

import React from "react";
import {
    MoreHorizontal,
    User,
    AlertCircle,
    CheckCircle2,
    ShieldAlert
} from "lucide-react";
import { Card } from "@/components/ui/card";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { CAPAS_CALENDARIO } from "./calendar-filters";
import { cn } from "@/lib/utils";

interface MonthlyViewProps {
    currentDate: Date;
    eventos: any[];
    activeLayers: string[];
    onEventClick: (event: any) => void;
    onDateClick: (date: number) => void;
}

export function CalendarViewMonthly({
    currentDate,
    eventos,
    activeLayers,
    onEventClick,
    onDateClick
}: MonthlyViewProps) {

    // Generación de días del mes (Lógica simplificada para el ejemplo)
    const dias = Array.from({ length: 31 }, (_, i) => i + 1);

    return (
        <TooltipProvider>
            <div className="grid grid-cols-7 gap-px bg-slate-100 dark:bg-white/5 rounded-[2.5rem] overflow-hidden border border-slate-200 dark:border-white/5 shadow-2xl animate-in fade-in zoom-in-95 duration-500">

                {/* Cabecera Días de la Semana */}
                {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map(d => (
                    <div key={d} className="bg-white dark:bg-[#0a0a0a] p-5 text-[10px] font-black text-slate-600 uppercase text-center tracking-[0.3em] border-b border-slate-200 dark:border-white/5">
                        {d}
                    </div>
                ))}

                {/* Rejilla de Días */}
                {dias.map((dia) => {
                    const eventosDia = eventos.filter(e => e.dia === dia && activeLayers.includes(e.tipo));
                    const esHoy = dia === new Date().getDate();

                    return (
                        <div
                            key={dia}
                            onClick={() => onDateClick(dia)}
                            className={cn(
                                "bg-white dark:bg-[#050505] min-h-[140px] p-3 border border-white/[0.02] transition-all relative group/day hover:bg-slate-50 dark:bg-white/[0.02] cursor-pointer",
                                esHoy && "bg-indigo-600/5"
                            )}
                        >
                            {/* Número de Día */}
                            <div className="flex justify-between items-center mb-2">
                                <span className={cn(
                                    "text-xs font-black italic tracking-tighter transition-colors",
                                    esHoy ? "text-indigo-500 scale-125" : "text-slate-800 group-hover/day:text-slate-500"
                                )}>
                                    {dia.toString().padStart(2, '0')}
                                </span>
                                {eventosDia.length > 2 && (
                                    <div className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
                                )}
                            </div>

                            {/* Contenedor de Eventos */}
                            <div className="space-y-1.5">
                                {eventosDia.map((ev) => (
                                    <Tooltip key={ev.id}>
                                        <TooltipTrigger asChild>
                                            <div
                                                onClick={(e) => { e.stopPropagation(); onEventClick(ev); }}
                                                className={cn(
                                                    "px-3 py-2 rounded-xl text-[8px] font-black uppercase tracking-tighter leading-none border transition-all hover:scale-[1.03] active:scale-95 flex items-center justify-between group/ev shadow-lg",
                                                    CAPAS_CALENDARIO[ev.tipo as keyof typeof CAPAS_CALENDARIO].color,
                                                    "text-slate-800 dark:text-white border-slate-300 dark:border-white/10"
                                                )}
                                            >
                                                <span className="truncate pr-2">{ev.titulo}</span>
                                                <User className="h-2.5 w-2.5 opacity-0 group-hover/ev:opacity-100 transition-opacity" />
                                            </div>
                                        </TooltipTrigger>
                                        <TooltipContent className="bg-white dark:bg-[#0f0f0f] border-slate-300 dark:border-white/10 p-4 rounded-2xl space-y-2 shadow-3xl">
                                            <div className="flex items-center gap-2">
                                                <div className={cn("h-2 w-2 rounded-full", CAPAS_CALENDARIO[ev.tipo as keyof typeof CAPAS_CALENDARIO].color)} />
                                                <p className="text-[10px] font-black text-slate-800 dark:text-white uppercase tracking-widest">{ev.titulo}</p>
                                            </div>
                                            <div className="flex items-center gap-2 text-slate-500 border-t border-slate-200 dark:border-white/5 pt-2">
                                                <User className="h-3 w-3" />
                                                <p className="text-[9px] font-bold uppercase">Asignado: {ev.responsable}</p>
                                            </div>
                                            <div className="flex items-center gap-2 text-slate-500">
                                                <ShieldAlert className="h-3 w-3 text-amber-500" />
                                                <p className="text-[8px] font-black text-slate-600 uppercase">Integridad: Log de cambios activo</p>
                                            </div>
                                        </TooltipContent>
                                    </Tooltip>
                                ))}
                            </div>

                            {/* Indicador de "Más" */}
                            {eventosDia.length > 4 && (
                                <div className="absolute bottom-2 right-2 text-[8px] font-black text-slate-600 uppercase">
                                    + {eventosDia.length - 4} items
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </TooltipProvider>
    );
}
