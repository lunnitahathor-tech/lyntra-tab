"use client";

import React, { useEffect, useState, useMemo } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
    Calendar,
    MessageSquare,
    User as UserIcon,
    Clock,
    ShieldCheck,
    AlertTriangle,
    Tag,
    Pencil,
    UserPlus,
    Zap,
} from "lucide-react";
import { format, isPast, differenceInDays } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { useTeamMembers } from "@/contexts/TeamMembersContext";
import { AssigneeChip } from "./AssigneeChip";
import { motion } from "framer-motion";
import { useCompany } from "@/contexts/CompanyContext";

// ── Priority Config ──
const PRIORITY_CONFIG = {
    URGENT: {
        label: "Urgente",
        color: "#EF4444",
        bg: "bg-red-500/15",
        text: "text-red-400",
        border: "border-red-500/30",
        dot: "bg-red-500 animate-pulse",
    },
    HIGH: {
        label: "Alta",
        color: "#F97316",
        bg: "bg-orange-500/10",
        text: "text-orange-400",
        border: "border-orange-500/20",
        dot: "bg-orange-400",
    },
    MEDIUM: {
        label: "Media",
        color: "#F59E0B",
        bg: "bg-amber-500/10",
        text: "text-amber-400",
        border: "border-amber-500/20",
        dot: "bg-amber-400",
    },
    LOW: {
        label: "Baja",
        color: "#0EA5E9",
        bg: "bg-sky-500/10",
        text: "text-sky-400",
        border: "border-sky-500/20",
        dot: "bg-sky-400",
    },
};

export interface TaskCardProps {
    card: {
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
        company_id?: string;
        labels?: string[];
        comments_count?: number;
        [key: string]: any;
    };
    searchQuery?: string;
    onClick?: (card: any) => void;
}

function escapeRegExp(str: string) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function TaskCard({ card, searchQuery, onClick }: TaskCardProps) {
    const { getMember } = useTeamMembers();
    const { activeCompanyId } = useCompany();
    const assignee = card.assignee_id ? getMember(card.assignee_id) : null;

    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
        id: card.id,
        data: { type: "Task", card },
    });

    const style = {
        transform: CSS.Translate.toString(transform),
        transition,
        opacity: isDragging ? 0.3 : 1,
    };

    const [isOverdue, setIsOverdue] = useState(false);
    const isUrgent = card.priority === "URGENT";
    const pConfig = PRIORITY_CONFIG[card.priority] || PRIORITY_CONFIG.MEDIUM;

    useEffect(() => {
        if (card.due_date) {
            setIsOverdue(isPast(new Date(card.due_date)) && !card.is_waiting);
        }
    }, [card.due_date, card.is_waiting]);

    const highlightText = (text: string | undefined) => {
        if (!text) return null;
        const q = (searchQuery ?? "").trim();
        if (!q) return text;
        const safeQ = escapeRegExp(q);
        const parts = text.split(new RegExp(`(${safeQ})`, "gi"));
        return parts.map((part, i) =>
            part.toLowerCase() === q.toLowerCase() ? (
                <span key={`hl-${i}`} className="bg-[#C448FA]/40 text-white px-0.5 rounded-sm shadow-sm dark:shadow-[0_0_10px_#C448FA60]">
                    {part}
                </span>
            ) : (
                <React.Fragment key={`p-${i}`}>{part}</React.Fragment>
            )
        );
    };

    const dueInfo = useMemo(() => {
        if (!card.due_date) return null;
        const d = new Date(card.due_date);
        const daysLeft = differenceInDays(d, new Date());
        const label = format(d, "dd MMM", { locale: es });
        return { label, daysLeft, date: d };
    }, [card.due_date]);

    return (
        <motion.div
            layout
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...listeners}
            onClick={() => onClick?.(card)}
            className="group/card outline-none"
        >
            <div
                className={cn(
                    "relative rounded-[1.5rem] transition-all duration-500 cursor-pointer overflow-hidden",
                    // Premium Dark Glassmorphism
                    "bg-white dark:bg-[#09090B]/40 backdrop-blur-3xl hover:bg-white/10 dark:hover:bg-white/[0.08]",
                    "border-2 hover:border-[3px] transition-all duration-300",
                    "hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] dark:hover:shadow-[0_8px_30px_rgba(255,255,255,0.05)] hover:-translate-y-1",
                    // Priority states
                    isUrgent && "bg-red-500/10 dark:bg-red-500/5 shadow-[inset_0_0_20px_rgba(239,68,68,0.1)]",
                    isOverdue && !isUrgent && "bg-amber-500/5 shadow-[inset_0_0_20px_rgba(245,158,11,0.05)]",
                    card.is_waiting && "opacity-60 grayscale-[0.5]",
                    isDragging && "z-50 rotate-3 scale-105 shadow-[0_30px_60px_rgba(0,0,0,0.4)] ring-2 ring-[var(--column-color,#C448FA)] ring-offset-2 ring-offset-[#09090B]"
                )}
                style={{
                    borderColor: "var(--column-color-soft, rgba(255,255,255,0.1))",
                    borderLeftColor: "var(--column-color, #C448FA)",
                }}
            >
                {/* ── CARD BODY ── */}
                <div className="p-3">
                    {/* Title (1-2 lines, clamped) */}
                    <h4 className="text-[13px] font-black text-slate-800 dark:text-white leading-snug tracking-tight line-clamp-2 mb-2 group-hover/card:text-[#C448FA] transition-colors">
                        {highlightText(card.title)}
                    </h4>

                    {/* ── BADGES ROW ── */}
                    <div className="flex items-center gap-1.5 flex-wrap mb-2">
                        {/* Priority badge */}
                        <span className={cn(
                            "inline-flex items-center gap-1 px-1.5 py-[2px] rounded text-[8px] font-extrabold uppercase tracking-wide",
                            pConfig.bg, pConfig.text
                        )}>
                            <div className={cn("h-1.5 w-1.5 rounded-full", pConfig.dot)} />
                            {pConfig.label}
                        </span>

                        {/* Overdue alert */}
                        {isOverdue && (
                            <span className="inline-flex items-center gap-0.5 px-1.5 py-[2px] rounded text-[8px] font-extrabold uppercase bg-red-500/15 text-red-400 animate-pulse">
                                <AlertTriangle size={8} />
                                Vencida
                            </span>
                        )}

                        {/* Blocked/Waiting */}
                        {card.is_waiting && (
                            <span className="inline-flex items-center gap-0.5 px-1.5 py-[2px] rounded text-[8px] font-extrabold uppercase bg-amber-500/10 text-amber-400">
                                <Clock size={8} />
                                Bloqueada
                            </span>
                        )}

                        {/* Private */}
                        {card.is_private && (
                            <span className="inline-flex items-center gap-0.5 px-1.5 py-[2px] rounded text-[8px] font-extrabold uppercase bg-blue-500/10 text-blue-400">
                                <ShieldCheck size={8} />
                            </span>
                        )}

                        {/* Labels/Tags */}
                        {card.board_name && (
                            <span className="inline-flex items-center gap-0.5 text-[8px] font-black uppercase tracking-wider text-[#C448FE] bg-[#C448FE]/10 px-1.5 py-[2px] rounded border border-[#C448FE]/20">
                                <Zap size={10} />
                                {card.board_name}
                            </span>
                        )}
                        {card.labels && card.labels.length > 0 && card.labels.slice(0, 2).map((label: string, idx: number) => (
                            <span
                                key={idx}
                                className="inline-flex items-center gap-0.5 text-[8px] font-bold uppercase tracking-wider text-white/35 bg-white/[0.06] px-1.5 py-[2px] rounded border border-white/[0.06]"
                            >
                                <Tag className="h-2 w-2" />
                                {label}
                            </span>
                        ))}
                    </div>

                    {/* ── BOTTOM ROW: Meta + Avatar ── */}
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                            {/* Due Date */}
                            {dueInfo && (
                                <span className={cn(
                                    "inline-flex items-center gap-1 text-[9px] font-bold px-1.5 py-[2px] rounded",
                                    isOverdue ? "bg-red-500/10 text-red-400" :
                                        dueInfo.daysLeft <= 2 ? "bg-amber-500/10 text-amber-400" :
                                            "bg-white/[0.05] text-white/35"
                                )}>
                                    <Calendar size={8} />
                                    {dueInfo.label}
                                </span>
                            )}

                            {/* Comments */}
                            {(card.comments_count || card._count?.comments) ? (
                                <span className="inline-flex items-center gap-0.5 text-[9px] font-bold text-white/25">
                                    <MessageSquare size={9} />
                                    {card.comments_count || card._count?.comments || 0}
                                </span>
                            ) : null}

                            {/* Progress */}
                            {card.progress > 0 && (
                                <span className="inline-flex items-center gap-1 text-[9px] font-black text-emerald-400 tabular-nums uppercase">
                                    {card.progress}%
                                </span>
                            )}
                        </div>

                        {/* ── AVATAR (bottom right) ── */}
                        <div className="relative shrink-0">
                            {assignee && card.assignee_id ? (
                                <div className="h-6 w-6 rounded-full ring-1 ring-white/[0.1] hover:ring-white/25 transition-all overflow-hidden">
                                    <AssigneeChip userId={card.assignee_id} size="sm" />
                                </div>
                            ) : (
                                <div className="h-6 w-6 rounded-full bg-white/[0.04] flex items-center justify-center border border-dashed border-white/[0.1] text-white/15">
                                    <UserIcon size={9} />
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* ── PROGRESS BAR (bottom edge) ── */}
                {card.progress > 0 && (
                    <div className="h-[3px] bg-slate-100 dark:bg-white/5">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${card.progress}%` }}
                            transition={{ duration: 1, ease: "circOut" }}
                            className="h-full rounded-full shadow-sm dark:shadow-[0_0_10px_rgba(255,255,255,0.2)]"
                            style={{ backgroundColor: pConfig.color }}
                        />
                    </div>
                )}

                {/* ── HOVER QUICK ACTIONS ── */}
                <div className={cn(
                    "absolute top-2 right-2 flex items-center gap-1",
                    "opacity-0 group-hover/card:opacity-100 transition-opacity duration-200"
                )}>
                    <button
                        className="h-6 w-6 rounded-md bg-slate-200 dark:bg-white/10 backdrop-blur-sm flex items-center justify-center text-slate-700 dark:text-white/60 hover:text-white hover:bg-white/20 transition-all"
                        onClick={(e) => { e.stopPropagation(); onClick?.(card); }}
                        title="Editar"
                    >
                        <Pencil size={10} />
                    </button>
                    {!card.assignee_id && (
                        <button
                            className="h-6 w-6 rounded-md bg-slate-200 dark:bg-white/10 backdrop-blur-sm flex items-center justify-center text-slate-700 dark:text-white/60 hover:text-white hover:bg-white/20 transition-all"
                            onClick={(e) => { e.stopPropagation(); onClick?.(card); }}
                            title="Asignar"
                        >
                            <UserPlus size={10} />
                        </button>
                    )}
                </div>
            </div>
        </motion.div>
    );
}