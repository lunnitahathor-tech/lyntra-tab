"use client";

import React from "react";
import {
    AlertCircle,
    ShieldAlert,
    Zap,
    Clock
} from "lucide-react";
import { formatDistanceToNow, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { TreasuryAlert, AlertSeverity } from "./types";

interface AlertListProps {
    alerts: TreasuryAlert[];
    selectedIndex: number;
    onSelect: (index: number) => void;
}

const SEVERITY_CONFIG: Record<AlertSeverity, { bg: string, text: string, icon: any }> = {
    CRITICAL: { bg: "bg-red-500/10", text: "text-red-500", icon: ShieldAlert },
    WARNING: { bg: "bg-amber-500/10", text: "text-amber-500", icon: AlertCircle },
    OPERATIVE: { bg: "bg-blue-500/10", text: "text-blue-500", icon: Zap },
    INFO: { bg: "bg-slate-500/10", text: "text-slate-400", icon: Clock },
};

export function AlertList({ alerts, selectedIndex, onSelect }: AlertListProps) {
    return (
        <ScrollArea className="flex-1">
            <div className="p-4 space-y-2.5">
                {alerts.map((alert, idx) => {
                    const active = idx === selectedIndex;
                    const cfg = SEVERITY_CONFIG[alert.severity];
                    const Icon = cfg.icon;

                    return (
                        <div
                            key={alert.id}
                            onClick={() => onSelect(idx)}
                            className={cn(
                                "group p-5 rounded-3xl border transition-all cursor-pointer relative overflow-hidden mb-3",
                                active
                                    ? "bg-white/[0.08] border-slate-300 dark:border-white/10 shadow-2xl scale-[1.02] z-10 backdrop-blur-md"
                                    : "bg-white/[0.01] border-slate-200 dark:border-white/5 hover:bg-white/[0.03] hover:border-slate-300 dark:border-white/10"
                            )}
                        >
                            <div className="flex items-start gap-5">
                                <div className={cn(
                                    "p-3 rounded-2xl shrink-0 transition-all group-hover:scale-110 shadow-lg relative",
                                    cfg.bg, cfg.text
                                )}>
                                    <Icon size={20} />
                                    {active && <div className="absolute -inset-1 opacity-20 blur-md rounded-full bg-current" />}
                                </div>

                                <div className="flex-1 min-w-0 space-y-2">
                                    <div className="flex justify-between items-start gap-3">
                                        <h4 className={cn(
                                            "text-xs font-black uppercase tracking-tight leading-none truncate pr-2",
                                            active ? "text-white" : "text-slate-700 dark:text-white/60 group-hover:text-white"
                                        )}>
                                            {alert.title}
                                        </h4>
                                        <div className="flex items-center gap-1.5 shrink-0 opacity-40">
                                            <Clock size={10} />
                                            <span className="text-[9px] font-bold text-slate-800 dark:text-white uppercase tracking-widest whitespace-nowrap">
                                                {formatDistanceToNow(parseISO(alert.created_at), { locale: es, addSuffix: false })}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between gap-4">
                                        <div className="flex items-center gap-2 overflow-hidden">
                                            <p className="text-[10px] font-bold text-slate-500 dark:text-white/20 uppercase tracking-[0.2em] truncate">
                                                {alert.company_name}
                                            </p>
                                        </div>
                                        {alert.amount !== undefined && (
                                            <span className={cn(
                                                "text-sm font-black tabular-nums tracking-tighter",
                                                alert.amount < 0 ? "text-red-400" : "text-emerald-400"
                                            )}>
                                                {alert.amount < 0 ? "-" : "+"} {Math.abs(alert.amount).toLocaleString("es-ES", { minimumFractionDigits: 2 })} {alert.currency}
                                            </span>
                                        )}
                                    </div>

                                    <div className="flex items-center gap-2 pt-1 border-t border-white/[0.03]">
                                        <Badge variant="outline" className="text-[7px] font-black uppercase tracking-widest px-1.5 py-0 border-slate-300 dark:border-white/10 text-slate-500 dark:text-white/30 rounded-md">
                                            {alert.category}
                                        </Badge>
                                        {alert.assigned_to_me && (
                                            <Badge className="bg-indigo-500/10 text-indigo-400 border-none text-[7px] font-black uppercase tracking-widest px-1.5 py-0 rounded-md">
                                                Personal
                                            </Badge>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {active && (
                                <div className="absolute left-0 top-1/2 -translate-y-1/2 h-10 w-1 bg-indigo-500 rounded-r-full shadow-sm dark:shadow-[0_0_20px_rgba(99,102,241,1)]" />
                            )}
                        </div>
                    );
                })}
                {alerts.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-20 opacity-20 italic">
                        <p className="text-[10px] uppercase font-black">Bandeja Vacía</p>
                    </div>
                )}
            </div>
        </ScrollArea>
    );
}
