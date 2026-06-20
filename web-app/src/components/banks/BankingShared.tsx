"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Plus, Database, ArrowRight } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface BankingEmptyStateProps {
    icon?: LucideIcon;
    title: string;
    description: string;
    actionLabel?: string;
    onAction?: () => void;
    tableNotReady?: boolean;
}

export function BankingEmptyState({
    icon: Icon = Database,
    title,
    description,
    actionLabel,
    onAction,
    tableNotReady
}: BankingEmptyStateProps) {
    return (
        <div className="flex flex-col items-center justify-center min-h-[50vh] text-center p-12 animate-in fade-in zoom-in-95 duration-500">
            <div className="relative mb-8">
                <div className="h-24 w-24 rounded-[2rem] bg-muted/20 border border-dashed border-border flex items-center justify-center">
                    <Icon className="h-10 w-10 text-muted-foreground/30" />
                </div>
                <div className="absolute -right-2 -top-2 h-6 w-6 rounded-full bg-accent/10 border border-accent/20 flex items-center justify-center">
                    <Plus className="h-3 w-3 text-accent" />
                </div>
            </div>

            <h3 className="text-2xl font-black uppercase tracking-tighter italic text-muted-foreground/50 mb-3">
                {title}
            </h3>
            <p className="text-[10px] font-bold text-muted-foreground/40 uppercase max-w-sm leading-relaxed mb-6 tracking-wide">
                {description}
            </p>

            {tableNotReady && (
                <div className="mb-4 px-4 py-2 bg-amber-500/10 border border-amber-500/20 rounded-xl">
                    <p className="text-[9px] font-black uppercase tracking-widest text-amber-600">
                        Tabla no encontrada — Ejecuta el SQL de migración en Supabase
                    </p>
                </div>
            )}

            {actionLabel && onAction && (
                <Button
                    onClick={onAction}
                    className="h-12 px-8 rounded-2xl bg-accent hover:bg-accent/90 text-slate-800 dark:text-white font-black uppercase tracking-widest text-[10px] gap-2 shadow-lg shadow-accent/20"
                >
                    <Plus className="h-4 w-4" />
                    {actionLabel}
                </Button>
            )}
        </div>
    );
}

interface BankingPageHeaderProps {
    title: string;
    subtitle?: string;
    icon: LucideIcon;
    children?: React.ReactNode;
}

export function BankingPageHeader({ title, subtitle, icon: Icon, children }: BankingPageHeaderProps) {
    return (
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div className="space-y-2">
                <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-[1.25rem] bg-accent/10 border border-accent/20 flex items-center justify-center">
                        <Icon className="h-6 w-6 text-accent" />
                    </div>
                    <div>
                        <h1 className="text-2xl md:text-3xl font-black uppercase tracking-tighter italic text-foreground flex items-center gap-3">
                            {title}
                            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shadow-sm dark:shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                        </h1>
                        {subtitle && (
                            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/60 leading-none">
                                {subtitle}
                            </p>
                        )}
                    </div>
                </div>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
                {children}
            </div>
        </div>
    );
}

interface DataCardProps {
    label: string;
    value: string | number;
    icon: LucideIcon;
    trend?: string;
    accent?: boolean;
}

export function DataCard({ label, value, icon: Icon, trend, accent }: DataCardProps) {
    return (
        <div className={cn(
            "rounded-[2rem] border backdrop-blur-xl p-6 transition-all hover:scale-[1.02] duration-300",
            accent
                ? "bg-accent/5 border-accent/20 shadow-lg shadow-accent/5"
                : "bg-card/30 border-border/40"
        )}>
            <div className="flex items-center justify-between mb-4">
                <div className={cn(
                    "h-10 w-10 rounded-xl flex items-center justify-center",
                    accent ? "bg-accent/10" : "bg-muted/30"
                )}>
                    <Icon className={cn("h-5 w-5", accent ? "text-accent" : "text-muted-foreground")} />
                </div>
                {trend && (
                    <span className="text-[8px] font-black uppercase tracking-widest text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                        {trend}
                    </span>
                )}
            </div>
            <div className="text-2xl font-black text-foreground tracking-tight leading-none mb-1">
                {value}
            </div>
            <div className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground/50">
                {label}
            </div>
        </div>
    );
}
