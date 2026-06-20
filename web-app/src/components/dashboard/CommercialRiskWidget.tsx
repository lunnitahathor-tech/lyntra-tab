"use client";

import React, { useMemo } from "react";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import {
    ShieldAlert,
    AlertTriangle,
    Clock,
    Banknote,
    Receipt,
    Landmark,
    Truck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type {
    CommercialRiskData,
    Debtor,
    Obligation,
    ObligationSeverity,
    ObligationCategory,
} from "@/types/treasury";

// ─── Props ────────────────────────────────────────────────────────────────────

type CommercialRiskWidgetProps = {
    data: CommercialRiskData | undefined;
    isLoading: boolean;
    error?: boolean;
};

// ─── Helpers (pure, outside render) ───────────────────────────────────────────

/** Returns a human-readable label for the due date */
function getDueLabel(days: number): string {
    if (days < 0) return "⚠️ Vencida";
    if (days === 0) return "Vence hoy";
    if (days === 1) return "Vence mañana";
    return `Vence en ${days} días`;
}

/** Maps risk_percentage to a tailwind color class for the bar */
function getRiskBarColor(pct: number) {
    if (pct >= 80) return "bg-red-500";
    if (pct >= 50) return "bg-orange-500";
    return "bg-amber-400";
}

/** Maps risk_percentage to a softer bg for the row indicator */
function getRiskBgAccent(pct: number) {
    if (pct >= 80) return "bg-red-500/10 text-red-400 border-red-500/20";
    if (pct >= 50) return "bg-orange-500/10 text-orange-400 border-orange-500/20";
    return "bg-amber-400/10 text-amber-300 border-amber-400/20";
}

/** Maps severity to dot color classes */
function getSeverityClasses(severity: ObligationSeverity) {
    switch (severity) {
        case "critical":
            return {
                dot: "bg-red-500",
                ping: "bg-red-500/60 animate-ping",
                text: "text-red-400",
            };
        case "warning":
            return {
                dot: "bg-orange-500",
                ping: "bg-orange-500/40 animate-[ping_2s_cubic-bezier(0,0,0.2,1)_infinite]",
                text: "text-orange-400",
            };
        case "info":
        default:
            return {
                dot: "bg-cyan-500",
                ping: "bg-cyan-500/30 animate-[ping_3s_cubic-bezier(0,0,0.2,1)_infinite]",
                text: "text-cyan-400",
            };
    }
}

/** Maps category to a tiny icon */
function getCategoryIcon(cat: ObligationCategory) {
    switch (cat) {
        case "tax":
            return <Receipt className="h-3 w-3" />;
        case "payroll":
            return <Banknote className="h-3 w-3" />;
        case "loan":
            return <Landmark className="h-3 w-3" />;
        case "supplier":
            return <Truck className="h-3 w-3" />;
    }
}

/** Compact currency formatter */
const fmtCurrency = (value: number, currency: string = "EUR") =>
    new Intl.NumberFormat("es-ES", {
        style: "currency",
        currency,
        maximumFractionDigits: 0,
    }).format(value);

// ─── Skeleton Sub-component ──────────────────────────────────────────────────

function WidgetSkeleton() {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-1">
            {/* Left skeleton */}
            <div className="space-y-4">
                <Skeleton className="h-3 w-40 bg-slate-100 dark:bg-white/5 rounded-lg" />
                {[1, 2, 3].map((i) => (
                    <div key={i} className="space-y-2">
                        <div className="flex items-center gap-3">
                            <Skeleton className="h-8 w-8 rounded-full bg-slate-100 dark:bg-white/5" />
                            <div className="flex-1 space-y-1.5">
                                <Skeleton className="h-3 w-32 bg-slate-100 dark:bg-white/5 rounded" />
                                <Skeleton className="h-2 w-full bg-slate-100 dark:bg-white/5 rounded-full" />
                            </div>
                            <Skeleton className="h-4 w-20 bg-slate-100 dark:bg-white/5 rounded" />
                        </div>
                    </div>
                ))}
            </div>
            {/* Right skeleton */}
            <div className="space-y-4">
                <Skeleton className="h-3 w-44 bg-slate-100 dark:bg-white/5 rounded-lg" />
                {[1, 2, 3].map((i) => (
                    <div key={i} className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <Skeleton className="h-2.5 w-2.5 rounded-full bg-slate-100 dark:bg-white/5" />
                            <div className="space-y-1.5">
                                <Skeleton className="h-3 w-36 bg-slate-100 dark:bg-white/5 rounded" />
                                <Skeleton className="h-2 w-20 bg-slate-100 dark:bg-white/5 rounded" />
                            </div>
                        </div>
                        <Skeleton className="h-4 w-24 bg-slate-100 dark:bg-white/5 rounded" />
                    </div>
                ))}
            </div>
        </div>
    );
}

// ─── Left Panel: Debtors ─────────────────────────────────────────────────────

function DebtorRow({ debtor, index }: { debtor: Debtor; index: number }) {
    const initials = debtor.name
        .split(" ")
        .map((w) => w[0])
        .join("")
        .substring(0, 2)
        .toUpperCase();

    const barColor = getRiskBarColor(debtor.risk_percentage);
    const accentClasses = getRiskBgAccent(debtor.risk_percentage);

    return (
        <TooltipProvider delayDuration={200}>
            <Tooltip>
                <TooltipTrigger asChild>
                    <div
                        className="flex items-center gap-3 group cursor-default py-2 px-1 rounded-xl hover:bg-slate-50 dark:bg-white/[0.02] transition-colors"
                        role="row"
                        aria-label={`${debtor.name}, ${debtor.overdue_days} días vencido, ${fmtCurrency(debtor.outstanding.value, debtor.outstanding.currency)} pendiente`}
                    >
                        {/* Avatar-Initial */}
                        <div
                            className={cn(
                                "h-8 w-8 rounded-full flex items-center justify-center text-[10px] font-black uppercase tracking-wider border flex-shrink-0",
                                accentClasses
                            )}
                        >
                            {initials}
                        </div>

                        {/* Name + Bar */}
                        <div className="flex-1 min-w-0 space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] font-bold text-slate-200 truncate leading-none">
                                    {debtor.name}
                                </span>
                                <span className="text-[11px] font-black text-slate-100 tabular-nums whitespace-nowrap">
                                    {fmtCurrency(debtor.outstanding.value, debtor.outstanding.currency)}
                                </span>
                            </div>

                            {/* Risk bar */}
                            <div className="h-1.5 w-full bg-white/[0.04] rounded-full overflow-hidden">
                                <div
                                    className={cn(
                                        "h-full rounded-full transition-all duration-1000 ease-out",
                                        barColor
                                    )}
                                    style={{ width: `${Math.min(debtor.risk_percentage, 100)}%` }}
                                />
                            </div>
                        </div>

                        {/* Overdue badge */}
                        <Badge
                            variant="outline"
                            className={cn(
                                "text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-lg border flex-shrink-0",
                                accentClasses
                            )}
                        >
                            +{debtor.overdue_days}d
                        </Badge>
                    </div>
                </TooltipTrigger>
                <TooltipContent
                    side="top"
                    className="bg-white dark:bg-[#0a0a0a] border-slate-300 dark:border-white/10 text-white rounded-xl px-4 py-3 shadow-2xl"
                >
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-white/70 mb-1">
                        Importe pendiente de cobro
                    </p>
                    <p className="text-sm font-black text-slate-800 dark:text-white">
                        {fmtCurrency(debtor.outstanding.value, debtor.outstanding.currency)}
                    </p>
                    <p className="text-[9px] text-slate-500 mt-1">
                        {debtor.overdue_days} días vencido · Riesgo {debtor.risk_percentage}%
                    </p>
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
    );
}

function DebtorsPanel({ debtors }: { debtors: Debtor[] }) {
    if (debtors.length === 0) {
        return (
            <div className="flex-1 flex items-center justify-center py-8">
                <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">
                    Sin deudores vencidos
                </p>
            </div>
        );
    }

    return (
        <div className="flex-1 space-y-1" role="table" aria-label="Top 3 deudores vencidos">
            {debtors.slice(0, 3).map((d, i) => (
                <DebtorRow key={d.id} debtor={d} index={i} />
            ))}
        </div>
    );
}

// ─── Right Panel: Obligations ────────────────────────────────────────────────

function ObligationRow({ obligation }: { obligation: Obligation }) {
    const severity = getSeverityClasses(obligation.severity);
    const dueLabel = getDueLabel(obligation.days_until_due);
    const catIcon = getCategoryIcon(obligation.category);

    return (
        <div
            className="flex items-center justify-between gap-3 py-2 px-1 rounded-xl hover:bg-slate-50 dark:bg-white/[0.02] transition-colors group"
            role="row"
            aria-label={`${obligation.name}, ${fmtCurrency(obligation.amount.value, obligation.amount.currency)}, ${dueLabel}`}
        >
            {/* Left: dot + info */}
            <div className="flex items-center gap-3 min-w-0 flex-1">
                {/* Severity dot with ping */}
                <div className="relative flex-shrink-0 h-2.5 w-2.5">
                    <span className={cn("absolute inset-0 rounded-full", severity.ping)} />
                    <span className={cn("absolute inset-0 rounded-full", severity.dot)} />
                </div>

                <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-1.5">
                        <span className={cn("opacity-50", severity.text)}>{catIcon}</span>
                        <span className="text-[11px] font-bold text-slate-200 truncate leading-none">
                            {obligation.name}
                        </span>
                    </div>
                    <p className={cn("text-[9px] font-bold uppercase tracking-widest", severity.text)}>
                        {dueLabel}
                    </p>
                </div>
            </div>

            {/* Right: amount */}
            <span className="text-[11px] font-black text-slate-100 tabular-nums whitespace-nowrap">
                {fmtCurrency(obligation.amount.value, obligation.amount.currency)}
            </span>
        </div>
    );
}

function ObligationsPanel({ obligations }: { obligations: Obligation[] }) {
    if (obligations.length === 0) {
        return (
            <div className="flex-1 flex items-center justify-center py-8">
                <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">
                    Sin obligaciones próximas
                </p>
            </div>
        );
    }

    return (
        <div className="flex-1 space-y-1" role="table" aria-label="Obligaciones inminentes">
            {obligations.slice(0, 3).map((o) => (
                <ObligationRow key={o.id} obligation={o} />
            ))}
        </div>
    );
}

// ─── Main Widget ─────────────────────────────────────────────────────────────

export function CommercialRiskWidget({
    data,
    isLoading,
    error,
}: CommercialRiskWidgetProps) {
    const isEmpty = !isLoading && data && data.debtors.length === 0 && data.obligations.length === 0;

    return (
        <Card className="group/card overflow-hidden rounded-[2.5rem] border border-violet-500/35 bg-[linear-gradient(180deg,rgba(16,16,26,0.96)_0%,rgba(8,8,14,0.98)_100%)] shadow-[0_0_0_1px_rgba(139,92,246,0.08),0_10px_30px_rgba(139,92,246,0.10)] transition-all duration-300 hover:border-violet-400/55 hover:shadow-[0_0_0_1px_rgba(168,85,247,0.18),0_14px_38px_rgba(139,92,246,0.16)]">
            {/* Header */}
            <CardHeader className="border-b border-violet-500/20 px-8 py-6 flex flex-row items-center justify-between">
                <div className="space-y-1">
                    <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-3">
                        <ShieldAlert className="h-4 w-4 text-violet-400" />
                        Riesgo Comercial y Obligaciones
                    </CardTitle>
                    <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-1">
                        Top 3 deudores vencidos y próximos compromisos
                    </p>
                </div>
                {data?.last_updated && (
                    <div className="flex items-center gap-1.5 opacity-0 group-hover/card:opacity-100 transition-opacity">
                        <Clock className="h-3 w-3 text-slate-600" />
                        <span className="text-[9px] font-bold text-slate-600 tabular-nums tracking-wider uppercase">
                            Actualizado: {new Date(data.last_updated).toLocaleTimeString("es-ES", {
                                hour: "2-digit",
                                minute: "2-digit",
                            })}
                        </span>
                    </div>
                )}
            </CardHeader>

            <CardContent className="px-8 pb-8 pt-6">
                {/* Loading state */}
                {isLoading && !data && <WidgetSkeleton />}

                {/* Error state */}
                {error && !data && (
                    <div className="flex flex-col items-center justify-center py-10 text-center opacity-40">
                        <AlertTriangle className="h-8 w-8 text-rose-500/60 mb-3" />
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                            No se pudo cargar el riesgo comercial
                        </p>
                    </div>
                )}

                {/* Empty state */}
                {isEmpty && (
                    <div className="flex flex-col items-center justify-center py-10 text-center opacity-40">
                        <ShieldAlert className="h-8 w-8 text-emerald-500/60 mb-3" />
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                            Seguridad Activa
                        </p>
                        <p className="text-[9px] font-bold text-slate-600 uppercase tracking-widest mt-1">
                            Sin alertas de riesgo
                        </p>
                    </div>
                )}

                {/* Data state */}
                {data && !isEmpty && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* LEFT: Debtors */}
                        <div className="space-y-3">
                            <div className="flex items-center gap-2 mb-1">
                                <div className="h-1 w-6 rounded-full bg-gradient-to-r from-red-500 to-orange-500" />
                                <span className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-500">
                                    Riesgo de Cobro
                                </span>
                            </div>
                            <DebtorsPanel debtors={data.debtors} />
                        </div>

                        {/* Vertical divider (desktop) */}
                        <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-px bg-slate-100 dark:bg-white/5" style={{ display: "none" }} />

                        {/* RIGHT: Obligations */}
                        <div className="space-y-3 md:border-l md:border-slate-200 dark:border-white/5 md:pl-6">
                            <div className="flex items-center gap-2 mb-1">
                                <div className="h-1 w-6 rounded-full bg-gradient-to-r from-orange-500 to-cyan-500" />
                                <span className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-500">
                                    Obligaciones Inminentes
                                </span>
                            </div>
                            <ObligationsPanel obligations={data.obligations} />
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

export default CommercialRiskWidget;
