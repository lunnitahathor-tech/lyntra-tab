"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Activity, Clock, User, ChevronRight,
    Layout, Info, Zap, ShieldCheck,
    ArrowRight, MessageSquare, Edit3,
    Tag, Filter, Users
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";
import { formatDistanceToNow, format } from "date-fns";
import { es } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";

// ── Event Type Config ──
const EVENT_CONFIG: Record<string, {
    icon: React.ElementType;
    color: string;
    label: string;
}> = {
    task_moved: { icon: ArrowRight, color: "#A855F7", label: "Movimiento" },
    task_created: { icon: ShieldCheck, color: "#10B981", label: "Creación" },
    task_updated: { icon: Edit3, color: "#F59E0B", label: "Edición" },
    task_assigned: { icon: Users, color: "#3B82F6", label: "Asignación" },
    task_commented: { icon: MessageSquare, color: "#06B6D4", label: "Comentario" },
    task_priority: { icon: Zap, color: "#EF4444", label: "Prioridad" },
    task_label: { icon: Tag, color: "#EC4899", label: "Etiqueta" },
    default: { icon: Activity, color: "#6B7280", label: "Actividad" },
};

interface Notification {
    id: string;
    title: string;
    message: string;
    type: string;
    created_at: string;
    user_id?: string;
    metadata?: Record<string, any>;
    eth_users?: {
        full_name: string;
        avatar_url: string;
    };
}

type EventFilter = "all" | "task_moved" | "task_created" | "task_updated" | "task_assigned" | "task_commented";

export function ActivitySidebar({ companyId }: { companyId: string }) {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(true);
    const [eventFilter, setEventFilter] = useState<EventFilter>("all");
    const [seenIds] = useState(() => new Set<string>());

    const fetchNotifications = useCallback(async () => {
        try {
            let query = supabase
                .from("eth_notifications")
                .select(`*, eth_users (full_name, avatar_url)`)
                .order("created_at", { ascending: false })
                .limit(80);

            if (companyId && companyId !== "all") {
                query = query.eq("company_id", companyId);
            }

            const { data, error } = await query;
            if (error) throw error;

            // Deduplicate
            const unique = (data || []).filter(n => {
                if (seenIds.has(n.id)) return true; // already tracked
                seenIds.add(n.id);
                return true;
            });

            setNotifications(unique);
        } catch (err) {
            console.error("Fetch notifications error:", err);
        } finally {
            setLoading(false);
        }
    }, [companyId, seenIds]);

    useEffect(() => {
        fetchNotifications();

        const channel = (supabase
            .channel(`activity-feed-${companyId}`) as any)
            .on(
                "postgres_changes",
                {
                    event: "INSERT",
                    table: "eth_notifications",
                    filter: (companyId && companyId !== "all") ? `company_id=eq.${companyId}` : undefined
                },
                (payload: any) => {
                    if (payload.new && !seenIds.has(payload.new.id)) {
                        seenIds.add(payload.new.id);
                        setNotifications(prev => [payload.new, ...prev].slice(0, 80));
                    }
                }
            )
            .subscribe();

        return () => { supabase.removeChannel(channel); };
    }, [companyId, fetchNotifications, seenIds]);

    const filteredNotifications = useMemo(() => {
        if (eventFilter === "all") return notifications;
        return notifications.filter(n => n.type === eventFilter);
    }, [notifications, eventFilter]);

    const getEventConfig = (type: string) => EVENT_CONFIG[type] || EVENT_CONFIG.default;

    return (
        <div className="h-full bg-white dark:bg-[#0A0A0A] border-l border-white/[0.06] flex flex-col w-full">
            {/* ── HEADER ── */}
            <div className="px-5 py-4 border-b border-white/[0.06] shrink-0">
                <div className="flex items-center justify-between mb-2">
                    <h3 className="text-[11px] font-black text-slate-800 dark:text-white uppercase tracking-[0.15em] flex items-center gap-2">
                        <Activity className="h-3.5 w-3.5 text-[#C448FA]" />
                        Actividad
                    </h3>
                    <span className="text-[8px] font-black text-[#C448FA] bg-[#C448FA]/10 px-2 py-0.5 rounded-md border border-[#C448FA]/20 animate-pulse">
                        LIVE
                    </span>
                </div>

                {/* ── FILTER CHIPS ── */}
                <div className="flex items-center gap-1.5 mt-3 overflow-x-auto no-scrollbar">
                    {[
                        { key: "all" as const, label: "Todo" },
                        { key: "task_moved" as const, label: "Movidos" },
                        { key: "task_created" as const, label: "Creados" },
                        { key: "task_updated" as const, label: "Editados" },
                        { key: "task_commented" as const, label: "Comentarios" },
                    ].map((f) => (
                        <button
                            key={f.key}
                            onClick={() => setEventFilter(f.key)}
                            className={cn(
                                "text-[8px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md border transition-all whitespace-nowrap",
                                eventFilter === f.key
                                    ? "bg-slate-200 dark:bg-white/10 text-white border-white/15"
                                    : "bg-transparent text-white/25 border-white/[0.06] hover:text-slate-700 dark:text-white/50"
                            )}
                        >
                            {f.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* ── FEED CONTENT ── */}
            <div className="flex-1 overflow-y-auto custom-scrollbar px-4 py-4">
                {loading ? (
                    <div className="space-y-5">
                        {[1, 2, 3, 4, 5, 6].map(i => (
                            <div key={i} className="flex gap-3 animate-pulse">
                                <div className="w-7 h-7 rounded-full bg-slate-100 dark:bg-white/5 shrink-0" />
                                <div className="flex-1 space-y-1.5">
                                    <div className="h-2.5 w-24 bg-slate-100 dark:bg-white/5 rounded" />
                                    <div className="h-2 w-full bg-white/[0.03] rounded" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : filteredNotifications.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
                        <div className="h-12 w-12 rounded-2xl bg-white/[0.03] flex items-center justify-center border border-white/[0.06]">
                            <Info className="h-5 w-5 text-white/15" />
                        </div>
                        <p className="text-[9px] font-bold uppercase tracking-widest text-slate-500 dark:text-white/20">
                            Sin actividad registrada
                        </p>
                    </div>
                ) : (
                    <div className="space-y-1 relative">
                        {/* Timeline line */}
                        <div className="absolute left-[13px] top-4 bottom-4 w-[1px] bg-gradient-to-b from-white/[0.08] via-white/[0.03] to-transparent" />

                        <AnimatePresence mode="popLayout">
                            {filteredNotifications.map((notif, idx) => {
                                const eventCfg = getEventConfig(notif.type);
                                const EventIcon = eventCfg.icon;

                                return (
                                    <motion.div
                                        key={notif.id}
                                        layout
                                        initial={{ opacity: 0, x: 10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: Math.min(idx * 0.03, 0.3) }}
                                        className="relative pl-8 py-2 group"
                                    >
                                        {/* ── TIMELINE DOT ── */}
                                        <div
                                            className="absolute left-[10px] top-4 w-[7px] h-[7px] rounded-full z-10 ring-2 ring-[#0A0A0A] transition-all group-hover:scale-125"
                                            style={{ backgroundColor: eventCfg.color }}
                                        />

                                        <div className="space-y-1.5">
                                            {/* Actor + Time */}
                                            <div className="flex items-center justify-between gap-2">
                                                <div className="flex items-center gap-1.5 min-w-0">
                                                    {notif.eth_users?.avatar_url ? (
                                                        <img
                                                            src={notif.eth_users.avatar_url}
                                                            className="w-5 h-5 rounded-md object-cover ring-1 ring-white/[0.08] shrink-0"
                                                            alt=""
                                                        />
                                                    ) : (
                                                        <div className="w-5 h-5 rounded-md bg-white/[0.04] flex items-center justify-center shrink-0">
                                                            <User className="h-2.5 w-2.5 text-slate-500 dark:text-white/20" />
                                                        </div>
                                                    )}
                                                    <span className="text-[10px] font-bold text-slate-700 dark:text-white/70 truncate">
                                                        {notif.eth_users?.full_name || "Sistema"}
                                                    </span>
                                                </div>

                                                <TooltipProvider>
                                                    <Tooltip>
                                                        <TooltipTrigger asChild>
                                                            <span className="text-[8px] font-bold text-slate-500 dark:text-white/20 tabular-nums whitespace-nowrap shrink-0">
                                                                {formatDistanceToNow(new Date(notif.created_at), { addSuffix: true, locale: es })}
                                                            </span>
                                                        </TooltipTrigger>
                                                        <TooltipContent className="text-[10px] bg-white dark:bg-black border-slate-300 dark:border-white/10">
                                                            {format(new Date(notif.created_at), "dd MMM yyyy, HH:mm:ss", { locale: es })}
                                                        </TooltipContent>
                                                    </Tooltip>
                                                </TooltipProvider>
                                            </div>

                                            {/* Event Card */}
                                            <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-white/[0.05] group-hover:bg-white/[0.04] group-hover:border-white/[0.08] transition-all">
                                                <div className="flex items-center gap-1.5 mb-1">
                                                    <EventIcon className="h-3 w-3 shrink-0" style={{ color: eventCfg.color }} />
                                                    <span className="text-[9px] font-black uppercase tracking-wider" style={{ color: eventCfg.color }}>
                                                        {notif.title || eventCfg.label}
                                                    </span>
                                                </div>
                                                <p className="text-[10px] text-slate-500 dark:text-white/40 leading-relaxed">
                                                    {notif.message}
                                                </p>
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </AnimatePresence>
                    </div>
                )}
            </div>

            {/* ── FOOTER ── */}
            <div className="px-5 py-3 border-t border-white/[0.05] shrink-0">
                <div className="flex items-center justify-center gap-2 opacity-20 hover:opacity-60 transition-opacity">
                    <Layout className="h-2.5 w-2.5 text-slate-800 dark:text-white" />
                    <span className="text-[8px] font-black text-slate-800 dark:text-white uppercase tracking-[0.3em]">ANTIGRAVITY ENGINE V16</span>
                </div>
            </div>
        </div>
    );
}
