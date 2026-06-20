"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Pause, Clock, Timer, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import type { TimeTrackingSession } from "@/types/chat-commands";

interface TimeTrackerProps {
    taskId: string;
    companyId: string;
    userId: string;
    compact?: boolean;
}

export function TimeTracker({ taskId, companyId, userId, compact = false }: TimeTrackerProps) {
    const [activeSession, setActiveSession] = useState<TimeTrackingSession | null>(null);
    const [elapsed, setElapsed] = useState(0); // seconds
    const [totalLogged, setTotalLogged] = useState(0); // seconds from past sessions
    const [loading, setLoading] = useState(false);
    const intervalRef = useRef<NodeJS.Timeout>(undefined);

    // Fetch existing sessions
    useEffect(() => {
        const fetchSessions = async () => {
            try {
                const res = await fetch(
                    `/api/time-tracking?companyId=${companyId}&taskId=${taskId}&userId=${userId}`
                );
                const json = await res.json();
                const sessions: TimeTrackingSession[] = json.data || [];

                // Sum completed sessions
                const total = sessions
                    .filter((s) => !s.is_active)
                    .reduce((acc, s) => acc + (s.seconds_total || 0), 0);
                setTotalLogged(total);

                // Check for active session
                const active = sessions.find((s) => s.is_active);
                if (active) {
                    setActiveSession(active);
                    const elapsedSoFar = Math.floor(
                        (Date.now() - new Date(active.started_at).getTime()) / 1000
                    );
                    setElapsed(elapsedSoFar);
                }
            } catch (err) {
                console.error("TimeTracker fetch error:", err);
            }
        };
        fetchSessions();
    }, [taskId, companyId, userId]);

    // Timer interval
    useEffect(() => {
        if (activeSession) {
            intervalRef.current = setInterval(() => {
                const elapsedNow = Math.floor(
                    (Date.now() - new Date(activeSession.started_at).getTime()) / 1000
                );
                setElapsed(elapsedNow);
            }, 1000);
        } else {
            setElapsed(0);
        }
        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, [activeSession]);

    const handlePlay = async () => {
        if (loading) return;
        setLoading(true);
        try {
            const res = await fetch("/api/time-tracking", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ company_id: companyId, task_id: taskId, user_id: userId }),
            });
            const json = await res.json();
            if (json.success) {
                setActiveSession(json.data);
            }
        } catch (err) {
            console.error("TimeTracker play error:", err);
        } finally {
            setLoading(false);
        }
    };

    const handlePause = async () => {
        if (loading || !activeSession) return;
        setLoading(true);
        try {
            const res = await fetch("/api/time-tracking", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ session_id: activeSession.id }),
            });
            const json = await res.json();
            if (json.success) {
                setTotalLogged((prev) => prev + (json.data.seconds_total || 0));
                setActiveSession(null);
            }
        } catch (err) {
            console.error("TimeTracker pause error:", err);
        } finally {
            setLoading(false);
        }
    };

    const formatDuration = (seconds: number) => {
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = seconds % 60;
        if (h > 0) return `${h}h ${m.toString().padStart(2, "0")}m`;
        if (m > 0) return `${m}m ${s.toString().padStart(2, "0")}s`;
        return `${s}s`;
    };

    if (compact) {
        return (
            <div className="flex items-center gap-2">
                <button
                    onClick={activeSession ? handlePause : handlePlay}
                    disabled={loading}
                    className={cn(
                        "h-7 w-7 rounded-lg flex items-center justify-center transition-all",
                        activeSession
                            ? "bg-rose-500/10 text-rose-400 hover:bg-rose-500/20"
                            : "bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20"
                    )}
                >
                    {activeSession ? (
                        <Pause className="h-3 w-3" />
                    ) : (
                        <Play className="h-3 w-3 ml-0.5" />
                    )}
                </button>
                {activeSession && (
                    <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-[10px] font-black text-emerald-400 tabular-nums"
                    >
                        {formatDuration(elapsed)}
                    </motion.span>
                )}
                {totalLogged > 0 && !activeSession && (
                    <span className="text-[9px] font-bold text-slate-500 dark:text-white/20 tabular-nums flex items-center gap-1">
                        <Clock className="h-2.5 w-2.5" />
                        {formatDuration(totalLogged)}
                    </span>
                )}
            </div>
        );
    }

    return (
        <div className="rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 p-4 space-y-3">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Timer className="h-3.5 w-3.5 text-slate-500 dark:text-white/30" />
                    <span className="text-[9px] font-black text-slate-500 dark:text-white/30 uppercase tracking-widest">
                        Time Tracking
                    </span>
                </div>
                {totalLogged > 0 && (
                    <span className="text-[9px] font-bold text-slate-500 dark:text-white/20 flex items-center gap-1">
                        <Clock className="h-2.5 w-2.5" />
                        Total: {formatDuration(totalLogged + elapsed)}
                    </span>
                )}
            </div>

            <div className="flex items-center gap-3">
                <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={activeSession ? handlePause : handlePlay}
                    disabled={loading}
                    className={cn(
                        "h-12 w-12 rounded-xl flex items-center justify-center transition-all shadow-lg",
                        activeSession
                            ? "bg-rose-500 text-white shadow-rose-500/30"
                            : "bg-emerald-500 text-white shadow-emerald-500/30"
                    )}
                >
                    {activeSession ? (
                        <Pause className="h-5 w-5" />
                    ) : (
                        <Play className="h-5 w-5 ml-0.5" />
                    )}
                </motion.button>

                <div className="flex-1">
                    {activeSession ? (
                        <div>
                            <div className="text-2xl font-black text-slate-800 dark:text-white tabular-nums tracking-tight">
                                {formatDuration(elapsed)}
                            </div>
                            <p className="text-[8px] font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-1">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                Sesión activa
                            </p>
                        </div>
                    ) : (
                        <div>
                            <p className="text-sm font-bold text-slate-500 dark:text-white/40">Sin sesión activa</p>
                            <p className="text-[9px] text-slate-500 dark:text-white/20">
                                Pulsa play para iniciar el cronómetro
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
