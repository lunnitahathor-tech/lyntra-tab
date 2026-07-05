"use client";

import React, { useMemo, useState, useRef, useEffect, useCallback } from "react";
import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import {
    MoreHorizontal, Plus, Sparkles, Inbox,
    Palette, ArrowDownAZ, ArrowUpDown,
    Gauge, Type, FilterX, Hash, Check, Trash2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { TaskCard } from "./TaskCard";
import { InlineTaskCreator } from "./InlineTaskCreator";
import { motion, AnimatePresence } from "framer-motion";

// ── Column Status Colors ──
const COLUMN_COLOR_MAP: Record<string, string> = {
    "INBOX": "#3B82F6",
    "PENDIENTE": "#3B82F6",
    "ENTRANTE": "#3B82F6",
    "INICIADAS": "#3B82F6",
    "TODO": "#F59E0B",
    "TAREAS": "#F59E0B",
    "HACER": "#F59E0B",
    "POR HACER": "#F59E0B",
    "DOING": "#A855F7",
    "PROGRESO": "#A855F7",
    "PROCESO": "#A855F7",
    "EN PROCESO": "#A855F7",
    "EN PROGRESO": "#A855F7",
    "BLOQUEADO": "#EF4444",
    "BLOCKED": "#EF4444",
    "URGENTE": "#EF4444",
    "DONE": "#10B981",
    "HECHO": "#10B981",
    "LISTO": "#10B981",
    "COMPLETADO": "#10B981",
    "FINALIZADO": "#10B981",
    "FINALIZADAS": "#10B981",
    "PRODUCCION": "#10B981",
    "APROBACIÓN": "#D946EF",
    "PENDIENTE DE APROBACIÓN": "#D946EF",
};

const PALETTE_COLORS = [
    "#3B82F6", "#F59E0B", "#A855F7", "#EF4444", "#10B981",
    "#06B6D4", "#EC4899", "#84CC16", "#F97316", "#6366F1",
    "#14B8A6", "#D946EF",
];

type SortMode = "default" | "az" | "priority" | "date";

export type KanbanColumn = {
    id: string;
    name: string;
    kind?: "approval" | "default";
    wip_limit?: number | null;
    color?: string | null;
};

export type KanbanCard = {
    id: string;
    title: string;
    description?: string;
    priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
    due_date?: string;
    assignee_id?: string;
    column_id: string;
    position: number;
    progress: number;
    is_waiting: boolean;
    is_private: boolean;
    [key: string]: any;
};

export interface ColumnProps {
    column: KanbanColumn;
    cards: KanbanCard[];
    canEdit?: boolean;
    companyId?: string;
    onNewTask?: (columnId: string) => void;
    onIASuggest?: (columnName: string) => void;
    onClick?: (card: KanbanCard) => void;
    searchQuery?: string;
    onWipLimitChange?: (columnId: string, wipLimit: number | null) => void;
    onColumnRename?: (columnId: string, newName: string) => void;
    onColumnColorChange?: (columnId: string, color: string) => void;
    onDeleteColumn?: (columnId: string) => void;
}


export function Column({
    column,
    cards,
    canEdit,
    companyId,
    onNewTask,
    onIASuggest,
    onClick,
    searchQuery,
    onWipLimitChange,
    onColumnRename,
    onColumnColorChange,
    onDeleteColumn,
}: ColumnProps) {
    const droppableId = useMemo(() => `column:${column.id}`, [column.id]);
    const { setNodeRef, isOver } = useDroppable({
        id: droppableId,
        data: { columnId: column.id },
    });

    // ── Local State ──
    const [customColor, setCustomColor] = useState<string | null>(column.color || null);
    const [isEditing, setIsEditing] = useState(false);
    const [editName, setEditName] = useState(column.name);
    const [sortMode, setSortMode] = useState<SortMode>("default");
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (isEditing && inputRef.current) {
            inputRef.current.focus();
            inputRef.current.select();
        }
    }, [isEditing]);

    // ── Color Resolution ──
    const headerColor = useMemo(() => {
        if (customColor) return customColor;
        const name = (column.name || "").toUpperCase().trim();
        for (const [key, color] of Object.entries(COLUMN_COLOR_MAP)) {
            if (name.includes(key)) return color;
        }
        return "#6B7280";
    }, [column.name, customColor]);

    // ── Sorted Cards ──
    const PRIORITY_ORDER: Record<string, number> = { URGENT: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };

    const sortedCards = useMemo(() => {
        const copy = [...cards];
        switch (sortMode) {
            case "az":
                return copy.sort((a, b) => a.title.localeCompare(b.title));
            case "priority":
                return copy.sort((a, b) => (PRIORITY_ORDER[a.priority] ?? 9) - (PRIORITY_ORDER[b.priority] ?? 9));
            case "date":
                return copy.sort((a, b) => {
                    if (!a.due_date) return 1;
                    if (!b.due_date) return -1;
                    return new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
                });
            default:
                return copy;
        }
    }, [cards, sortMode]);

    const sortableItems = useMemo(() => {
        const seen = new Set<string>();
        return sortedCards
            .map((c) => String(c.id ?? ""))
            .filter((id) => id && !seen.has(id) && (seen.add(id), true));
    }, [sortedCards]);

    // ── WIP ──
    const isWipExceeded = column.wip_limit != null && cards.length > column.wip_limit;

    const handleRename = useCallback(async () => {
        const trimmed = editName.trim();
        setIsEditing(false);
        if (!trimmed || trimmed === column.name) return;

        onColumnRename?.(column.id, trimmed);

        try {
            const url = `/api/kanban/columns/${column.id}${companyId ? `?companyId=${companyId}` : '?mode=personal'}`;
            const res = await fetch(url, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: trimmed }),
            });
            const result = await res.json();
            if (!result.success) throw new Error(result.error);
            toast.success(`Columna renombrada: "${trimmed}"`);
        } catch (err: any) {
            setEditName(column.name);
            toast.error(`Error al renombrar: ${err.message}`);
        }
    }, [editName, column.name, column.id, companyId, onColumnRename]);

    const handleColorChange = useCallback(async (color: string) => {
        setCustomColor(color);
        onColumnColorChange?.(column.id, color);
        
        try {
            const url = `/api/kanban/columns/${column.id}${companyId ? `?companyId=${companyId}` : '?mode=personal'}`;
            const res = await fetch(url, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ color }),
            });
            const result = await res.json();
            if (!result.success) throw new Error(result.error);
            toast.success("Color guardado en el servidor");
        } catch (err: any) {
            console.error("Color change error:", err);
            toast.error(`Error al guardar color: ${err.message}`);
        }
    }, [column.id, companyId, onColumnColorChange]);

    // Convert hex to rgba for glassmorphism bg
    const hexToRgba = (hex: string, alpha: number) => {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    };

    return (
        <div
            className={cn(
                "w-[340px] flex-shrink-0 flex flex-col h-full rounded-[2.5rem] transition-all duration-500 group relative overflow-hidden",
                "bg-slate-50 dark:bg-black/60",
                isOver && "scale-[1.02] z-10"
            )}
            style={{
                border: `2px solid ${hexToRgba(headerColor, 0.3)}`,
                boxShadow: isOver
                    ? ""
                    : `0 8px 32px rgba(0,0,0,0.05)`,
                backdropFilter: "blur(40px)",
                WebkitBackdropFilter: "blur(40px)",
                ["--column-color" as any]: headerColor,
                ["--column-color-soft" as any]: hexToRgba(headerColor, 0.2),
            }}
            data-column-id={column.id}
        >
            {/* ─── COLORED HEADER BAR ─── */}
            <div
                className="h-[6px] w-full shrink-0 rounded-t-2xl"
                style={{
                    background: `linear-gradient(90deg, ${headerColor}, ${hexToRgba(headerColor, 0.6)})`,
                }}
            />

            {/* ─── STICKY HEADER CONTENT ─── */}
            <div
                className="px-4 py-3 flex items-center justify-between sticky top-0 z-30"
                style={{
                    background: hexToRgba(headerColor, 0.08),
                    backdropFilter: "blur(20px)",
                    borderBottom: `1px solid ${hexToRgba(headerColor, 0.1)}`,
                }}
            >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    {/* Color dot */}
                    <div
                        className={cn(
                            "h-2.5 w-2.5 rounded-full shrink-0 ring-2 ring-offset-1 ring-offset-transparent",
                            cards.length > 0 && "shadow-sm dark:shadow-[0_0_8px_var(--dot-glow)]"
                        )}
                        style={{
                            backgroundColor: headerColor,
                            ["--dot-glow" as any]: hexToRgba(headerColor, 0.5),
                            boxShadow: `0 0 0 2px ${hexToRgba(headerColor, 0.3)}`,
                        }}
                    />

                    {isEditing ? (
                        <input
                            ref={inputRef}
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            onBlur={handleRename}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") handleRename();
                                if (e.key === "Escape") {
                                    setEditName(column.name);
                                    setIsEditing(false);
                                }
                            }}
                            className="text-[12px] font-extrabold text-slate-800 dark:text-white uppercase tracking-wider bg-transparent border-b-2 outline-none w-full py-0.5"
                            style={{ borderColor: headerColor }}
                        />
                    ) : (
                        <h3
                            className="text-[12px] font-black text-slate-800 dark:text-white uppercase tracking-[0.2em] italic truncate cursor-default select-none"
                            onDoubleClick={() => canEdit && setIsEditing(true)}
                            title="Doble click para editar"
                        >
                            {column.name}
                        </h3>
                    )}

                    {/* Count badge */}
                    <span
                        className="text-[10px] font-black px-2.5 py-0.5 rounded-full shrink-0 tabular-nums shadow-sm"
                        style={{
                            backgroundColor: hexToRgba(headerColor, 0.3),
                            color: "white",
                            border: `1px solid ${hexToRgba(headerColor, 0.4)}`,
                        }}
                    >
                        {cards.length}
                    </span>

                    {/* WIP badge */}
                    {column.wip_limit != null && (
                        <span className={cn(
                            "text-[8px] font-black px-2 py-0.5 rounded-full border shrink-0",
                            isWipExceeded
                                ? "bg-red-500/20 text-red-400 border-red-500/40 animate-pulse"
                                : "bg-slate-200 dark:bg-white/10 text-white border-white/20"
                        )}>
                            <Gauge className="inline h-2.5 w-2.5 mr-0.5" />
                            WIP {column.wip_limit}
                        </span>
                    )}
                </div>

                {/* ─── CONTEXT MENU "⋯" ─── */}
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-slate-500 dark:text-white/30 hover:text-white hover:bg-slate-200 dark:bg-white/10 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                        >
                            <MoreHorizontal size={14} />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56 bg-white dark:bg-[#111111] border-slate-300 dark:border-white/10 rounded-xl p-1.5 shadow-2xl">
                        <DropdownMenuLabel className="text-[9px] font-black uppercase tracking-[0.2em] text-white/25 px-3 py-1.5">
                            Opciones de Columna
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator className="bg-slate-100 dark:bg-white/5" />

                        {/* Rename */}
                        {canEdit && (
                            <DropdownMenuItem
                                className="rounded-lg text-[11px] font-bold text-slate-700 dark:text-white/70 hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 px-3 py-2.5 gap-2.5 cursor-pointer"
                                onClick={() => setIsEditing(true)}
                            >
                                <Type className="h-3.5 w-3.5 text-blue-400" />
                                Renombrar
                            </DropdownMenuItem>
                        )}

                        {/* Color Picker */}
                        <DropdownMenuSub>
                            <DropdownMenuSubTrigger className="rounded-lg text-[11px] font-bold text-slate-700 dark:text-white/70 hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 px-3 py-2.5 gap-2.5">
                                <Palette className="h-3.5 w-3.5 text-pink-400" />
                                Cambiar Color
                            </DropdownMenuSubTrigger>
                            <DropdownMenuSubContent className="bg-white dark:bg-[#111111] border-slate-300 dark:border-white/10 rounded-xl p-3 shadow-2xl">
                                <div className="grid grid-cols-4 gap-2.5">
                                    {PALETTE_COLORS.map((color) => (
                                        <button
                                            key={color}
                                            onClick={() => handleColorChange(color)}
                                            className={cn(
                                                "w-8 h-8 rounded-lg border-2 transition-all hover:scale-110 relative",
                                                customColor === color ? "border-white ring-2 ring-white/30 scale-110" : "border-transparent hover:border-white/30"
                                            )}
                                            style={{ backgroundColor: color }}
                                        >
                                            {customColor === color && (
                                                <Check className="absolute inset-0 m-auto h-3.5 w-3.5 text-slate-800 dark:text-white drop-shadow-md" />
                                            )}
                                        </button>
                                    ))}
                                </div>
                            </DropdownMenuSubContent>
                        </DropdownMenuSub>

                        <DropdownMenuSeparator className="bg-slate-100 dark:bg-white/5" />

                        {/* Sort Options */}
                        <DropdownMenuSub>
                            <DropdownMenuSubTrigger className="rounded-lg text-[11px] font-bold text-slate-700 dark:text-white/70 hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 px-3 py-2.5 gap-2.5">
                                <ArrowUpDown className="h-3.5 w-3.5 text-amber-400" />
                                Ordenar
                                {sortMode !== "default" && (
                                    <span className="ml-auto text-[8px] font-black text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded">
                                        Activo
                                    </span>
                                )}
                            </DropdownMenuSubTrigger>
                            <DropdownMenuSubContent className="bg-white dark:bg-[#111111] border-slate-300 dark:border-white/10 rounded-xl p-1.5 shadow-2xl">
                                {([
                                    { key: "default", label: "Por posición", icon: Hash },
                                    { key: "az", label: "A → Z", icon: ArrowDownAZ },
                                    { key: "priority", label: "Por prioridad", icon: ArrowUpDown },
                                    { key: "date", label: "Por fecha", icon: ArrowDownAZ },
                                ] as const).map((opt) => (
                                    <DropdownMenuItem
                                        key={opt.key}
                                        className={cn(
                                            "rounded-lg text-[11px] font-bold px-3 py-2 gap-2.5 cursor-pointer",
                                            sortMode === opt.key ? "text-white bg-slate-200 dark:bg-white/10" : "text-slate-700 dark:text-white/50 hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5"
                                        )}
                                        onClick={() => setSortMode(opt.key)}
                                    >
                                        <opt.icon className="h-3 w-3" />
                                        {opt.label}
                                        {sortMode === opt.key && <Check className="h-3 w-3 ml-auto text-emerald-400" />}
                                    </DropdownMenuItem>
                                ))}
                            </DropdownMenuSubContent>
                        </DropdownMenuSub>

                        {/* WIP Limit */}
                        {canEdit && (
                            <DropdownMenuSub>
                                <DropdownMenuSubTrigger className="rounded-lg text-[11px] font-bold text-slate-700 dark:text-white/70 hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 px-3 py-2.5 gap-2.5">
                                    <Gauge className="h-3.5 w-3.5 text-cyan-400" />
                                    Limitar WIP
                                </DropdownMenuSubTrigger>
                                <DropdownMenuSubContent className="bg-white dark:bg-[#111111] border-slate-300 dark:border-white/10 rounded-xl p-1.5 shadow-2xl">
                                    {[null, 3, 5, 8, 10, 15].map((limit) => (
                                        <DropdownMenuItem
                                            key={String(limit)}
                                            className={cn(
                                                "rounded-lg text-[11px] font-bold px-3 py-2 gap-2.5 cursor-pointer",
                                                column.wip_limit === limit ? "text-white bg-slate-200 dark:bg-white/10" : "text-slate-700 dark:text-white/50 hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5"
                                            )}
                                            onClick={() => onWipLimitChange?.(column.id, limit)}
                                        >
                                            {limit === null ? "Sin límite" : `${limit} tarjetas`}
                                            {column.wip_limit === limit && <Check className="h-3 w-3 ml-auto text-emerald-400" />}
                                        </DropdownMenuItem>
                                    ))}
                                </DropdownMenuSubContent>
                            </DropdownMenuSub>
                        )}

                        <DropdownMenuSeparator className="bg-slate-100 dark:bg-white/5" />

                        {/* Clear Sort */}
                        <DropdownMenuItem
                            className="rounded-lg text-[11px] font-bold text-slate-700 dark:text-white/50 hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 px-3 py-2.5 gap-2.5 cursor-pointer"
                            onClick={() => setSortMode("default")}
                        >
                            <FilterX className="h-3.5 w-3.5 text-slate-500 dark:text-white/30" />
                            Limpiar Filtros
                        </DropdownMenuItem>

                        {/* IA */}
                        <DropdownMenuItem
                            className="rounded-lg text-[11px] font-bold text-slate-700 dark:text-white/70 hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 px-3 py-2.5 gap-2.5 cursor-pointer"
                            onClick={() => onIASuggest?.(column.name)}
                        >
                            <Sparkles className="h-3.5 w-3.5 text-[#C448FA]" />
                            Optimizar con IA
                        </DropdownMenuItem>

                        {/* Delete Column (Admin only) */}
                        {canEdit && onDeleteColumn && (
                            <>
                                <DropdownMenuSeparator className="bg-slate-100 dark:bg-white/5" />
                                <DropdownMenuItem
                                    className="rounded-lg text-[11px] font-bold text-red-400 hover:bg-red-500/10 px-3 py-2.5 gap-2.5 cursor-pointer"
                                    onClick={() => {
                                        const ok = window.confirm(`¿Eliminar la columna "${column.name}"?\n\nTodas las tareas de esta columna se perderán. Esta acción no se puede deshacer.`);
                                        if (ok) onDeleteColumn(column.id);
                                    }}
                                >
                                    <Trash2 className="h-3.5 w-3.5" />
                                    Eliminar Columna
                                </DropdownMenuItem>
                            </>
                        )}
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            {/* ─── QUICK ADD ─── */}
            {canEdit && (
                <div className="px-4 py-2" style={{ borderBottom: `1px solid ${hexToRgba(headerColor, 0.08)}` }}>
                    <InlineTaskCreator
                        columnId={column.id}
                        companyId={companyId}
                        headerColor={headerColor}
                        onSuccess={(newCard) => {
                            // The parent KanbanBoard will pick this up via Supabase Realtime
                            // But we can also trigger a local refresh if needed
                        }}
                    />
                </div>
            )}

            {/* ─── CARDS AREA (SCROLLABLE GLASSMORPHISM BODY) ─── */}
            <div
                ref={setNodeRef}
                className={cn(
                    "flex-1 px-3 py-3 overflow-y-auto custom-scrollbar transition-all duration-300",
                    isOver && "ring-1 ring-inset"
                )}
                style={{
                    ...(isOver ? { ringColor: hexToRgba(headerColor, 0.3) } as any : {}),
                }}
            >
                <div className="space-y-2.5">
                    <SortableContext items={sortableItems} strategy={verticalListSortingStrategy}>
                        <AnimatePresence mode="popLayout">
                            {sortedCards.length === 0 ? (
                                <motion.div
                                    key="empty"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 0.5 }}
                                    exit={{ opacity: 0 }}
                                    className="h-32 flex flex-col items-center justify-center border-2 border-dashed rounded-[2rem] mt-2"
                                    style={{ borderColor: hexToRgba(headerColor, 0.15) }}
                                >
                                    <Inbox size={20} className="mb-2" style={{ color: headerColor }} />
                                    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-800 dark:text-white">
                                        Drop Zone
                                    </span>
                                </motion.div>
                            ) : (
                                sortedCards.map((card) => (
                                    <TaskCard
                                        key={card.id}
                                        card={card}
                                        searchQuery={searchQuery}
                                        onClick={() => onClick?.(card)}
                                    />
                                ))
                            )}
                        </AnimatePresence>
                    </SortableContext>

                    {/* Bottom add button */}
                    {canEdit && sortedCards.length > 0 && (
                        <button
                            type="button"
                            className="w-full py-4 rounded-[1.8rem] border border-dashed border-slate-300 dark:border-white/10 text-slate-500 dark:text-white/40 flex items-center justify-center gap-3 hover:bg-slate-200 dark:hover:bg-white/10 hover:border-slate-400 dark:hover:border-white/20 hover:text-slate-800 dark:hover:text-white transition-all group/add"
                            onClick={() => onNewTask?.(column.id)}
                            aria-label={`Crear nueva tarea en ${column.name}`}
                        >
                            <div className="h-6 w-6 rounded-lg bg-slate-100 dark:bg-white/5 flex items-center justify-center group-hover/add:bg-white/20 transition-colors">
                                <Plus size={12} className="text-slate-600 dark:text-white" />
                            </div>
                            <span className="text-[9px] font-black uppercase tracking-[0.2em]">Nueva Tarea</span>
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}