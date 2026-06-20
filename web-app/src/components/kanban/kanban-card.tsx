"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock, MessageSquare, Paperclip, ShieldCheck, Trash2, Zap, AlertTriangle, User as UserIcon } from "lucide-react";
import { ChatButton } from "@/components/chat/ChatButton";
import { format, isPast } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { AssigneeChip } from "@/components/kanban/AssigneeChip";

interface KanbanCardProps {
    card: {
        id: string;
        title: string;
        description: string | null;
        priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
        start_date: Date | string | null;
        due_date: Date | string | null;
        progress?: number;
        is_private?: boolean;
        column?: { name: string };
        assignee?: { id: string, name: string | null, email: string, image?: string } | null;
        board_id: string;
        company_id?: string | null;
        _count?: { comments: number };
    };
    disabled?: boolean;
    onDelete?: (id: string) => void;
    onApprove?: (id: string) => void;
    onClick?: (card: any) => void;
    isOverlay?: boolean;
    searchQuery?: string;
}

export function KanbanCard({ card, disabled, onDelete, onApprove, onClick, isOverlay, searchQuery }: KanbanCardProps) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({
        id: card.id,
        disabled: disabled,
    });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.4 : 1,
        scale: isDragging ? 1.02 : 1,
    };

    const priorityStyles = {
        LOW: { dot: "bg-emerald-500", text: "text-emerald-500", bg: "bg-emerald-500/10", glow: "" },
        MEDIUM: { dot: "bg-indigo-500", text: "text-indigo-500", bg: "bg-indigo-500/10", glow: "" },
        HIGH: { dot: "bg-orange-500", text: "text-orange-500", bg: "bg-orange-500/10", glow: "shadow-sm dark:shadow-[0_0_15px_rgba(249,115,22,0.15)]" },
        URGENT: { dot: "bg-rose-500", text: "text-rose-500", bg: "bg-rose-500/10", glow: "shadow-sm dark:shadow-[0_0_20px_rgba(244,63,94,0.3)] animate-pulse" },
    };

    const p = priorityStyles[card.priority] || priorityStyles.MEDIUM;
    const isOverdue = card.due_date && isPast(new Date(card.due_date)) && card.column?.name !== "Finalizadas";

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...(disabled ? {} : listeners)}
            className={cn("group outline-none", isOverlay && "cursor-grabbing")}
            onClick={() => onClick?.(card)}
        >
            <Card className={cn(
                "relative bg-yellow-400/10 dark:bg-yellow-500/10 backdrop-blur-md border border-yellow-500/20 dark:border-yellow-600/20 rounded-[1.8rem] transition-all duration-500 select-none overflow-hidden",
                "hover:border-yellow-500/40 hover:shadow-2xl hover:shadow-yellow-900/20 hover:-translate-y-1 cursor-grab active:cursor-grabbing",
                card.column?.name === "Pendiente de Aprobación" && "ring-1 ring-fuchsia-500/30 shadow-sm dark:shadow-[0_0_20px_rgba(217,70,239,0.1)]",
                isDragging && "z-50 shadow-2xl border-[#C448FA]/50",
                p.glow
            )}>

                {/* Indicador Monday: Barra lateral de prioridad */}
                <div className={cn("absolute left-0 top-0 bottom-0 w-1", p.dot)} />

                <CardContent className="p-5 space-y-4">
                    {/* Header: Prioridad y Acciones */}
                    <div className="flex justify-between items-start">
                        <div className={cn("px-2 py-0.5 rounded-md text-[8px] font-black uppercase tracking-[0.2em]", p.bg, p.text)}>
                            {card.priority}
                        </div>

                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            {onApprove && card.column?.name === "Pendiente de Aprobación" && (
                                <Button
                                    size="icon"
                                    variant="ghost"
                                    className="h-7 w-7 rounded-lg text-fuchsia-400 hover:bg-fuchsia-500/10"
                                    onClick={(e) => { e.stopPropagation(); onApprove(card.id); }}
                                >
                                    <Zap size={12} />
                                </Button>
                            )}
                            <Button
                                size="icon"
                                variant="ghost"
                                className="h-7 w-7 rounded-lg text-white/20 hover:text-rose-500 hover:bg-rose-500/10"
                                onClick={(e) => { e.stopPropagation(); onDelete?.(card.id); }}
                            >
                                <Trash2 size={12} />
                            </Button>
                        </div>
                    </div>

                    {/* Título y Descripción con Highlighting */}
                    <div className="space-y-1.5">
                        <h4 className="text-[13px] font-black text-slate-800 dark:text-white tracking-tight leading-snug group-hover:text-[#C448FA] transition-colors">
                            {searchQuery ? (
                                card.title.split(new RegExp(`(${searchQuery})`, 'gi')).map((part, i) => (
                                    part.toLowerCase() === searchQuery.toLowerCase()
                                        ? <span key={i} className="bg-[#C448FA]/40 text-white px-0.5 rounded-sm shadow-sm dark:shadow-[0_0_10px_#C448FA50]">{part}</span>
                                        : part
                                ))
                            ) : card.title}
                        </h4>
                        {card.description && (
                            <p className="text-[10px] text-slate-500 dark:text-white/40 line-clamp-2 leading-relaxed font-bold uppercase tracking-wide">
                                {searchQuery ? (
                                    card.description.split(new RegExp(`(${searchQuery})`, 'gi')).map((part, i) => (
                                        part.toLowerCase() === searchQuery.toLowerCase()
                                            ? <span key={i} className="bg-slate-200 dark:bg-white/10 text-slate-800 dark:text-white px-0.5 rounded-sm">{part}</span>
                                            : part
                                    ))
                                ) : card.description}
                            </p>
                        )}
                    </div>

                    {/* Monday Feature: Progress Bar */}
                    <div className="space-y-1.5 pt-1">
                        <div className="flex justify-between items-center text-[7px] font-black uppercase tracking-[0.2em] text-slate-500 dark:text-white/20">
                            <span>Status</span>
                            <span>{card.progress || 0}%</span>
                        </div>
                        <div className="h-1 w-full bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                            <div
                                className={cn("h-full transition-all duration-1000", p.dot)}
                                style={{ width: `${card.progress || 0}%` }}
                            />
                        </div>
                    </div>

                    {/* Footer: Trello style indicators + Avatar */}
                    <div className="flex items-center justify-between pt-2">
                        <div className="flex items-center gap-3">
                            {card.due_date && (
                                <div className={cn(
                                    "flex items-center gap-1.5 px-2 py-1 rounded-lg text-[8px] font-black uppercase tracking-widest",
                                    isOverdue ? "bg-rose-500/20 text-rose-500 shadow-sm dark:shadow-[0_0_10px_rgba(244,63,94,0.2)]" : "bg-slate-100 dark:bg-white/5 text-white/30"
                                )}>
                                    {isOverdue ? <AlertTriangle size={10} /> : <Clock size={10} />}
                                    {format(new Date(card.due_date), "dd MMM", { locale: es })}
                                </div>
                            )}
 
                            <div className="flex items-center gap-2.5 text-slate-500 dark:text-white/10">
                                <div className="flex items-center gap-1 h-5 px-1.5 rounded-md bg-slate-50 dark:bg-white/[0.02]">
                                    <MessageSquare size={10} />
                                    <span className="text-[8px] font-black uppercase">{card._count?.comments || 0}</span>
                                </div>
                                {card.is_private && (
                                    <div className="flex items-center gap-1 text-amber-500/30">
                                        <ShieldCheck size={10} />
                                    </div>
                                )}
                                {card.company_id && (
                                    <div onClick={(e) => e.stopPropagation()}>
                                        <ChatButton
                                            variant="compact"
                                            entityType="kanban_task"
                                            entityId={card.id}
                                            entityLabel={card.title}
                                            companyId={card.company_id}
                                        />
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Assignee Avatar */}
                        {card.assignee && card.assignee.id ? (
                            <AssigneeChip userId={card.assignee.id} size="sm" />
                        ) : (
                            <div className="h-6 w-6 rounded-full border border-dashed border-slate-300 dark:border-white/10 flex items-center justify-center text-slate-500 dark:text-white/10">
                                <UserIcon size={10} />
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}