'use client';

import React from 'react';
import {
    Network,
    ArrowRight,
    Activity,
    Target,
    AlertCircle,
    ChevronDown,
    Info
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { BrainImpactAssessment } from '@/lib/brain/contracts';

interface Props {
    assessment: BrainImpactAssessment;
}

export function BrainImpactPanel({ assessment }: Props) {
    const score = assessment.impact_score.score;
    const severity = assessment.impact_score.severity;
    const isCritical = score > 75;

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
            {/* Impact Score Header */}
            <div className="relative p-6 rounded-2xl bg-white/[0.01] border border-slate-200 dark:border-white/5 overflow-hidden">
                <div className={cn(
                    "absolute top-0 right-0 w-32 h-32 blur-[100px] opacity-20",
                    isCritical ? "bg-rose-500" : "bg-[#C448FA]"
                )} />

                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                        <Target className="h-4 w-4 text-slate-500 dark:text-white/30" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-white/40">Análisis de Impacto</span>
                    </div>
                    <AlertCircle className={cn(
                        "h-4 w-4",
                        isCritical ? "text-rose-400" : "text-[#C448FA]"
                    )} />
                </div>

                <div className="flex items-end gap-3">
                    <span className={cn(
                        "text-5xl font-black tracking-tighter leading-none",
                        isCritical ? "text-rose-400" : "text-slate-700 dark:text-white/90"
                    )}>
                        {(score as any).toFixed(0)}%
                    </span>
                    <div className="flex flex-col mb-1.5">
                        <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-white/30">Nivel de Impacto</span>
                        <span className={cn(
                            "text-[12px] font-black uppercase",
                            isCritical ? "text-rose-400" : "text-slate-700 dark:text-white/80"
                        )}>
                            {severity === 'critical' || score > 80 ? 'Bloqueo Crítico' :
                                severity === 'high' || score > 50 ? 'Riesgo Elevado' : 'Impacto Moderado'}
                        </span>
                    </div>
                </div>
            </div>

            {/* Propagation Paths */}
            <div className="space-y-3">
                <div className="flex items-center gap-2 px-1">
                    <Network className="h-4 w-4 text-slate-500 dark:text-white/30" />
                    <h4 className="text-[9px] font-black uppercase tracking-widest text-slate-500 dark:text-white/40">Rutas de Propagación</h4>
                </div>

                <div className="space-y-2">
                    {(assessment.propagation_paths as any[]).map((p, idx) => (
                        <div key={idx} className="p-4 rounded-xl border border-slate-200 dark:border-white/5 bg-white/[0.01] hover:bg-slate-50 dark:bg-white/[0.02] transition-colors group">
                            <div className="flex items-center gap-2 mb-2">
                                {p.path.map((node: string, nIdx: number) => (
                                    <React.Fragment key={nIdx}>
                                        <span className={cn("text-[9px] font-bold text-slate-700 dark:text-white/60 bg-slate-100 dark:bg-white/5 px-2 py-0.5 rounded leading-none")}>
                                            {(node as any).toUpperCase()}
                                        </span>
                                        {nIdx < p.path.length - 1 && (
                                            <ArrowRight className="h-3 w-3 text-slate-500 dark:text-white/20" />
                                        )}
                                    </React.Fragment>
                                ))}
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-white/40 leading-relaxed font-medium group-hover:text-slate-700 dark:text-white/60 transition-colors">
                                {p.description}
                            </p>
                            <div className="mt-3 flex items-center justify-between border-t border-slate-200 dark:border-white/5 pt-3">
                                <span className="text-[10px] text-slate-500 dark:text-white/30">Alcance estimado</span>
                                <span className="text-[10px] font-bold text-slate-700 dark:text-white/70">{p.affected_entities} entidades</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Factors Footer */}
            <div className="p-3 bg-white/[0.01] rounded-lg border border-slate-200 dark:border-white/5 flex items-start gap-3">
                <Info className="h-4 w-4 text-slate-500 dark:text-white/20 shrink-0 mt-0.5" />
                <div className="space-y-1">
                    <span className="text-[10px] font-bold text-slate-500 dark:text-white/30 uppercase">Señales Determinantes</span>
                    <div className="flex flex-wrap gap-2">
                        {(assessment.impact_score.factors as any[]).map((f, idx) => (
                            <span key={idx} className="text-[9px] text-slate-500 dark:text-white/40 bg-slate-100 dark:bg-white/5 px-1.5 py-0.5 rounded border border-slate-200 dark:border-white/5 capitalize">
                                {f.signal}: +{((f as any).weight * 100).toFixed(0)}%
                            </span>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
