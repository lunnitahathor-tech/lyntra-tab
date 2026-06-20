"use client";

import React from "react";
import {
    Zap,
    Play,
    Pause,
    Settings2,
    Trash2,
    Clock
} from "lucide-react";
import { cn } from "@/lib/utils";
import { AutomationRule } from "@/lib/brain/contracts";

interface BrainAutomationRuleCardProps {
    rule: AutomationRule;
    onToggle: (id: string, currentStatus: string) => void;
    onEdit?: (rule: AutomationRule) => void;
    onDelete?: (id: string) => void;
    className?: string;
}

export function BrainAutomationRuleCard({
    rule,
    onToggle,
    onEdit,
    onDelete,
    className
}: BrainAutomationRuleCardProps) {
    const isActive = rule.status === 'active';
    const primaryAction = Array.isArray(rule.action_payload) ? rule.action_payload[0] : rule.action_payload;

    return (
        <div className={cn(
            "bg-white dark:bg-slate-900 border border-slate-800 rounded-xl overflow-hidden group transition-all duration-300",
            isActive ? "hover:border-purple-500/50" : "opacity-75 hover:opacity-100",
            className
        )}>
            <div className="p-5 space-y-4">
                {/* Header */}
                <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                        <div className={cn(
                            "p-2 rounded-lg",
                            isActive ? "bg-purple-500/20 text-purple-400" : "bg-white dark:bg-slate-800 text-slate-500"
                        )}>
                            <Zap className="h-4 w-4" />
                        </div>
                        <div>
                            <h3 className="text-sm font-bold text-slate-200 group-hover:text-slate-800 dark:text-white transition-colors">
                                {rule.name}
                            </h3>
                            <p className="text-[10px] text-slate-500 font-medium">
                                Trigger: <span className="text-slate-500 dark:text-white/70 uppercase tracking-tighter">{rule.trigger_type}</span>
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                            type="button"
                            onClick={() => onEdit?.(rule)}
                            className="p-1.5 hover:bg-slate-800 rounded-md text-slate-500 hover:text-slate-500 dark:text-white/70 transition-colors"
                        >
                            <Settings2 className="h-4 w-4" />
                        </button>
                        <button
                            type="button"
                            onClick={() => onDelete?.(rule.id)}
                            className="p-1.5 hover:bg-red-500/10 rounded-md text-slate-500 hover:text-red-400 transition-colors"
                        >
                            <Trash2 className="h-4 w-4" />
                        </button>
                    </div>
                </div>

                {/* Description */}
                {rule.description && (
                    <p className="text-xs text-slate-500 dark:text-white/70 line-clamp-2 leading-relaxed">
                        {rule.description}
                    </p>
                )}

                {/* Configuration Summary */}
                <div className="p-3 bg-white dark:bg-black/20 rounded-lg border border-slate-800/50 flex flex-col gap-2">
                    <div className="flex items-center gap-2 overflow-hidden">
                        <span className="text-[10px] font-black uppercase text-slate-600 shrink-0">Acción:</span>
                        <span className="text-[10px] font-mono text-purple-300 truncate">
                            {primaryAction?.type || 'N/A'}({(globalThis as any).JSON.stringify(primaryAction?.params || {}).substring(0, 40)}...)
                        </span>
                    </div>
                    {rule.cooldown_seconds && (
                        <div className="flex items-center gap-2">
                            <Clock className="h-3 w-3 text-slate-600" />
                            <span className="text-[10px] text-slate-500">Cooldown: {rule.cooldown_seconds}s</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Footer / Controls */}
            <div className="px-5 py-3 bg-white dark:bg-slate-950/50 border-t border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        isActive ? "bg-emerald-500 shadow-sm dark:shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "bg-slate-600"
                    )} />
                    <span className={cn(
                        "text-[10px] font-black uppercase tracking-widest",
                        isActive ? "text-emerald-400" : "text-slate-500"
                    )}>
                        {isActive ? 'Activa' : 'Pausada'}
                    </span>
                </div>

                <button
                    type="button"
                    onClick={() => onToggle(rule.id, rule.status)}
                    className={cn(
                        "flex items-center gap-3 px-3 py-1 rounded-md text-[11px] font-bold transition-all",
                        isActive
                            ? "bg-amber-500/10 text-amber-500 hover:bg-amber-500/20"
                            : "bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20"
                    )}
                >
                    {isActive ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    {isActive ? 'Pausar' : 'Activar'}
                </button>
            </div>
        </div>
    );
}
