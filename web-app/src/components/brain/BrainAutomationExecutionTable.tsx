"use client";

import React from "react";
import {
    Clock,
    CheckCircle2,
    XCircle,
    Loader2,
    AlertTriangle,
    ArrowRight
} from "lucide-react";
import { cn } from "@/lib/utils";
import { AutomationExecution } from "@/lib/brain/contracts";

interface BrainAutomationExecutionTableProps {
    executions: AutomationExecution[];
    loading?: boolean;
    className?: string;
}

export function BrainAutomationExecutionTable({
    executions,
    loading,
    className
}: BrainAutomationExecutionTableProps) {
    if (loading) {
        return (
            <div className={cn("space-y-3 animate-pulse", className)}>
                {[(1 as any), (2 as any), (3 as any)].map(i => (
                    <div key={i} className="h-12 bg-white dark:bg-slate-900 border border-slate-800 rounded-lg" />
                ))}
            </div>
        );
    }

    if ((executions as any[]).length === 0) {
        return (
            <div className={cn("p-12 text-center bg-white dark:bg-slate-900/50 border border-dashed border-slate-800 rounded-xl", className)}>
                <Clock className="h-8 w-8 text-slate-700 mx-auto mb-3" />
                <p className="text-sm text-slate-500">No hay ejecuciones registradas recientemente.</p>
            </div>
        );
    }

    return (
        <div className={cn("overflow-hidden border border-slate-800 rounded-xl bg-white dark:bg-slate-900", className)}>
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-white dark:bg-black/40 border-b border-slate-800">
                            <th className="px-4 py-3 text-[10px] font-black uppercase text-slate-500 tracking-widest">Regla / Trigger</th>
                            <th className="px-4 py-3 text-[10px] font-black uppercase text-slate-500 tracking-widest">Estado</th>
                            <th className="px-4 py-3 text-[10px] font-black uppercase text-slate-500 tracking-widest">Impacto</th>
                            <th className="px-4 py-3 text-[10px] font-black uppercase text-slate-500 tracking-widest text-right">Tiempo</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/50">
                        {(executions as any[]).map((exec) => (
                            <tr key={exec.id} className="hover:bg-slate-800/30 transition-colors group">
                                <td className="px-4 py-4">
                                    <div className="flex flex-col">
                                        <span className="text-xs font-bold text-slate-200">
                                            {(exec as any)?.brain_automation_rules?.name || "Regla desconocida"}
                                        </span>
                                        <span className="text-[10px] text-slate-500 font-mono">
                                            {exec.trigger_event}
                                        </span>
                                    </div>
                                </td>
                                <td className="px-4 py-4">
                                    {getStatusIcon(exec.status)}
                                </td>
                                <td className="px-4 py-4">
                                    <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-white/70">
                                        <span className="px-1.5 py-0.5 bg-white dark:bg-slate-800 rounded text-[9px] font-mono border border-slate-700">
                                            {exec.trigger_entity_type || 'N/A'}
                                        </span>
                                        <ArrowRight className="h-3 w-3 text-slate-600" />
                                        <span className="truncate max-w-[120px] text-slate-500">
                                            {exec.trigger_entity_id || 'Global'}
                                        </span>
                                    </div>
                                </td>
                                <td className="px-4 py-4 text-right whitespace-nowrap">
                                    <span className="text-[10px] text-slate-500 font-medium">
                                        {formatRelativeTime(exec.created_at)}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

function getStatusIcon(status: string) {
    switch (status) {
        case 'completed':
            return (
                <div className="flex items-center gap-2 text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span className="text-[10px] font-bold uppercase tracking-tighter">Éxito</span>
                </div>
            );
        case 'failed':
            return (
                <div className="flex items-center gap-2 text-red-400">
                    <XCircle className="h-3.5 w-3.5" />
                    <span className="text-[10px] font-bold uppercase tracking-tighter">Fallo</span>
                </div>
            );
        case 'running':
            return (
                <div className="flex items-center gap-2 text-purple-400">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span className="text-[10px] font-bold uppercase tracking-tighter">Ejecutando</span>
                </div>
            );
        case 'skipped':
            return (
                <div className="flex items-center gap-2 text-slate-500">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    <span className="text-[10px] font-bold uppercase tracking-tighter">Omitido</span>
                </div>
            );
        default:
            return <span className="text-[10px] text-slate-600 uppercase font-bold">{status}</span>;
    }
}

function formatRelativeTime(dateStr: string) {
    const date = new (globalThis as any).Date(dateStr);
    const now = new (globalThis as any).Date();
    const diff = (now as any).getTime() - (date as any).getTime();

    if (diff < 60000) return 'Hace un momento';
    if (diff < 3600000) return `Hace ${(globalThis as any).Math.floor(diff / (60000 as any))}m`;
    if (diff < 86400000) return `Hace ${(globalThis as any).Math.floor(diff / (3600000 as any))}h`;

    return date.toLocaleDateString([], { day: '2-digit', month: 'short' });
}
