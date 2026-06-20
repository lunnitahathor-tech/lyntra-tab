"use client";

import React from "react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

interface BrainMetricCardProps {
    title: string;
    value: string | number;
    description?: string;
    trend?: {
        value: number;
        label: string;
        direction: 'up' | 'down' | 'neutral';
    };
    icon?: React.ReactNode;
    className?: string;
    loading?: boolean;
}

export function BrainMetricCard({
    title,
    value,
    description,
    trend,
    icon,
    className,
    loading
}: BrainMetricCardProps) {
    if (loading) {
        return (
            <div className={cn(
                "p-5 bg-white dark:bg-slate-900 border border-slate-800 rounded-xl animate-pulse space-y-3",
                className
            )}>
                <div className="h-4 w-1/3 bg-white dark:bg-slate-800 rounded" />
                <div className="h-8 w-1/2 bg-white dark:bg-slate-800 rounded" />
                <div className="h-4 w-2/3 bg-white dark:bg-slate-800 rounded" />
            </div>
        );
    }

    return (
        <div className={cn(
            "p-5 bg-white dark:bg-slate-900 border border-slate-800 rounded-xl hover:border-slate-700 transition-all duration-300",
            className
        )}>
            <div className="flex items-start justify-between mb-2">
                <div className="space-y-1">
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                        {title}
                    </p>
                    <h3 className="text-2xl font-bold text-slate-800 dark:text-white tracking-tight">
                        {value}
                    </h3>
                </div>
                {icon && (
                    <div className="p-2 bg-white dark:bg-slate-800 rounded-lg text-slate-500 dark:text-white/70">
                        {icon}
                    </div>
                )}
            </div>

            <div className="flex items-center gap-2 mt-4">
                {trend && (
                    <div className={cn(
                        "flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold",
                        trend.direction === 'up' ? "bg-emerald-500/10 text-emerald-400" :
                            trend.direction === 'down' ? "bg-red-500/10 text-red-400" :
                                "bg-slate-500/10 text-slate-400"
                    )}>
                        {trend.direction === 'up' ? <TrendingUp className="h-3 w-3" /> :
                            trend.direction === 'down' ? <TrendingDown className="h-3 w-3" /> :
                                <Minus className="h-3 w-3" />}
                        {trend.value}%
                    </div>
                )}
                <span className="text-[10px] text-slate-500 font-medium">
                    {description || trend?.label}
                </span>
            </div>
        </div>
    );
}
