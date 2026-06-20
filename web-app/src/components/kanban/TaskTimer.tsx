"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Play, Pause, Clock, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useUser } from "@/contexts/UserContext";
import { useCompany } from "@/contexts/CompanyContext";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";

interface TaskTimerProps {
    taskId: string;
    companyId: string;
    showLabel?: boolean;
    className?: string;
}

export function TaskTimer({ taskId, companyId, showLabel = false, className }: TaskTimerProps) {
    const { user } = useUser();
    const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
    const [totalSeconds, setTotalSeconds] = useState(0);
    const [loading, setLoading] = useState(true);
    const [toggling, setToggling] = useState(false);

    // Fetch initial state
    const fetchState = useCallback(async () => {
        if (!taskId || !companyId) return;

        try {
            // 1. Get total time for this task
            const { data: totalData, error: totalError } = await supabase
                .rpc("eth_get_task_total_time", { p_task_id: taskId });

            if (totalError) throw totalError;
            setTotalSeconds(totalData || 0);

            // 2. Check for active session for current user
            if (user?.id) {
                const { data: activeData, error: activeError } = await supabase
                    .from("eth_task_time_sessions")
                    .select("id")
                    .eq("task_id", taskId)
                    .eq("user_id", user.id)
                    .is("stopped_at", null)
                    .single();

                if (!activeError && activeData) {
                    setActiveSessionId(activeData.id);
                } else {
                    setActiveSessionId(null);
                }
            }
        } catch (err: any) {
            console.error("TaskTimer fetch error:", err.message || err);
        } finally {
            setLoading(false);
        }
    }, [taskId, companyId, user?.id]);

    useEffect(() => {
        fetchState();
    }, [fetchState]);

    // Live counter for active session
    useEffect(() => {
        if (!activeSessionId) return;

        const interval = setInterval(() => {
            setTotalSeconds(prev => prev + 1);
        }, 1000);

        return () => clearInterval(interval);
    }, [activeSessionId]);

    const handleToggle = async (e: React.MouseEvent) => {
        e.stopPropagation(); // Avoid triggering parent onClick (like opening modal)
        if (!user?.id || toggling) return;

        setToggling(true);
        try {
            // Use the RPC for atomic toggle
            const { data, error } = await supabase.rpc("eth_toggle_task_time", {
                p_task_id: taskId,
                p_company_id: companyId
            });

            if (error) throw error;

            if (data) {
                // data returned is the new session_id or null if stopped
                setActiveSessionId(data);
                if (data) {
                    toast.success("Seguimiento de tiempo iniciado");
                } else {
                    toast.info("Seguimiento de tiempo detenido");
                }
            } else {
                setActiveSessionId(null);
                toast.info("Seguimiento de tiempo detenido");
            }
        } catch (err: any) {
            toast.error("Error: " + err.message);
        } finally {
            setToggling(false);
        }
    };

    const formatDuration = (secs: number) => {
        const h = Math.floor(secs / 3600);
        const m = Math.floor((secs % 3600) / 60);
        const s = secs % 60;

        if (h > 0) return `${h}h ${m}m`;
        if (m > 0) return `${m}m ${s}s`;
        return `${s}s`;
    };

    if (loading) return <Loader2 className="h-3 w-3 animate-spin text-slate-500 dark:text-white/20" />;

    return (
        <div className={cn("flex items-center gap-2", className)}>
            <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleToggle}
                disabled={toggling}
                className={cn(
                    "h-7 w-7 rounded-full flex items-center justify-center transition-all shadow-sm",
                    activeSessionId
                        ? "bg-rose-500 text-white shadow-rose-500/30 animate-pulse"
                        : "bg-slate-100 dark:bg-white/5 text-white/40 hover:bg-[#BC13FE]/10 hover:text-[#BC13FE] border border-slate-300 dark:border-white/10"
                )}
            >
                {toggling ? <Loader2 className="h-3 w-3 animate-spin" /> : (
                    activeSessionId ? <Pause className="h-3 w-3 fill-current" /> : <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
                )}
            </motion.button>

            <div className="flex flex-col">
                <span className={cn(
                    "text-[10px] font-black tabular-nums tracking-widest",
                    activeSessionId ? "text-rose-500" : "text-slate-500 dark:text-white/40"
                )}>
                    {formatDuration(totalSeconds)}
                </span>
                {showLabel && (
                    <span className="text-[7px] font-bold text-slate-500 dark:text-white/20 uppercase tracking-[0.2em] -mt-1">
                        {activeSessionId ? "En curso" : "Total invertido"}
                    </span>
                )}
            </div>
        </div>
    );
}
