"use client";

import React from "react";
import {
    Activity,
    BarChart3,
    TrendingUp,
    AlertCircle,
    User,
    Building2,
    Database
} from "lucide-react";
import { cn } from "@/lib/utils";

interface BrainAiQuotaCardProps {
    title: string;
    current: number;
    max: number;
    unit?: string;
    type: 'user' | 'company' | 'cost';
    trend?: {
        value: string;
        positive: boolean;
    };
    className?: string;
}

export function BrainAiQuotaCard({
    title,
    current,
    max,
    unit = "ejecuciones",
    type,
    trend,
    className
}: BrainAiQuotaCardProps) {
    const percentage = (current / max) * 100;
    const isWarning = percentage > 70;
    const isCritical = percentage > 90;

    const getIcon = () => {
        switch (type) {
            case 'user': return <User className="h-4 w-4" />;
            case 'company': return <Building2 className="h-4 w-4" />;
            case 'cost': return <TrendingUp className="h-4 w-4" />;
            default: return <Activity className="h-4 w-4" />;
        }
    };

    const getColor = () => {
        if (isCritical) return "text-red-400";
        if (isWarning) return "text-amber-400";
        return "text-emerald-400";
    };

    const getBg = () => {
        if (isCritical) return "bg-red-500/20";
        if (isWarning) return "bg-amber-500/20";
        return "bg-emerald-500/20";
    };

    return (
        <div className={cn(
            "bg-white dark:bg-slate-900/50 border border-slate-800 rounded-2xl p-5 hover:border-slate-700 transition-all group",
            className
        )}>
            <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                    <div className={cn("p-2 rounded-xl", getBg(), getColor())}>
                        {getIcon()}
                    </div>
                    <div>
                        <h4 className="text-[10px] font-black uppercase text-slate-500 tracking-widest">{title}</h4>
                        <div className="flex items-baseline gap-1.5 mt-0.5">
                            <span className="text-xl font-black text-slate-800 dark:text-white">{current.toLocaleString()}</span>
                            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter">/ {max.toLocaleString()} {unit}</span>
                        </div>
                    </div>
                </div>
                {trend && (
                    <div className={cn(
                        "px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1",
                        trend.positive ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"
                    )}>
                        <TrendingUp className={cn("h-3 w-3", !trend.positive && "rotate-180")} />
                        {trend.value}
                    </div>
                )}
            </div>

            {/* Progress Bar */}
            <div className="space-y-2">
                <div className="h-1.5 bg-white dark:bg-black/40 rounded-full overflow-hidden border border-slate-800/50">
                    <div
                        className={cn(
                            "h-full transition-all duration-1000 ease-out",
                            isCritical ? "bg-red-500 shadow-sm dark:shadow-[0_0_10px_rgba(239,68,68,0.4)]" :
                                isWarning ? "bg-amber-500 shadow-sm dark:shadow-[0_0_10px_rgba(245,158,11,0.4)]" :
                                    "bg-emerald-500 shadow-sm dark:shadow-[0_0_10px_rgba(16,185,129,0.4)]"
                        )}
                        style={{ width: `${(globalThis as any).Math.min(percentage, 100)}%` }}
                    />
                </div>
                <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-slate-600 uppercase tracking-tighter">Utilización</span>
                    <span className={cn("text-[10px] font-black font-mono", getColor())}>
                        {percentage.toFixed(1)}%
                    </span>
                </div>
            </div>

            {isCritical && (
                <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 animate-pulse">
                    <AlertCircle className="h-3.5 w-3.5 text-red-400 shrink-0" />
                    <p className="text-[10px] text-red-300 leading-tight font-medium">
                        LÍMITE CRÍTICO: Se aplicarán restricciones automáticas pronto.
                    </p>
                </div>
            )}
        </div>
    );
}
