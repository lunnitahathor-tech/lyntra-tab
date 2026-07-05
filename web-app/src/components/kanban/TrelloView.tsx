"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
    DndContext,
    DragOverlay,
    closestCorners,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragStartEvent,
    DragEndEvent,
    defaultDropAnimationSideEffects,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { Column } from "./Column";
import { TaskCard } from "./TaskCard";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { Zap, Activity as ActivityIcon, ChevronRight } from "lucide-react";
import { ActivitySidebar } from "./ActivitySidebar";
import { cn } from "@/lib/utils";

type ColumnType = { id: string; position: number; name?: string | null; kind?: "approval" | "default"; wip_limit?: number | null; color?: string | null };

type CardType = {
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
    is_archived?: boolean | null;
    board_id?: string | null;
    [key: string]: any;
};

interface TrelloViewProps {
    initialColumns: ColumnType[];
    initialCards: CardType[];
    boardId: string;
    companyId?: string;
    canEdit: boolean;
    searchQuery?: string;
    onCardClick?: (card: CardType) => void;
    onNewTask?: (columnId?: string) => void;
}

function normalizeColumnPositions(cards: CardType[], columnId: string) {
    const inCol = cards
        .filter((c) => c.column_id === columnId && !c.is_archived)
        .sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
    const map = new Map<string, number>();
    inCol.forEach((c, idx) => map.set(c.id, idx));
    return map;
}

function isColumnDropId(id: string) { return id.startsWith("column:"); }
function toColumnIdFromDropId(id: string) { return id.replace(/^column:/, ""); }

export function TrelloView({
    initialColumns,
    initialCards,
    boardId,
    companyId,
    canEdit,
    searchQuery,
    onCardClick,
    onNewTask,
}: TrelloViewProps) {
    const [cards, setCards] = useState<CardType[]>(initialCards);
    const [activeCard, setActiveCard] = useState<CardType | null>(null);
    const [localColumns, setLocalColumns] = useState(initialColumns);
    const [showActivityFeed, setShowActivityFeed] = useState(false);

    const columnsForUI = useMemo(() => {
        return [...localColumns]
            .sort((a, b) => a.position - b.position)
            .map((c) => ({
                id: String(c.id),
                name: (c.name ?? "").trim() || "Columna",
                kind: c.kind,
                wip_limit: c.wip_limit,
                color: c.color,
            }));
    }, [localColumns]);

    const handleWipLimitChange = useCallback(async (columnId: string, wipLimit: number | null) => {
        setLocalColumns(prev => prev.map(c =>
            c.id === columnId ? { ...c, wip_limit: wipLimit } : c
        ));
        try {
            const url = `/api/kanban/columns/${columnId}${companyId ? `?companyId=${companyId}` : '?mode=personal'}`;
            const res = await fetch(url, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ wip_limit: wipLimit }),
            });
            const result = await res.json();
            if (!result.success) throw new Error(result.error);
            toast.success(wipLimit != null ? `WIP Limit: ${wipLimit}` : 'WIP Limit eliminado');
        } catch (err: any) {
            setLocalColumns(prev => prev.map(c =>
                c.id === columnId ? { ...c, wip_limit: initialColumns.find(ic => ic.id === columnId)?.wip_limit } : c
            ));
            toast.error(`Error al actualizar WIP: ${err.message}`);
        }
    }, [companyId, initialColumns]);

    const handleColumnRename = useCallback((columnId: string, newName: string) => {
        setLocalColumns(prev => prev.map(c =>
            c.id === columnId ? { ...c, name: newName } : c
        ));
    }, []);

    const handleColumnColorChange = useCallback((columnId: string, color: string) => {
        setLocalColumns(prev => prev.map(c =>
            c.id === columnId ? { ...c, color } : c
        ));
    }, []);

    const handleDeleteColumn = useCallback(async (columnId: string) => {
        const prevColumns = [...localColumns];
        setLocalColumns(prev => prev.filter(c => c.id !== columnId));
        // Also remove cards in that column
        setCards(prev => prev.filter(c => c.column_id !== columnId));

        try {
            const url = `/api/kanban/columns/${columnId}${companyId ? `?companyId=${companyId}` : '?mode=personal'}`;
            const res = await fetch(url, { method: 'DELETE' });
            const result = await res.json();
            if (!result.success) throw new Error(result.error);
            toast.success("Columna eliminada");
        } catch (err: any) {
            setLocalColumns(prevColumns);
            toast.error(`Error al eliminar columna: ${err.message}`);
        }
    }, [companyId, localColumns]);

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
    );

    useEffect(() => { setCards(initialCards); }, [initialCards]);

    const getCardsByColumn = useCallback(
        (columnId: string) => {
            return cards
                .filter((c) => c.column_id === columnId && !c.is_archived)
                .sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
        },
        [cards]
    );

    const handleDragStart = useCallback(
        (event: DragStartEvent) => {
            if (!canEdit) return;
            const card = cards.find((c) => c.id === String(event.active.id));
            if (card) setActiveCard(card);
        },
        [canEdit, cards]
    );

    const handleDragOver = useCallback((event: any) => {
        const { active, over } = event;
        if (!over || !canEdit) return;
        const activeId = String(active.id);
        const overId = String(over.id);
        const activeCardObj = cards.find((c) => c.id === activeId);
        if (!activeCardObj) return;
        const targetColId = isColumnDropId(overId) ? toColumnIdFromDropId(overId) : cards.find(c => c.id === overId)?.column_id;
        if (targetColId && activeCardObj.column_id !== targetColId) {
            setCards((prev) => prev.map(c => c.id === activeId ? { ...c, column_id: targetColId } : c));
        }
    }, [canEdit, cards]);

    const handleDragEnd = useCallback(
        async (event: DragEndEvent) => {
            const { active, over } = event;
            setActiveCard(null);
            if (!over || !canEdit) return;
            const activeId = String(active.id);
            let overId = String(over.id);
            if (isColumnDropId(overId)) overId = toColumnIdFromDropId(overId);
            if (activeId === overId) return;
            const activeCardObj = cards.find((c) => c.id === activeId);
            if (!activeCardObj) return;
            const overColumn = columnsForUI.find((col) => String(col.id) === overId);
            let targetColumnId = "";
            let insertBeforeCardId: string | null = null;
            if (overColumn) {
                targetColumnId = String(overColumn.id);
            } else {
                const overCard = cards.find((c) => c.id === overId);
                if (!overCard) return;
                targetColumnId = overCard.column_id;
                insertBeforeCardId = overCard.id;
            }
            const oldCards = cards;
            const sourceColumnId = activeCardObj.column_id;

            // WIP Limit check
            const isMovingToNewColumn = sourceColumnId !== targetColumnId;
            if (isMovingToNewColumn) {
                const targetCol = columnsForUI.find(c => c.id === targetColumnId);
                if (targetCol?.wip_limit != null) {
                    const currentCount = cards.filter(
                        c => c.column_id === targetColumnId && c.id !== activeId && !c.is_archived
                    ).length;
                    if (currentCount >= targetCol.wip_limit) {
                        toast.error(
                            `⚠ Límite WIP alcanzado — "${targetCol.name}" acepta máximo ${targetCol.wip_limit} tarjeta${targetCol.wip_limit !== 1 ? 's' : ''}.`,
                            { duration: 4000 }
                        );
                        return;
                    }
                }
            }

            const withoutActive = cards.filter((c) => c.id !== activeId);
            const dest = withoutActive
                .filter((c) => c.column_id === targetColumnId && !c.is_archived)
                .sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
            let insertIndex = dest.length;
            if (insertBeforeCardId) {
                const idx = dest.findIndex((c) => c.id === insertBeforeCardId);
                insertIndex = idx >= 0 ? idx : dest.length;
            }
            const nextActive: CardType = { ...activeCardObj, column_id: targetColumnId };
            const newDest = [...dest.slice(0, insertIndex), nextActive, ...dest.slice(insertIndex)];
            const newDestWithPositions = newDest.map((c, idx) => ({ ...c, position: idx }));
            let updated = [...withoutActive];
            updated = updated.filter((c) => c.column_id !== targetColumnId).concat(newDestWithPositions);
            if (activeCardObj.column_id !== targetColumnId) {
                const map = normalizeColumnPositions(updated, activeCardObj.column_id);
                updated = updated.map((c) =>
                    c.column_id === activeCardObj.column_id && map.has(c.id) ? { ...c, position: map.get(c.id)! } : c
                );
            }
            setCards(updated);

            const persisted = newDestWithPositions.find((c) => c.id === activeId);
            const finalPosition = persisted ? persisted.position : 0;

            // ── USE API ROUTE instead of direct Prisma call ──
            try {
                const url = `/api/kanban/cards/${activeId}${companyId ? `?companyId=${companyId}` : ''}`;
                const res = await fetch(url, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        column_id: targetColumnId,
                        position: finalPosition,
                    }),
                });
                const result = await res.json();
                if (!result.success) throw new Error(result.error || 'Sync failed');
                toast.success("Operación sincronizada", { duration: 1500 });
            } catch {
                toast.error("Error de sincronización — Revirtiendo");
                setCards(oldCards);
            }
        },
        [canEdit, cards, columnsForUI, companyId]
    );

    return (
        <div className="h-full w-full flex">
            {/* ── KANBAN COLUMNS ── */}
            <div className="flex-1 horizontal-scroll-elite custom-scrollbar pb-4 px-3 pt-3 overflow-x-auto">
                <DndContext
                    sensors={sensors}
                    collisionDetection={closestCorners}
                    onDragStart={handleDragStart}
                    onDragOver={handleDragOver}
                    onDragEnd={handleDragEnd}
                >
                    <div className="flex gap-4 h-full min-w-max">
                        <AnimatePresence>
                            {columnsForUI.map((column) => (
                                <motion.div
                                    key={column.id}
                                    layout
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ duration: 0.4 }}
                                    className="h-full"
                                >
                                    <Column
                                        column={column}
                                        cards={getCardsByColumn(column.id)}
                                        canEdit={canEdit}
                                        companyId={companyId}
                                        searchQuery={searchQuery}
                                        onNewTask={onNewTask}
                                        onClick={onCardClick}
                                        onWipLimitChange={handleWipLimitChange}
                                        onColumnRename={handleColumnRename}
                                        onColumnColorChange={handleColumnColorChange}
                                        onDeleteColumn={handleDeleteColumn}
                                        onIASuggest={(colName) => {
                                            toast.info(`Análisis IA Iniciado: ${colName}...`, {
                                                icon: <Zap className="h-3 w-3 text-[#BC13FE]" />,
                                            });
                                        }}
                                    />
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>

                    <DragOverlay
                        dropAnimation={{
                            sideEffects: defaultDropAnimationSideEffects({
                                styles: { active: { opacity: "0.3" } },
                            }),
                        }}
                    >
                        {activeCard ? (
                            <div className="rotate-2 scale-105 shadow-2xl shadow-black/60 rounded-xl">
                                <TaskCard card={activeCard} />
                            </div>
                        ) : null}
                    </DragOverlay>
                </DndContext>
            </div>

            {/* ── ACTIVITY FEED TOGGLE ── */}
            <button
                onClick={() => setShowActivityFeed(!showActivityFeed)}
                className={cn(
                    "fixed right-0 top-1/2 -translate-y-1/2 z-40 h-10 w-10 rounded-l-xl flex items-center justify-center transition-all shadow-xl",
                    showActivityFeed
                        ? "bg-[#C448FA] text-white"
                        : "bg-[#111] border border-slate-300 dark:border-white/10 border-r-0 text-slate-500 dark:text-white/ hover:text-white hover:bg-[#C448FA]/20"
                )}
                title="Feed de Actividad"
            >
                {showActivityFeed ? (
                    <ChevronRight className="h-4 w-4" />
                ) : (
                    <ActivityIcon className="h-4 w-4" />
                )}
            </button>

            {/* ── ACTIVITY SIDEBAR ── */}
            <AnimatePresence>
                {showActivityFeed && (
                    <motion.div
                        initial={{ width: 0, opacity: 0 }}
                        animate={{ width: 360, opacity: 1 }}
                        exit={{ width: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: "easeInOut" }}
                        className="shrink-0 overflow-hidden"
                    >
                        <ActivitySidebar companyId={companyId || "all"} />
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}