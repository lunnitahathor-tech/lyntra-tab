'use client';

import React, { useState } from 'react';
import {
    CheckCircle2,
    Circle,
    AlertCircle,
    ChevronRight,
    History,
    Info,
    ExternalLink,
    ShieldAlert,
    Save
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { BrainPlaybook, BrainPlaybookRun, BrainPlaybookStep } from '@/lib/brain/contracts';

interface Props {
    playbook: BrainPlaybook;
    run: BrainPlaybookRun;
    onStepComplete?: (stepId: string, evidence?: any) => void;
    onDecision?: (decision: string, reason: string) => void;
}

export function BrainPlaybookRunPanel({ playbook, run, onStepComplete, onDecision }: Props) {
    const [activeStepId, setActiveStepId] = useState<string | undefined>(run.current_step_id || (playbook.steps as any[])[0]?.id);

    const steps = playbook.steps as any[];
    const currentStep = (steps as any).find((s: any) => s.id === activeStepId);
    const progress = (((steps as any).findIndex((s: any) => s.id === activeStepId) + 1) / (steps as any).length) * 100;

    return (
        <div className="flex flex-col h-full bg-white dark:bg-black/20 border-l border-slate-200 dark:border-white/5 animate-in fade-in slide-in-from-right-4 duration-500">
            {/* Header */}
            <div className="p-6 border-b border-slate-200 dark:border-white/5 bg-white/[0.01]">
                <div className="flex items-center gap-2 mb-2">
                    <ShieldAlert className="h-4 w-4 text-[#C448FA]" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-[#C448FA]">Resolución Guiada</span>
                </div>
                <h3 className="text-lg font-black text-slate-700 dark:text-white/90 leading-tight mb-1">{playbook.label}</h3>
                <p className="text-[11px] text-slate-500 dark:text-white/40 font-medium mb-4">{playbook.description}</p>

                {/* Progress Bar */}
                <div className="space-y-1.5">
                    <div className="flex justify-between text-[9px] font-black uppercase tracking-widest text-slate-500 dark:text-white/20">
                        <span>Progreso de Resolución</span>
                        <span className="text-[#C448FA]">{(progress as any).toFixed(0)}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-gradient-to-r from-[#C448FA] to-[#D16BFF] transition-all duration-1000"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                </div>
            </div>

            {/* Steps List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {((steps as any) as any).map((step: any, idx: number) => {
                    const isCompleted = idx < ((steps as any) as any).findIndex((s: any) => s.id === activeStepId);
                    const isActive = step.id === activeStepId;
                    const isPending = idx > ((steps as any) as any).findIndex((s: any) => s.id === activeStepId);

                    return (
                        <div
                            key={step.id}
                            className={cn(
                                "group relative p-4 rounded-xl border transition-all duration-300 cursor-pointer",
                                isActive ? "bg-white/[0.03] border-[#C448FA]/30 shadow-lg shadow-sm dark:shadow-[#C448FA]/5" : "bg-transparent border-slate-200 dark:border-white/5 hover:border-slate-300 dark:border-white/10",
                                isCompleted && "opacity-50"
                            )}
                            onClick={() => !isPending && setActiveStepId(step.id)}
                        >
                            <div className="flex items-start gap-3">
                                <div className={cn(
                                    "h-6 w-6 rounded-full flex items-center justify-center shrink-0 border transition-colors",
                                    isCompleted ? "bg-[#C448FA] border-[#C448FA] text-white" :
                                        isActive ? "bg-transparent border-[#C448FA] text-[#C448FA]" :
                                            "bg-transparent border-slate-300 dark:border-white/10 text-white/20"
                                )}>
                                    {isCompleted ? <CheckCircle2 className="h-3.5 w-3.5" /> :
                                        isActive ? <div className="h-1.5 w-1.5 rounded-full bg-[#C448FA] animate-pulse" /> :
                                            <Circle className="h-3.5 w-3.5" />}
                                </div>

                                <div className="flex-1 min-w-0">
                                    <h4 className={cn(
                                        "text-[11px] font-black leading-tight uppercase tracking-tight",
                                        isActive ? "text-white" : "text-slate-500 dark:text-white/40"
                                    )}>
                                        {step.title}
                                    </h4>
                                    {isActive && (
                                        <div className="mt-2 space-y-3 animate-in fade-in slide-in-from-top-1 duration-300">
                                            <p className="text-[11px] text-slate-700 dark:text-white/50 leading-relaxed">
                                                {step.description}
                                            </p>

                                            {/* Step Action Context */}
                                            <div className="p-3 rounded-lg bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 space-y-2">
                                                <div className="flex items-center gap-1.5">
                                                    <Info className="h-3 w-3 text-slate-500 dark:text-white/30" />
                                                    <span className="text-[9px] font-bold text-slate-500 dark:text-white/30 uppercase tracking-widest">Procedimiento</span>
                                                </div>
                                                <div className="text-[10px] text-slate-700 dark:text-white/60 font-medium">
                                                    {step.step_type === 'review_context' && "Analice el contexto relacionado antes de actuar."}
                                                    {step.step_type === 'check_evidence' && "Verifique la presencia de documentos o logs requeridos."}
                                                    {step.step_type === 'record_decision' && "Debe registrar una decisión formal para continuar."}
                                                </div>
                                            </div>

                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    onStepComplete?.(step.id);
                                                }}
                                                className="w-full h-8 bg-[#C448FA] hover:bg-[#D16BFF] text-white text-[10px] font-black rounded-lg flex items-center justify-center gap-2 transition-all shadow-lg shadow-sm dark:shadow-[#C448FA]/20 active:scale-95"
                                            >
                                                COMPLETAR PASO <ChevronRight className="h-3.5 w-3.5" />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Footer / Decision History */}
            <div className="p-4 border-t border-slate-200 dark:border-white/5 bg-white/[0.01]">
                <div className="flex items-center justify-between mb-3 px-1">
                    <div className="flex items-center gap-2">
                        <History className="h-4 w-4 text-slate-500 dark:text-white/20" />
                        <span className="text-[9px] font-black uppercase tracking-widest text-slate-500 dark:text-white/30">Historial de Decisiones</span>
                    </div>
                    <button className="text-[9px] font-bold text-[#C448FA] hover:underline">Ver Auditoría</button>
                </div>
                <div className="space-y-2 max-h-32 overflow-y-auto pr-1">
                    <div className="text-[10px] text-slate-500 dark:text-white/20 italic text-center py-4 px-2 border border-dashed border-slate-200 dark:border-white/5 rounded-lg">
                        No hay decisiones registradas aún en este run.
                    </div>
                </div>
            </div>
        </div>
    );
}
