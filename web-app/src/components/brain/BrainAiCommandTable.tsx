"use client";

import React from "react";
import {
    Shield,
    Zap,
    AlertCircle,
    ShieldAlert,
    Activity,
    Info,
    ChevronRight,
    Search
} from "lucide-react";
import { cn } from "@/lib/utils";
import { BrainAiCommand, AiCommandRiskLevel } from "@/lib/brain/contracts";

interface BrainAiCommandTableProps {
    commands: BrainAiCommand[];
    loading?: boolean;
    className?: string;
}

export function BrainAiCommandTable({
    commands,
    loading,
    className
}: BrainAiCommandTableProps) {
    if (loading) {
        return (
            <div className={cn("space-y-3 animate-pulse", className)}>
                {[1, 2, 3, 4, 5].map(i => (
                    <div key={i} className="h-16 bg-white dark:bg-slate-900 border border-slate-800 rounded-xl" />
                ))}
            </div>
        );
    }

    if (commands.length === 0) {
        return (
            <div className={cn("p-12 text-center bg-white dark:bg-slate-900/50 border border-dashed border-slate-800 rounded-2xl", className)}>
                <Activity className="h-10 w-10 text-slate-800 mx-auto mb-4" />
                <p className="text-sm text-slate-500 font-bold">No hay comandos registrados en el catálogo.</p>
                <p className="text-xs text-slate-600 mt-1">El catálogo se sincroniza con el motor de políticas central.</p>
            </div>
        );
    }

    return (
        <div className={cn("overflow-hidden border border-slate-800 rounded-2xl bg-white dark:bg-slate-900/40 backdrop-blur-md", className)}>
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-white dark:bg-black/60 border-b border-slate-800/80">
                            <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-500 tracking-[0.2em]">Comando</th>
                            <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-500 tracking-[0.2em]">Riesgo</th>
                            <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-500 tracking-[0.2em]">Seguridad</th>
                            <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-500 tracking-[0.2em]">Capabilities</th>
                            <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-500 tracking-[0.2em] text-right">Estado</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/40">
                        {commands.map((cmd) => (
                            <tr key={cmd.id} className="hover:bg-slate-800/20 transition-all group">
                                <td className="px-6 py-5">
                                    <div className="flex items-center gap-4">
                                        <div className="p-2.5 bg-white dark:bg-slate-950/50 rounded-xl border border-slate-800/50 text-purple-400 group-hover:border-purple-500/30 transition-colors">
                                            <Zap className="h-4 w-4" />
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm font-black text-slate-800 dark:text-white font-mono">{cmd.command_key}</span>
                                                <Info className="h-3 w-3 text-slate-600 cursor-help" />
                                            </div>
                                            <p className="text-[10px] text-slate-500 font-medium mt-0.5">{cmd.label}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-5">
                                    {getRiskBadge(cmd.risk_level)}
                                </td>
                                <td className="px-6 py-5">
                                    <div className="flex items-center gap-2">
                                        <Shield className="h-3.5 w-3.5 text-slate-600" />
                                        <span className="text-[11px] font-bold text-slate-500 dark:text-white/70">Nivel {cmd.required_security_level}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-5">
                                    <div className="flex items-center gap-1.5">
                                        {cmd.supports_attachments && (
                                            <span className="px-1.5 py-0.5 bg-white dark:bg-slate-800 text-slate-500 dark:text-white/70 text-[9px] font-black uppercase rounded border border-slate-700/50">Docs</span>
                                        )}
                                        {cmd.supports_snapshots && (
                                            <span className="px-1.5 py-0.5 bg-white dark:bg-slate-800 text-slate-400 text-[9px] font-black uppercase rounded border border-slate-700/50">Snap</span>
                                        )}
                                        {!cmd.supports_attachments && !cmd.supports_snapshots && (
                                            <span className="text-[10px] text-slate-700 font-mono italic">Text Only</span>
                                        )}
                                    </div>
                                </td>
                                <td className="px-6 py-5 text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        <div className={cn(
                                            "h-1.5 w-1.5 rounded-full",
                                            cmd.status === 'ACTIVE' ? "bg-emerald-500 shadow-sm dark:shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "bg-slate-600"
                                        )} />
                                        <span className={cn(
                                            "text-[10px] font-black uppercase tracking-widest",
                                            cmd.status === 'ACTIVE' ? "text-emerald-400" : "text-slate-500"
                                        )}>
                                            {cmd.status}
                                        </span>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

function getRiskBadge(level: AiCommandRiskLevel) {
    switch (level) {
        case 'LOW':
            return (
                <div className="flex items-center gap-2 text-emerald-500">
                    <span className="text-[10px] font-black uppercase tracking-tighter">Bajo</span>
                </div>
            );
        case 'MEDIUM':
            return (
                <div className="flex items-center gap-2 text-amber-500">
                    <AlertCircle className="h-3 w-3" />
                    <span className="text-[10px] font-black uppercase tracking-tighter">Medio</span>
                </div>
            );
        case 'HIGH':
            return (
                <div className="flex items-center gap-2 text-orange-500">
                    <ShieldAlert className="h-3 w-3" />
                    <span className="text-[10px] font-black uppercase tracking-tighter">Alto</span>
                </div>
            );
        case 'CRITICAL':
            return (
                <div className="flex items-center gap-2 text-red-500 animate-pulse">
                    <ShieldAlert className="h-3 w-3" />
                    <span className="text-[10px] font-black uppercase tracking-tighter">Crítico</span>
                </div>
            );
        default:
            return <span className="text-slate-500 text-[10px] font-bold">{level}</span>;
    }
}
