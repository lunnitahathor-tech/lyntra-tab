'use client';

import React from 'react';
import {
    History,
    ExternalLink,
    CheckCircle2,
    AlertCircle,
    Clock,
    ArrowUpRight,
    ShieldCheck,
    Brain
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { BrainSimilarCaseMatch } from '@/lib/brain/contracts';

interface Props {
    similarCases: BrainSimilarCaseMatch[];
    onOpenCase?: (recordId: string) => void;
}

export function BrainCaseMemoryPanel({ similarCases, onOpenCase }: Props) {
    if (!similarCases || similarCases.length === 0) {
        return (
            <div className="p-8 text-center space-y-3 bg-white/[0.01] rounded-2xl border border-dashed border-slate-200 dark:border-white/5">
                <div className="h-10 w-10 bg-slate-100 dark:bg-white/5 rounded-full flex items-center justify-center mx-auto">
                    <History className="h-5 w-5 text-slate-500 dark:text-white/20" />
                </div>
                <p className="text-[11px] text-slate-500 dark:text-white/30 font-medium">No se encontraron antecedentes directos para este caso.</p>
            </div>
        );
    }

    return (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
            <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                    <Brain className="h-4 w-4 text-[#C448FA]" />
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-white/40">Memoria Operativa</h4>
                </div>
                <span className="text-[9px] font-bold text-[#C448FA] bg-[#C448FA]/10 px-2 py-0.5 rounded">
                    {similarCases.length} Coincidencias
                </span>
            </div>

            <div className="space-y-3">
                {similarCases.map((match, idx) => {
                    const { memory_record, similarity_score, matching_factors } = match;
                    const isSuccess = memory_record.outcome === 'resolved' || memory_record.outcome === 'resolved_with_escalation';

                    return (
                        <div
                            key={memory_record.id}
                            className="group relative p-4 rounded-xl border border-slate-200 dark:border-white/5 bg-white/[0.01] hover:bg-white/[0.03] transition-all duration-300"
                        >
                            <div className="flex items-start justify-between mb-2">
                                <div className="flex items-center gap-2">
                                    <div className={cn(
                                        "h-2 w-2 rounded-full",
                                        isSuccess ? "bg-emerald-500" : "bg-rose-500"
                                    )} />
                                    <span className="text-[10px] font-black uppercase text-slate-700 dark:text-white/60">
                                        Resultado: {memory_record.outcome.replace(/_/g, ' ')}
                                    </span>
                                </div>
                                <div className="flex flex-col items-end">
                                    <span className="text-[10px] font-black text-[#C448FA]">
                                        {(similarity_score * 100).toFixed(0)}%
                                    </span>
                                    <span className="text-[7px] text-slate-500 dark:text-white/20 uppercase font-black tracking-widest leading-none">Similitud</span>
                                </div>
                            </div>

                            <h5 className="text-[12px] font-bold text-slate-700 dark:text-white/80 mb-2 leading-snug group-hover:text-white transition-colors">
                                {memory_record.summary}
                            </h5>

                            <div className="flex flex-wrap gap-1.5 mb-3">
                                {matching_factors.map((factor, fIdx) => (
                                    <span key={fIdx} className="text-[8px] bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-white/40 px-1.5 py-0.5 rounded border border-slate-200 dark:border-white/5 flex items-center gap-1">
                                        <ShieldCheck className="h-2.5 w-2.5 text-[#C448FA]/50" />
                                        {factor}
                                    </span>
                                ))}
                            </div>

                            <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-white/5">
                                <div className="flex items-center gap-3 text-[9px] text-slate-500 dark:text-white/20 font-bold">
                                    <span className="flex items-center gap-1">
                                        <Clock className="h-3 w-3" />
                                        {new Date(memory_record.created_at).toLocaleDateString()}
                                    </span>
                                    {memory_record.resolution_score && (
                                        <span className="flex items-center gap-1">
                                            <CheckCircle2 className="h-3 w-3 text-emerald-500/50" />
                                            Score {memory_record.resolution_score}%
                                        </span>
                                    )}
                                </div>
                                <button
                                    onClick={() => onOpenCase?.(memory_record.id)}
                                    className="p-1.5 rounded-lg bg-slate-100 dark:bg-white/5 text-white/40 hover:bg-[#C448FA]/20 hover:text-[#C448FA] transition-all active:scale-90"
                                >
                                    <ArrowUpRight className="h-3.5 w-3.5" />
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="p-4 bg-[#C448FA]/5 border border-[#C448FA]/10 rounded-xl flex items-start gap-3">
                <ShieldCheck className="h-4 w-4 text-[#C448FA] shrink-0 mt-0.5" />
                <p className="text-[10px] text-slate-700 dark:text-white/50 leading-relaxed font-medium">
                    Aprendizaje basado en histórico multi-tenant gobernado. Brain prioriza resoluciones exitosas en el dominio de <span className="text-slate-700 dark:text-white/80">Tesorería</span> para casos similares.
                </p>
            </div>
        </div>
    );
}
