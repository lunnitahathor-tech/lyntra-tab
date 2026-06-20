"use client";

import React from "react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { AssigneeChip } from "./AssigneeChip";
import { Badge } from "@/components/ui/badge";
import { Calendar, MoreHorizontal, Plus } from "lucide-react";

interface SprintCard {
    id: string;
    title: string;
    description?: string;
    priority: string;
    due_date?: string;
    assignee_id?: string;
    column_id: string;
    progress: number;
    column_name?: string;
}

interface SprintViewProps {
    cards: SprintCard[];
    sprintName?: string;
}

const getStatusColor = (columnName: string) => {
    const name = columnName.toUpperCase();
    if (name.includes("DONE") || name.includes("HECHO") || name.includes("LISTO") || name.includes("FINALIZADO") || name.includes("PRODUCCION")) {
        return "bg-white dark:bg-[#00D26A] text-white"; // Green
    }
    if (name.includes("PENDIENTE") || name.includes("INBOX") || name.includes("ENTRANTE")) {
        return "bg-slate-700 text-white/50"; // Greyish
    }
    if (name.includes("PROGRESO") || name.includes("TODO") || name.includes("PROCESO")) {
        return "bg-[#FFAD00] text-black font-bold"; // Orange/Yellow
    }
    return "bg-[#7C3AED] text-white"; // Default Purple
};

export function SprintView({ cards, sprintName = "Sprint 1.0" }: SprintViewProps) {
    return (
        <div className="flex flex-col w-full bg-white dark:bg-[#0A0A0A] rounded-2xl border border-slate-200 dark:border-white/5 overflow-hidden mt-6 shadow-2xl">
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-white/[0.02]">
                <h2 className="text-slate-700 dark:text-white/60 text-sm font-medium tracking-tight">Sprint management</h2>
            </div>

            {/* Table Area */}
            <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                    <thead>
                        <tr className="border-b border-slate-200 dark:border-white/5">
                            <th className="text-left px-6 py-4">
                                <span className="text-xl font-bold text-[#3B82F6]">{sprintName}</span>
                            </th>
                            <th className="px-4 py-4 text-[10px] font-bold text-slate-500 dark:text-white/30 uppercase tracking-widest text-center w-32">Owner</th>
                            <th className="px-4 py-4 text-[10px] font-bold text-slate-500 dark:text-white/30 uppercase tracking-widest text-center w-48">Timeline</th>
                            <th className="px-4 py-4 text-[10px] font-bold text-slate-500 dark:text-white/30 uppercase tracking-widest text-center w-40">Status</th>
                            <th className="px-4 py-4 text-[10px] font-bold text-slate-500 dark:text-white/30 uppercase tracking-widest text-center w-32">Date</th>
                            <th className="px-4 py-4 text-[10px] font-bold text-slate-500 dark:text-white/30 uppercase tracking-widest text-center w-10">
                                <Plus size={14} className="mx-auto cursor-pointer hover:text-slate-800 dark:text-white transition-colors" />
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {cards.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="py-12 text-center text-slate-500 dark:text-white/20 text-xs font-bold uppercase tracking-[0.2em]">
                                    No hay tareas en este sprint
                                </td>
                            </tr>
                        ) : (
                            cards.map((card) => (
                                <tr key={card.id} className="group border-b border-slate-200 dark:border-white/5 hover:bg-white/[0.01] transition-colors relative">
                                    {/* Vertical accent line */}
                                    <td className="relative px-6 py-4">
                                        <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-[#3B82F6] opacity-0 group-hover:opacity-100 transition-opacity" />
                                        <span className="text-sm font-medium text-slate-700 dark:text-white/90 truncate max-w-[400px] block">
                                            {card.title}
                                        </span>
                                    </td>

                                    {/* Owner */}
                                    <td className="px-4 py-4 border-l border-slate-200 dark:border-white/5">
                                        <div className="flex justify-center">
                                            {card.assignee_id ? (
                                                <AssigneeChip userId={card.assignee_id} size="sm" />
                                            ) : (
                                                <div className="h-7 w-7 rounded-full bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10" />
                                            )}
                                        </div>
                                    </td>

                                    {/* Timeline (Progress Bar) */}
                                    <td className="px-4 py-4 border-l border-slate-200 dark:border-white/5">
                                        <div className="flex flex-col gap-1 items-center px-4">
                                            <div className="h-2.5 w-full bg-[#2D3241] rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-[#3B82F6] transition-all duration-1000 ease-out"
                                                    style={{ width: `${card.progress}%` }}
                                                />
                                            </div>
                                            <span className="text-[8px] font-black text-slate-500 dark:text-white/20 uppercase tracking-tighter">
                                                {card.progress}% COMPLETADO
                                            </span>
                                        </div>
                                    </td>

                                    {/* Status */}
                                    <td className="px-4 py-4 border-l border-slate-200 dark:border-white/5">
                                        <div className="flex justify-center">
                                            <div className={cn(
                                                "px-4 py-2 rounded-sm text-[10px] font-bold uppercase tracking-wider text-center min-w-[120px]",
                                                getStatusColor(card.column_name || "")
                                            )}>
                                                {card.column_name || "Sin estado"}
                                            </div>
                                        </div>
                                    </td>

                                    {/* Date */}
                                    <td className="px-4 py-4 border-l border-slate-200 dark:border-white/5 border-r">
                                        <div className="text-center">
                                            <span className="text-xs font-bold text-slate-700 dark:text-white/60">
                                                {card.due_date ? format(new Date(card.due_date), "MMM dd", { locale: es }) : "—"}
                                            </span>
                                        </div>
                                    </td>

                                    {/* Actions */}
                                    <td className="px-2 py-4 text-center">
                                        <MoreHorizontal size={14} className="text-slate-500 dark:text-white/20 mx-auto cursor-pointer hover:text-white transition-colors" />
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Scroll Indicator (Stylized as in image) */}
            <div className="h-1 w-full bg-slate-50 dark:bg-white/[0.02] relative overflow-hidden">
                <div className="absolute top-0 left-0 h-full w-24 bg-slate-200 dark:bg-white/10 rounded-full" />
            </div>
        </div>
    );
}
