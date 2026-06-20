"use client";

import React from "react";
import { 
    AlertCircle, 
    AlertTriangle, 
    CheckCircle2, 
    ShieldAlert, 
    Eye, 
    Zap,
    Lock,
    Unlock,
    Info
} from "lucide-react";
import { cn } from "@/lib/utils";
import { PolicyValidationSummary, PolicyReadinessState } from "@/lib/brain/policy-validation";

interface PolicyValidationPanelProps {
    validation?: PolicyValidationSummary;
    loading?: boolean;
    className?: string;
}

const READINESS_CONFIG: Record<PolicyReadinessState, { label: string, color: string, icon: any }> = {
    draft_only: { label: "Borrador Incompleto", color: "text-slate-400 bg-slate-400/10 border-slate-400/20", icon: Info },
    valid_for_review: { label: "Listo para Revisión", color: "text-blue-400 bg-blue-400/10 border-blue-400/20", icon: Eye },
    valid_for_approval: { label: "Listo para Aprobación", color: "text-purple-400 bg-purple-400/10 border-purple-400/20", icon: ShieldAlert },
    valid_for_deployment: { label: "Listo para Despliegue", color: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20", icon: Zap },
    blocked: { label: "Bloqueado por Seguridad", color: "text-rose-400 bg-rose-400/10 border-rose-400/20", icon: Lock },
};

export function PolicyValidationPanel({
    validation,
    loading,
    className
}: PolicyValidationPanelProps) {
    if (loading) {
        return (
            <div className={cn("p-8 animate-pulse bg-white dark:bg-slate-900/40 border border-slate-800 rounded-3xl", className)}>
                <div className="h-4 w-32 bg-white dark:bg-slate-800 rounded mb-4" />
                <div className="space-y-3">
                    <div className="h-12 bg-white dark:bg-slate-800 rounded-2xl" />
                    <div className="h-12 bg-white dark:bg-slate-800 rounded-2xl" />
                </div>
            </div>
        );
    }

    if (!validation) return null;

    const config = READINESS_CONFIG[validation.readiness];
    const StatusIcon = config.icon;

    return (
        <div className={cn("bg-white dark:bg-slate-950/40 border border-slate-800/60 rounded-3xl overflow-hidden backdrop-blur-xl", className)}>
            {/* Header: Readiness State */}
            <div className="p-6 border-b border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-white/[0.02]">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className={cn("p-3 rounded-2xl border", config.color)}>
                            <StatusIcon className="h-5 w-5" />
                        </div>
                        <div>
                            <h4 className="text-sm font-black text-slate-800 dark:text-white tracking-tight uppercase">Estado de Validación</h4>
                            <div className="flex items-center gap-2 mt-0.5">
                                <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full border", config.color)}>
                                    {config.label}
                                </span>
                                <span className="text-[10px] text-slate-500 font-medium">
                                    v{validation.validator_version} • {new Date(validation.validation_at).toLocaleTimeString()}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="p-6 space-y-8">
                {/* Errors & Warnings */}
                {validation.errors.length > 0 && (
                    <div className="space-y-4">
                        <div className="flex items-center gap-2">
                            <AlertCircle className="h-3 w-3 text-rose-500" />
                            <h5 className="text-[10px] font-black text-slate-500 dark:text-white/70 uppercase tracking-widest">Errores y Hallazgos</h5>
                        </div>
                        <div className="space-y-2">
                            {validation.errors.map((err, i) => (
                                <div key={i} className="flex gap-4 p-4 bg-rose-500/[0.03] border border-rose-500/10 rounded-2xl group hover:border-rose-500/30 transition-all">
                                    <div className="mt-0.5">
                                        {err.severity === 'error' ? (
                                            <AlertCircle className="h-4 w-4 text-rose-500" />
                                        ) : (
                                            <AlertTriangle className="h-4 w-4 text-amber-500" />
                                        )}
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-xs font-bold text-slate-200">{err.message}</p>
                                        <div className="flex items-center gap-2">
                                            <span className="text-[9px] font-black uppercase text-slate-500 bg-slate-500/10 px-1.5 py-0.5 rounded">
                                                {err.stage}
                                            </span>
                                            {err.field && (
                                                <code className="text-[9px] text-purple-400/80 font-mono">
                                                    field: {err.field}
                                                </code>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Conflicts Area */}
                {validation.conflicts.length > 0 && (
                    <div className="space-y-4">
                        <div className="flex items-center gap-2">
                            <ShieldAlert className="h-3 w-3 text-orange-500" />
                            <h5 className="text-[10px] font-black text-slate-500 dark:text-white/70 uppercase tracking-widest">Conflictos de Gobernanza</h5>
                        </div>
                        <div className="space-y-2">
                            {validation.conflicts.map((conf, i) => (
                                <div key={i} className="flex gap-4 p-4 bg-orange-500/[0.03] border border-orange-500/10 rounded-2xl">
                                    <div className="mt-0.5">
                                        <AlertTriangle className="h-4 w-4 text-orange-500" />
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-xs font-bold text-slate-200">{conf.message}</p>
                                        <p className="text-[9px] text-slate-500 font-medium">
                                            Tipo: <span className="text-orange-400/80">{conf.type}</span>
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Effect Preview */}
                <div className="space-y-4">
                    <div className="flex items-center gap-2">
                        <Zap className="h-3 w-3 text-purple-500" />
                        <h5 className="text-[10px] font-black text-slate-500 dark:text-white/70 uppercase tracking-widest">Efecto Operativo Estimado</h5>
                    </div>
                    <div className="grid grid-cols-1 gap-3">
                        {validation.effect_preview.map((preview, i) => (
                            <div key={i} className="p-4 bg-purple-500/5 border border-purple-500/10 rounded-2xl flex items-center justify-between">
                                <div className="space-y-1">
                                    <p className="text-xs font-bold text-slate-800 dark:text-white">{preview.description}</p>
                                    <div className="flex items-center gap-2">
                                        <span className="text-[10px] text-slate-500">Acción:</span>
                                        <span className="text-[10px] text-purple-400 font-black">{preview.action}</span>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-[10px] text-slate-500 mb-1 leading-none uppercase font-black">Prioridad</div>
                                    <div className="text-xl font-black text-purple-400 leading-none">{preview.priority_level}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Reference Checks */}
                <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-white/5">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <CheckCircle2 className="h-3 w-3 text-slate-500" />
                            <h5 className="text-[10px] font-black text-slate-500 dark:text-white/70 uppercase tracking-widest">Integridad de Referencias</h5>
                        </div>
                        <span className="text-[9px] text-slate-500 font-bold">
                            {validation.reference_checks.filter(c => c.exists).length}/{validation.reference_checks.length} OK
                        </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {validation.reference_checks.map((check, i) => (
                            <div 
                                key={i}
                                className={cn(
                                    "px-2.5 py-1 rounded-lg border flex items-center gap-1.5 transition-colors",
                                    check.exists 
                                        ? "bg-emerald-500/5 border-emerald-500/20 text-emerald-400/80" 
                                        : "bg-rose-500/5 border-rose-500/20 text-rose-400/80"
                                )}
                            >
                                {check.exists ? <CheckCircle2 className="h-2.5 w-2.5" /> : <AlertCircle className="h-2.5 w-2.5" />}
                                <span className="text-[9px] font-bold">{check.entity_label || check.target_id}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
