"use client";

import { useMemo, useRef, useState, useEffect } from "react";
import {
    format,
    differenceInCalendarDays,
    addDays,
    startOfMonth,
    endOfMonth,
    eachDayOfInterval,
    isSameDay,
    parseISO,
    isValid,
    startOfDay,
    isWeekend,
    getDay,
} from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight, Calendar, Users, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";

type KanbanColumn = { name?: string | null };
type GanttCard = {
    id: string;
    title?: string | null;
    start_date?: string | null;
    due_date?: string | null;
    priority?: string | null;
    progress?: number | null;
    assignee_name?: string | null;
    assignee_avatar?: string | null;
    column?: KanbanColumn | null;
};

interface GanttChartProps {
    cards: GanttCard[];
    columns: KanbanColumn[];
}

const PRIORITY_COLORS: Record<string, { bar: string; border: string; bg: string }> = {
    URGENT: { bar: "bg-gradient-to-r from-red-600 to-red-500", border: "border-red-500/30", bg: "bg-red-500/10" },
    HIGH: { bar: "bg-gradient-to-r from-amber-600 to-amber-500", border: "border-amber-500/30", bg: "bg-amber-500/10" },
    MEDIUM: { bar: "bg-gradient-to-r from-[#7C3AED] to-[#C448FA]", border: "border-[#C448FA]/30", bg: "bg-[#C448FA]/10" },
    LOW: { bar: "bg-gradient-to-r from-emerald-600 to-emerald-500", border: "border-emerald-500/30", bg: "bg-emerald-500/10" },
};

const PRIORITY_LABELS: Record<string, string> = {
    URGENT: "Urgente",
    HIGH: "Alta",
    MEDIUM: "Media",
    LOW: "Baja",
};

const DAY_COL_WIDTH = 44;

function safeParse(v: string | null | undefined): Date | null {
    if (!v) return null;
    try {
        const d = parseISO(v);
        return isValid(d) ? startOfDay(d) : null;
    } catch {
        return null;
    }
}

export function GanttChart({ cards, columns }: GanttChartProps) {
    const [monthOffset, setMonthOffset] = useState(0);
    const timelineRef = useRef<HTMLDivElement>(null);
    const tableBodyRef = useRef<HTMLDivElement>(null);
    const timelineBodyRef = useRef<HTMLDivElement>(null);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    const today = useMemo(() => startOfDay(new Date()), []);
    const currentMonth = useMemo(() => {
        const d = new Date();
        d.setMonth(d.getMonth() + monthOffset);
        return d;
    }, [monthOffset]);

    const days = useMemo(
        () => eachDayOfInterval({ start: startOfMonth(currentMonth), end: endOfMonth(currentMonth) }),
        [currentMonth]
    );

    // Filter cards with valid dates
    const validCards = useMemo(() => {
        return cards
            .map((c) => {
                const start = safeParse(c.start_date) || safeParse(c.due_date);
                const end = safeParse(c.due_date) || start;
                return { ...c, _start: start, _end: end };
            })
            .filter((c) => c._start && c._end)
            .sort((a, b) => a._start!.getTime() - b._start!.getTime());
    }, [cards]);

    // Sync vertical scrolling of table and timeline
    useEffect(() => {
        const tableBody = tableBodyRef.current;
        const timelineBody = timelineBodyRef.current;
        if (!tableBody || !timelineBody) return;

        const syncScroll = (source: HTMLElement, target: HTMLElement) => {
            const handler = () => {
                target.scrollTop = source.scrollTop;
            };
            source.addEventListener("scroll", handler, { passive: true });
            return () => source.removeEventListener("scroll", handler);
        };

        const unsync1 = syncScroll(tableBody, timelineBody);
        const unsync2 = syncScroll(timelineBody, tableBody);
        return () => { unsync1(); unsync2(); };
    }, []);

    const ROW_HEIGHT = 52;

    const renderBar = (card: (typeof validCards)[0], dayStart: Date) => {
        const start = card._start!;
        const end = card._end!;
        const monthStart = startOfMonth(currentMonth);
        const monthEnd = endOfMonth(currentMonth);

        // Check if bar intersects this month
        if (end < monthStart || start > monthEnd) return null;

        const barStart = start < monthStart ? monthStart : start;
        const barEnd = end > monthEnd ? monthEnd : end;

        const leftDays = differenceInCalendarDays(barStart, monthStart);
        const widthDays = differenceInCalendarDays(barEnd, barStart) + 1;

        const left = leftDays * DAY_COL_WIDTH;
        const width = Math.max(widthDays * DAY_COL_WIDTH - 4, 24);

        const priority = card.priority || "MEDIUM";
        const colors = PRIORITY_COLORS[priority] || PRIORITY_COLORS.MEDIUM;
        const progress = Math.min(Math.max(card.progress || 0, 0), 100);

        return (
            <div
                key={card.id}
                className={cn(
                    "absolute top-1/2 -translate-y-1/2 rounded-lg flex items-center overflow-hidden group/bar cursor-pointer transition-all duration-300 hover:shadow-lg hover:scale-y-[1.1]",
                    colors.bar
                )}
                style={{ left: `${left}px`, width: `${width}px`, height: "32px" }}
                title={`${card.title} — ${format(start, "d MMM", { locale: es })} → ${format(end, "d MMM", { locale: es })}`}
            >
                {/* Progress fill */}
                <div
                    className="absolute inset-y-0 left-0 bg-white/15 transition-all"
                    style={{ width: `${progress}%` }}
                />

                {/* Content */}
                <div className="relative z-10 flex items-center gap-1.5 px-2 w-full min-w-0">
                    {/* Assignee Avatar */}
                    {card.assignee_avatar ? (
                        <img
                            src={card.assignee_avatar}
                            alt=""
                            className="h-5 w-5 rounded-full border border-white/30 shrink-0 shadow-sm"
                        />
                    ) : card.assignee_name ? (
                        <div className="h-5 w-5 rounded-full bg-white/20 border border-white/30 flex items-center justify-center text-[8px] font-black text-slate-800 dark:text-white shrink-0">
                            {card.assignee_name.substring(0, 2).toUpperCase()}
                        </div>
                    ) : null}

                    {width > 80 && (
                        <span className="text-[10px] font-bold text-slate-800 dark:text-white truncate leading-none">
                            {card.title}
                        </span>
                    )}
                </div>

                {/* Progress % on hover */}
                {progress > 0 && (
                    <div className="absolute right-1.5 top-1/2 -translate-y-1/2 bg-white dark:bg-black/40 rounded px-1 text-[8px] font-bold text-slate-800 dark:text-white opacity-0 group-hover/bar:opacity-100 transition-opacity">
                        {progress}%
                    </div>
                )}
            </div>
        );
    };

    if (!mounted) return (
        <div className="flex flex-col h-full bg-white dark:bg-[#0A0A0A] rounded-2xl border border-slate-200 dark:border-white/5 overflow-hidden animate-pulse">
            <div className="h-16 bg-slate-100 dark:bg-white/5 border-b border-slate-200 dark:border-white/5" />
            <div className="flex-1 bg-slate-50 dark:bg-white/[0.02]" />
        </div>
    );

    return (
        <div className="flex flex-col h-full bg-white dark:bg-[#0A0A0A] rounded-2xl border border-slate-200 dark:border-white/5 overflow-hidden">
            {/* Header / Controls */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-white/[0.02]">
                <div className="flex items-center gap-4">
                    <div className="p-2.5 bg-[#C448FA]/10 rounded-xl border border-[#C448FA]/20">
                        <Calendar className="h-5 w-5 text-[#C448FA]" />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-slate-800 dark:text-white capitalize">
                            {format(currentMonth, "MMMM yyyy", { locale: es })}
                        </h3>
                        <p className="text-[11px] text-slate-500 dark:text-white/40 font-medium">
                            {validCards.length} tareas programadas
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setMonthOffset(0)}
                        className="h-9 w-auto px-3 rounded-lg text-[11px] font-bold text-slate-700 dark:text-white/50 hover:text-white hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5"
                    >
                        Hoy
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setMonthOffset((p) => p - 1)}
                        className="h-9 w-9 rounded-lg text-slate-700 dark:text-white/50 hover:text-white hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5"
                    >
                        <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setMonthOffset((p) => p + 1)}
                        className="h-9 w-9 rounded-lg text-slate-700 dark:text-white/50 hover:text-white hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5"
                    >
                        <ChevronRight className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            {/* Split View: Table + Timeline */}
            <div className="flex flex-1 overflow-hidden">
                {/* LEFT: Data Table (Fixed) */}
                <div className="w-[380px] shrink-0 border-r border-slate-200 dark:border-white/5 flex flex-col">
                    {/* Table Header */}
                    <div className="grid grid-cols-[1fr_100px_80px] gap-0 border-b border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-white/[0.02]">
                        <div className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-white/40">
                            Tarea
                        </div>
                        <div className="px-3 py-3 text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-white/40 text-center">
                            Responsable
                        </div>
                        <div className="px-3 py-3 text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-white/40 text-center">
                            Fechas
                        </div>
                    </div>

                    {/* Table Body */}
                    <div ref={tableBodyRef} className="flex-1 overflow-y-auto custom-scrollbar">
                        {validCards.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-40 opacity-20">
                                <Clock className="h-8 w-8 mb-2" />
                                <p className="text-xs font-semibold uppercase tracking-widest text-slate-700 dark:text-white/50">
                                    Sin tareas programadas
                                </p>
                            </div>
                        ) : (
                            validCards.map((card) => {
                                const priority = card.priority || "MEDIUM";
                                const colors = PRIORITY_COLORS[priority] || PRIORITY_COLORS.MEDIUM;

                                return (
                                    <div
                                        key={card.id}
                                        className="grid grid-cols-[1fr_100px_80px] gap-0 border-b border-white/[0.03] hover:bg-slate-50 dark:bg-white/[0.02] transition-colors group"
                                        style={{ height: ROW_HEIGHT }}
                                    >
                                        {/* Task Name + Priority */}
                                        <div className="flex items-center gap-3 px-4 min-w-0">
                                            <div className={cn("h-2 w-2 rounded-full shrink-0", colors.bar)} />
                                            <div className="min-w-0 flex-1">
                                                <p className="text-xs font-semibold text-slate-800 dark:text-white truncate leading-tight">
                                                    {card.title}
                                                </p>
                                                <p className="text-[10px] text-slate-500 dark:text-white/30 font-medium truncate">
                                                    {card.column?.name || "Sin columna"} · {PRIORITY_LABELS[priority] || priority}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Assignee */}
                                        <div className="flex items-center justify-center px-2">
                                            {card.assignee_avatar ? (
                                                <div className="flex items-center gap-1.5">
                                                    <img
                                                        src={card.assignee_avatar}
                                                        alt=""
                                                        className="h-6 w-6 rounded-full border border-slate-300 dark:border-white/10"
                                                    />
                                                    {card.assignee_name && (
                                                        <span className="text-[10px] font-semibold text-slate-700 dark:text-white/60 truncate max-w-[60px]">
                                                            {card.assignee_name.split(" ")[0]}
                                                        </span>
                                                    )}
                                                </div>
                                            ) : card.assignee_name ? (
                                                <div className="flex items-center gap-1.5">
                                                    <div className="h-6 w-6 rounded-full bg-[#C448FA]/20 border border-[#C448FA]/30 flex items-center justify-center text-[9px] font-bold text-[#C448FA]">
                                                        {card.assignee_name.substring(0, 2).toUpperCase()}
                                                    </div>
                                                    <span className="text-[10px] font-semibold text-slate-700 dark:text-white/60 truncate max-w-[60px]">
                                                        {card.assignee_name.split(" ")[0]}
                                                    </span>
                                                </div>
                                            ) : (
                                                <div className="h-6 w-6 rounded-full bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 flex items-center justify-center">
                                                    <Users className="h-3 w-3 text-slate-500 dark:text-white/20" />
                                                </div>
                                            )}
                                        </div>

                                        {/* Dates */}
                                        <div className="flex items-center justify-center">
                                            <div className="text-center">
                                                <p className="text-[10px] font-semibold text-slate-700 dark:text-white/50 leading-tight">
                                                    {card._start ? format(card._start, "d MMM", { locale: es }) : "—"}
                                                </p>
                                                <p className="text-[9px] text-white/25">
                                                    {card._end ? format(card._end, "d MMM", { locale: es }) : ""}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>

                {/* RIGHT: Timeline (Scrollable) */}
                <div className="flex-1 flex flex-col overflow-hidden">
                    {/* Day Headers */}
                    <div className="flex border-b border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-white/[0.02] shrink-0 overflow-hidden">
                        <div
                            className="flex"
                            style={{ width: days.length * DAY_COL_WIDTH, minWidth: "100%" }}
                        >
                            {days.map((day) => {
                                const isToday = isSameDay(day, today);
                                const isWknd = isWeekend(day);
                                return (
                                    <div
                                        key={day.toISOString()}
                                        className={cn(
                                            "flex flex-col items-center justify-center py-2 border-r border-white/[0.03] shrink-0",
                                            isToday && "bg-[#C448FA]/10",
                                            isWknd && !isToday && "bg-white/[0.01]"
                                        )}
                                        style={{ width: DAY_COL_WIDTH }}
                                    >
                                        <span
                                            className={cn(
                                                "text-[9px] font-semibold uppercase",
                                                isToday ? "text-[#C448FA]" : isWknd ? "text-slate-500 dark:text-white/20" : "text-white/35"
                                            )}
                                        >
                                            {format(day, "EEE", { locale: es })}
                                        </span>
                                        <span
                                            className={cn(
                                                "text-xs font-bold mt-0.5",
                                                isToday
                                                    ? "bg-[#C448FA] text-white rounded-full h-5 w-5 flex items-center justify-center text-[10px]"
                                                    : isWknd ? "text-white/15" : "text-white/50"
                                            )}
                                        >
                                            {format(day, "d")}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Timeline Body */}
                    <div ref={timelineBodyRef} className="flex-1 overflow-auto custom-scrollbar relative">
                        <div
                            className="relative"
                            style={{
                                width: days.length * DAY_COL_WIDTH,
                                minWidth: "100%",
                                minHeight: validCards.length * ROW_HEIGHT,
                            }}
                        >
                            {/* Grid Lines */}
                            {days.map((day) => {
                                const isToday = isSameDay(day, today);
                                const isWknd = isWeekend(day);
                                const left = differenceInCalendarDays(day, days[0]) * DAY_COL_WIDTH;
                                return (
                                    <div
                                        key={day.toISOString()}
                                        className={cn(
                                            "absolute top-0 bottom-0 border-r border-white/[0.03]",
                                            isToday && "bg-[#C448FA]/5",
                                            isWknd && !isToday && "bg-white/[0.01]"
                                        )}
                                        style={{ left, width: DAY_COL_WIDTH }}
                                    />
                                );
                            })}

                            {/* Today Marker */}
                            {days.some((d) => isSameDay(d, today)) && (
                                <div
                                    className="absolute top-0 bottom-0 w-[2px] bg-[#C448FA] z-20 opacity-60"
                                    style={{
                                        left:
                                            differenceInCalendarDays(today, days[0]) * DAY_COL_WIDTH +
                                            DAY_COL_WIDTH / 2,
                                    }}
                                >
                                    <div className="absolute -top-0.5 left-1/2 -translate-x-1/2 h-2 w-2 rounded-full bg-[#C448FA] shadow-sm dark:shadow-[0_0_8px_#C448FA]" />
                                </div>
                            )}

                            {/* Row lines + Bars */}
                            {validCards.map((card, i) => (
                                <div
                                    key={card.id}
                                    className="absolute left-0 right-0 border-b border-white/[0.03]"
                                    style={{ top: i * ROW_HEIGHT, height: ROW_HEIGHT }}
                                >
                                    {renderBar(card, days[0])}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}