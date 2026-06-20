"use client";

import React from "react";
import { Activity, ShieldCheck, AlertTriangle, XCircle, Clock, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { BrainHealthSignals } from "@/lib/brain/contracts";

interface BrainHealthPanelProps {
    signals: BrainHealthSignals;
    loading?: boolean;
    className?: string;
}

export function BrainHealthPanel({
    signals,
    loading,
    className
}: BrainHealthPanelProps) {
    if (loading) {
        return (
            <div className={cn("bg-white dark:bg-slate-900 border border-slate-800 rounded-xl p-6 animate-pulse", className)}>
                <div className="h-6 w-1/4 bg-white dark:bg-slate-800 rounded mb-6" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[1, 2, 3, 4].map(i => (
                        <div key={i} className="h-16 bg-white dark:bg-slate-800 rounded-lg" />
                    ))}
                </div>
            </div>
        );
    }

    const { status, last_updated } = signals;

    return (
        <div className={cn(
            "bg-white dark:bg-slate-900 border border-slate-800 rounded-xl overflow-hidden",
            className
        )}>
            {/* Header */}
            <div className={cn(
                "p-4 flex items-center justify-between border-b border-slate-800",
                getStatusBg(status)
            )}>
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-white dark:bg-black/20 rounded-lg">
                        <Activity className="h-5 w-5" />
                    </div>
                    <div>
                        <h3 className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
                            Salud del Sistema
                            {getStatusBadge(status)}
                        </h3>
                        <p className="text-[10px] opacity-70 font-medium">
                            Última actualización: {new (globalThis as any).Date(last_updated).toLocaleTimeString()}
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1 bg-white dark:bg-black/20 rounded-full">
                    <div className={cn("h-1.5 w-1.5 rounded-full animate-pulse", getStatusDotColor(status))} />
                    <span className="text-[10px] font-black uppercase tracking-tighter">Live Monitor</span>
                </div>
            </div>

            {/* Signals Grid */}
            <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4 bg-white dark:bg-slate-900/50">
                <SignalCard
                    label="Entrega de Mensajes"
                    value={signals.message_delivery_failure_rate}
                    threshold={10}
                    icon={Zap}
                />
                <SignalCard
                    label="Carga de Adjuntos"
                    value={signals.attachment_upload_failure_rate}
                    threshold={5}
                    icon={Activity}
                />
                <SignalCard
                    label="Ejecución de IA"
                    value={signals.ai_run_failure_rate}
                    threshold={5}
                    icon={ShieldCheck}
                />
                <SignalCard
                    label="Procesamiento Snapshots"
                    value={signals.snapshot_processing_failure_rate}
                    threshold={5}
                    icon={Clock}
                />
            </div>

            <div className="px-4 py-3 bg-white dark:bg-slate-950/50 border-t border-slate-800 flex items-center justify-between">
                <span className="text-[10px] text-slate-500 font-medium italic">
                    Instrumentación de telemetría activa vía `brain_analytics_events`
                </span>
                <button className="text-[10px] font-black text-purple-400 hover:text-purple-300 uppercase tracking-widest transition-colors">
                    Ver logs de sistema
                </button>
            </div>
        </div>
    );
}

function SignalCard({ label, value, threshold, icon: Icon }: any) {
    const isError = value > threshold;
    return (
        <div className={cn(
            "flex items-center justify-between p-3 rounded-lg border transition-all",
            isError ? "bg-red-500/5 border-red-500/20" : "bg-white dark:bg-slate-800/20 border-slate-800/50 hover:border-slate-700"
        )}>
            <div className="flex items-center gap-3">
                <div className={cn(
                    "p-1.5 rounded-md",
                    isError ? "bg-red-500/20 text-red-400" : "bg-white dark:bg-slate-800 text-slate-500"
                )}>
                    <Icon className="h-3.5 w-3.5" />
                </div>
                <span className="text-[11px] font-bold text-slate-500 dark:text-white/70">{label}</span>
            </div>
            <div className="flex flex-col items-end">
                <span className={cn(
                    "text-xs font-black",
                    isError ? "text-red-400" : "text-emerald-400"
                )}>
                    {value > 0 ? `${value} fallos` : "Óptimo"}
                </span>
                <span className="text-[9px] text-slate-600 font-mono">T: {threshold}</span>
            </div>
        </div>
    );
}

function getStatusBg(status: string) {
    switch (status) {
        case 'healthy': return "bg-emerald-500/10 text-emerald-400";
        case 'warning': return "bg-amber-500/10 text-amber-500";
        case 'critical': return "bg-red-500/10 text-red-500";
        default: return "bg-white dark:bg-slate-800 text-slate-400";
    }
}

function getStatusDotColor(status: string) {
    switch (status) {
        case 'healthy': return "bg-emerald-500";
        case 'warning': return "bg-amber-500";
        case 'critical': return "bg-red-500";
        default: return "bg-slate-600";
    }
}

function getStatusBadge(status: string) {
    switch (status) {
        case 'healthy': return <ShieldCheck className="h-3.5 w-3.5" />;
        case 'warning': return <AlertTriangle className="h-3.5 w-3.5" />;
        case 'critical': return <XCircle className="h-3.5 w-3.5" />;
        default: return null;
    }
}
