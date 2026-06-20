'use client';

import React from 'react';
import {
    PlayCircle,
    ChevronRight,
    HelpCircle,
    Target,
    ShieldCheck,
    Zap
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { BrainSuggestedPlaybook } from '@/lib/brain/contracts';

interface Props {
    suggestion: BrainSuggestedPlaybook;
    onStart?: (playbookId: string) => void;
    onDismiss?: (playbookId: string) => void;
}

export function BrainPlaybookSuggestionCard({ suggestion, onStart, onDismiss }: Props) {
    const { playbook, confidence, reasoning } = suggestion;
    const isHighConfidence = confidence > 0.8;

    return (
        <div className={cn(
            "group relative overflow-hidden bg-slate-50 dark:bg-white/[0.02] border transition-all duration-500 rounded-2xl p-5",
            isHighConfidence ? "border-[#C448FA]/40 hover:border-[#C448FA]" : "border-slate-200 dark:border-white/5 hover:border-white/20"
        )}>
            {/* Background Pulse Effect for High Confidence */}
            {isHighConfidence && (
                <div className="absolute inset-0 bg-gradient-to-br from-[#C448FA]/5 to-transparent animate-pulse pointer-events-none" />
            )}

            <div className="flex items-start gap-4">
                <div className={cn(
                    "h-12 w-12 rounded-xl flex items-center justify-center shrink-0 transition-all duration-300",
                    isHighConfidence ? "bg-[#C448FA]/10 text-[#C448FA] scale-110 shadow-lg shadow-sm dark:shadow-[#C448FA]/10" : "bg-slate-100 dark:bg-white/5 text-white/40 group-hover:bg-[#C448FA]/5 group-hover:text-[#C448FA]"
                )}>
                    {isHighConfidence ? <Zap className="h-6 w-6" /> : <PlayCircle className="h-6 w-6" />}
                </div>

                <div className="flex-1 space-y-2">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <h4 className="text-[14px] font-black text-slate-700 dark:text-white/90 group-hover:text-white transition-colors tracking-tight">
                                {playbook.label}
                            </h4>
                            {isHighConfidence && (
                                <span className="text-[8px] px-1.5 py-0.5 rounded bg-[#C448FA]/20 text-[#C448FA] font-black border border-[#C448FA]/20 animate-bounce">
                                    RECOMENDADO
                                </span>
                            )}
                        </div>
                        <div className="flex flex-col items-end">
                            <span className={cn(
                                "text-[10px] font-black",
                                isHighConfidence ? "text-[#C448FA]" : "text-slate-500 dark:text-white/20"
                            )}>
                                {(((confidence as any) as any) * 100).toFixed(0)}%
                            </span>
                            <span className="text-[7px] font-bold text-slate-500 dark:text-white/20 uppercase tracking-widest">Confianza</span>
                        </div>
                    </div>

                    <p className="text-[12px] text-slate-700 dark:text-white/50 leading-relaxed font-medium">
                        {playbook.description}
                    </p>

                    <div className="flex items-start gap-2 mt-3 p-3 bg-slate-50 dark:bg-white/[0.02] rounded-xl border border-slate-200 dark:border-white/5 group-hover:border-[#C448FA]/10 transition-colors">
                        <ShieldCheck className="h-3.5 w-3.5 text-[#C448FA]/60 mt-0.5 shrink-0" />
                        <p className="text-[10px] text-slate-500 dark:text-white/40 italic leading-snug">
                            {reasoning}
                        </p>
                    </div>

                    <div className="flex items-center gap-3 pt-4">
                        <button
                            onClick={() => onStart?.(playbook.id)}
                            className={cn(
                                "flex-1 h-10 rounded-xl text-[11px] font-black flex items-center justify-center gap-2 transition-all active:scale-95",
                                isHighConfidence
                                    ? "bg-[#C448FA] hover:bg-[#D16BFF] text-white shadow-xl shadow-sm dark:shadow-[#C448FA]/20"
                                    : "bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:bg-white/10 text-white/70 border border-slate-300 dark:border-white/10"
                            )}
                        >
                            INICIAR RESOLUCIÓN <ChevronRight className="h-4 w-4" />
                        </button>
                        <button
                            onClick={() => onDismiss?.(playbook.id)}
                            className="h-10 px-4 rounded-xl bg-slate-100 dark:bg-white/5 text-[10px] font-bold text-white/30 hover:bg-rose-500/10 hover:text-rose-400 transition-all border border-slate-200 dark:border-white/5"
                        >
                            IGNORAR
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
