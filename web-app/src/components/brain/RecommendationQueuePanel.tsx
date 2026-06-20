'use client';

import React from 'react';
import { 
    Zap, 
    ArrowUpRight,
    TrendingUp,
    ShieldAlert,
    Brain
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { OperationalRecommendation } from '@/lib/brain/contracts';
import { BrainRecommendationCard } from './BrainRecommendationCard';

interface Props {
    recommendations: OperationalRecommendation[];
    isLoading?: boolean;
    onAccept?: (id: string) => void;
    onDismiss?: (id: string) => void;
    className?: string;
}

export function RecommendationQueuePanel({ 
    recommendations, 
    isLoading, 
    onAccept, 
    onDismiss,
    className 
}: Props) {
    const urgentRecs = recommendations.filter(r => r.priority === 'URGENT');
    const highRecs = recommendations.filter(r => r.priority === 'HIGH');
    const standardRecs = recommendations.filter(r => r.priority !== 'URGENT' && r.priority !== 'HIGH');

    return (
        <div className={cn("flex flex-col h-full bg-white dark:bg-[#0a0a0a]/40 border border-slate-200 dark:border-white/5 rounded-2xl overflow-hidden", className)}>
            {/* Header */}
            <div className="px-6 py-5 border-b border-slate-200 dark:border-white/5 bg-white/[0.01] flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
                        <Zap className="h-4 w-4 text-indigo-400" />
                    </div>
                    <div>
                        <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-widest italic">Cola de Recomendaciones</h3>
                        <p className="text-[9px] font-bold text-slate-500 uppercase tracking-tighter">Priorización Prescriptiva IA</p>
                    </div>
                </div>
                
                <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black text-indigo-400 tabular-nums bg-indigo-400/10 px-2 py-0.5 rounded-md border border-indigo-400/20">
                        {recommendations.length} total
                    </span>
                </div>
            </div>

            {/* Content Swell */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {/* Section: Urgent Actions */}
                {urgentRecs.length > 0 && (
                    <div className="space-y-4">
                        <div className="flex items-center gap-2">
                            <ShieldAlert className="h-3 w-3 text-rose-500" />
                            <span className="text-[9px] font-black text-rose-500/70 uppercase tracking-[0.2em]">Prioridad Crítica</span>
                        </div>
                        <div className="grid gap-3">
                            {urgentRecs.map(rec => (
                                <BrainRecommendationCard 
                                    key={rec.id} 
                                    recommendation={rec} 
                                    onAccept={onAccept} 
                                    onDismiss={onDismiss} 
                                />
                            ))}
                        </div>
                    </div>
                )}

                {/* Section: High & Strategic */}
                {highRecs.length > 0 && (
                    <div className="space-y-4">
                        <div className="flex items-center gap-2">
                            <TrendingUp className="h-3 w-3 text-orange-500" />
                            <span className="text-[9px] font-black text-orange-500/70 uppercase tracking-[0.2em]">Sugerencias Estratégicas</span>
                        </div>
                        <div className="grid gap-3">
                            {highRecs.map(rec => (
                                <BrainRecommendationCard 
                                    key={rec.id} 
                                    recommendation={rec} 
                                    onAccept={onAccept} 
                                    onDismiss={onDismiss} 
                                />
                            ))}
                        </div>
                    </div>
                )}

                {/* Section: Operation Feed */}
                {standardRecs.length > 0 && (
                    <div className="space-y-4">
                        <div className="flex items-center gap-2">
                            <Brain className="h-3 w-3 text-slate-500" />
                            <span className="text-[9px] font-black text-slate-500/70 uppercase tracking-[0.2em]">Flujo Operativo</span>
                        </div>
                        <div className="grid gap-3 opacity-80 hover:opacity-100 transition-opacity">
                            {standardRecs.map(rec => (
                                <BrainRecommendationCard 
                                    key={rec.id} 
                                    recommendation={rec} 
                                    onAccept={onAccept} 
                                    onDismiss={onDismiss} 
                                />
                            ))}
                        </div>
                    </div>
                )}

                {recommendations.length === 0 && !isLoading && (
                    <div className="h-64 flex flex-col items-center justify-center text-center space-y-3">
                        <div className="h-12 w-12 rounded-full bg-slate-100 dark:bg-white/5 flex items-center justify-center border border-slate-200 dark:border-white/5">
                            <ShieldAlert className="h-6 w-6 text-slate-700" />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-slate-500 dark:text-white/70">No hay recomendaciones pendientes</p>
                            <p className="text-[10px] text-slate-600">El motor prescribe acciones basadas en eventos activos.</p>
                        </div>
                    </div>
                )}

                {isLoading && (
                    <div className="space-y-4">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="h-32 w-full rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 animate-pulse" />
                        ))}
                    </div>
                )}
            </div>

            {/* Footer Metrics */}
            <div className="px-6 py-4 bg-slate-50 dark:bg-white/[0.02] border-t border-slate-200 dark:border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="flex flex-col">
                        <span className="text-[8px] font-black text-slate-500 uppercase">Impacto Evitado</span>
                        <span className="text-xs font-black text-emerald-400 italic">€124.5k</span>
                    </div>
                    <div className="h-6 w-px bg-slate-100 dark:bg-white/5" />
                    <div className="flex flex-col">
                        <span className="text-[8px] font-black text-slate-500 uppercase">Confianza Media</span>
                        <span className="text-xs font-black text-indigo-400">94%</span>
                    </div>
                </div>
                <button className="text-[10px] font-black text-slate-500 dark:text-white/40 hover:text-white transition-colors flex items-center gap-1 group">
                    HISTORIAL <ArrowUpRight className="h-3 w-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </button>
            </div>
        </div>
    );
}
