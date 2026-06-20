"use client";

import { useDroppable } from "@dnd-kit/core";
import {
    SortableContext,
    verticalListSortingStrategy,
} from "@dnd-kit/sortable";
// CORRECCIÓN LÍNEA 8: Importación PascalCase para coincidir con el estándar de Lyntra OS
import { KanbanCard } from "@/components/kanban/kanban-card";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Plus, Zap, Inbox } from "lucide-react";
import { cn } from "@/lib/utils";

interface KanbanColumnProps {
    column: {
        id: string;
        name: string;
    };
    cards: any[];
    canEdit?: boolean;
    onDelete?: (id: string) => void;
    onApprove?: (id: string) => void;
    onClick?: (card: any) => void;
    onNewTask?: () => void;
    searchQuery?: string;
}

export function KanbanColumn({
    column,
    cards,
    canEdit,
    onDelete,
    onApprove,
    onClick,
    onNewTask,
    searchQuery
}: KanbanColumnProps) {

    const { setNodeRef, isOver } = useDroppable({
        id: column.id,
    });

    // Mapeo de estilos tácticos por estado
    const columnStyles: Record<string, { shadow: string, dot: string, accent: string, border: string }> = {
        "Iniciadas": {
            dot: "bg-blue-500",
            accent: "border-t-blue-500/50",
            shadow: "shadow-blue-500/5",
            border: "group-hover:border-blue-500/20"
        },
        "En Proceso": {
            dot: "bg-orange-500",
            accent: "border-t-orange-500/50",
            shadow: "shadow-orange-500/5",
            border: "group-hover:border-orange-500/20"
        },
        "Pendiente de Aprobación": {
            dot: "bg-fuchsia-500",
            accent: "border-t-fuchsia-500/50",
            shadow: "shadow-fuchsia-500/5",
            border: "group-hover:border-fuchsia-500/20"
        },
        "Finalizadas": {
            dot: "bg-emerald-500",
            accent: "border-t-emerald-500/50",
            shadow: "shadow-emerald-500/5",
            border: "group-hover:border-emerald-500/20"
        }
    };

    const style = columnStyles[column.name] || {
        dot: "bg-slate-500",
        accent: "border-t-slate-500/50",
        shadow: "shadow-slate-500/5",
        border: "group-hover:border-slate-500/20"
    };

    return (
        <div
            className={cn(
                "w-[350px] flex-shrink-0 flex flex-col max-h-[calc(100vh-220px)] rounded-[2.5rem] border border-slate-300 dark:border-white/10 bg-white dark:bg-zinc-900/40 backdrop-blur-2xl transition-all duration-500 group relative",
                style.shadow,
                style.accent,
                style.border,
                "border-t-2",
                isOver && "bg-white dark:bg-zinc-800/60 scale-[1.02] border-white/20 shadow-2xl z-10"
            )}
        >
            {/* Header táctico con efecto Glass */}
            <div className="p-6 pb-3 flex items-center justify-between sticky top-0 bg-transparent z-20">
                <div className="flex items-center gap-3">
                    <div className={cn(
                        "h-2 w-2 rounded-full",
                        style.dot,
                        cards.length > 0 && "animate-pulse shadow-sm dark:shadow-[0_0_10px_rgba(255,255,255,0.2)]"
                    )} />
                    <h3 className="text-[10px] font-black text-slate-800 dark:text-white uppercase tracking-[0.25em] italic group-hover:opacity-100 transition-opacity">
                        {column.name}
                    </h3>
                    <div className={cn(
                        "px-2.5 py-0.5 rounded-full border text-[9px] font-black transition-colors",
                        cards.length > 8 ? "bg-rose-500/20 border-rose-500/30 text-rose-500" : "bg-slate-200 dark:bg-white/10 border-slate-300 dark:border-white/10 text-white"
                    )}>
                        {cards.length}
                    </div>
                </div>

                <div className="flex items-center gap-1">
                    {column.name === "Pendiente de Aprobación" && (
                        <div className="mr-1 h-6 w-6 rounded-lg bg-fuchsia-500/10 flex items-center justify-center text-fuchsia-500 animate-bounce">
                            <Zap size={10} fill="currentColor" />
                        </div>
                    )}
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 dark:text-white/40 hover:text-white hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 rounded-xl transition-all">
                        <MoreHorizontal size={14} />
                    </Button>
                </div>
            </div>

            {/* Zona de Drop con Scrollbar Optimizada */}
            <div
                ref={setNodeRef}
                className={cn(
                    "flex-1 px-4 py-2 overflow-y-auto custom-scrollbar min-h-[200px] transition-all duration-300",
                    isOver && "bg-muted/20 rounded-b-[2.5rem]"
                )}
            >
                {cards.length === 0 ? (
                    <div className="h-32 flex flex-col items-center justify-center border-2 border-dashed border-border rounded-3xl mt-4 opacity-20 group-hover:opacity-40 transition-opacity">
                        <Inbox size={20} className="text-muted-foreground mb-2" />
                        <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground">Drop Zone</span>
                    </div>
                ) : (
                    <SortableContext
                        items={cards.map((c) => c.id)}
                        strategy={verticalListSortingStrategy}
                    >
                        <div className="space-y-4 py-2">
                            {cards.map((card) => (
                                <KanbanCard
                                    key={card.id}
                                    card={{ ...card, column }}
                                    disabled={!canEdit}
                                    onDelete={onDelete}
                                    onApprove={onApprove}
                                    onClick={onClick}
                                    searchQuery={searchQuery}
                                />
                            ))}
                        </div>
                    </SortableContext>
                )}

                {/* Botón de Creación Rápida */}
                {canEdit && (
                    <button
                        className="w-full mt-4 py-4 rounded-[1.8rem] border border-dashed border-slate-200 dark:border-white/5 text-slate-500 dark:text-white/40 flex items-center justify-center gap-3 hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 hover:border-white/20 hover:text-white transition-all group/btn"
                        onClick={onNewTask}
                    >
                        <div className="h-6 w-6 rounded-lg bg-slate-100 dark:bg-white/5 flex items-center justify-center group-hover/btn:bg-slate-200 dark:bg-white/10 transition-colors">
                            <Plus size={12} className="group-hover/btn:rotate-90 transition-transform duration-500" />
                        </div>
                        <span className="text-[9px] font-black uppercase tracking-[0.2em]">Nueva Tarea</span>
                    </button>
                )}
            </div>

            {/* Decorador de Base */}
            <div className="p-4 flex justify-center">
                <div className="h-1 w-12 rounded-full bg-muted group-hover:w-20 group-hover:bg-muted/80 transition-all duration-700" />
            </div>
        </div>
    );
}