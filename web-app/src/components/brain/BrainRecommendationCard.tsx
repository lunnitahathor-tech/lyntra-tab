'use client';

import React, { useState } from 'react';
import {
    AlertTriangle,
    ArrowRight,
    Target,
    Layers,
    Activity,
    CheckCircle2,
    XCircle,
    HelpCircle,
    Info,
    ChevronDown,
    ChevronUp,
    ShieldAlert,
    Brain
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { OperationalRecommendation } from '@/lib/brain/contracts';

interface Props {
    recommendation: OperationalRecommendation;
    onAccept?: (id: string) => void;
    onDismiss?: (id: string) => void;
}

export function BrainRecommendationCard({ recommendation, onAccept, onDismiss }: Props) {
    const [showRationale, setShowRationale] = useState(false);
    
    const band = recommendation.priority || 'LOW';
    const isUrgent = band === 'URGENT' || band === 'HIGH';

    const getIcon = () => {
        switch (recommendation.recommendation_type) {
            case 'action': return <Activity className="h-5 w-5" />;
            case 'task': return <Layers className="h-5 w-5" />;
            case 'escalation': return <ShieldAlert className="h-5 w-5" />;
            case 'evidence_request': return <Target className="h-5 w-5" />;
            default: return <Brain className="h-5 w-5" />;
        }
    };

    const bandColors = {
        URGENT: "border-rose-500/30 hover:border-rose-500/50 bg-rose-500/5",
        HIGH: "border-orange-500/30 hover:border-orange-500/50 bg-orange-500/5",
        MEDIUM: "border-amber-500/20 hover:border-amber-500/40 bg-amber-500/2",
        LOW: "border-slate-200 dark:border-white/5 hover:border-white/20 bg-white/[0.01]"
    };

    const badgeColors = {
        URGENT: "bg-rose-500/10 text-rose-400 border-rose-500/20",
        HIGH: "bg-orange-500/10 text-orange-400 border-orange-500/20",
        MEDIUM: "bg-amber-500/10 text-amber-400 border-amber-500/20",
        LOW: "bg-slate-100 dark:bg-white/5 text-white/30 border-slate-300 dark:border-white/10"
    };

    return (
        <div className={cn(
            "group relative overflow-hidden border transition-all duration-300 rounded-xl p-4",
            bandColors[band as keyof typeof bandColors] || bandColors.LOW
        )}>
            {/* Glow Effect */}
            {isUrgent && (
                <div className={cn(
                    "absolute top-0 right-0 w-24 h-24 blur-3xl rounded-full -mr-12 -mt-12 opacity-20",
                    band === 'URGENT' ? "bg-rose-500" : "bg-orange-500"
                )} />
            )}

            <div className="flex items-start gap-4">
                <div className={cn(
                    "h-10 w-10 rounded-lg flex items-center justify-center shrink-0 transition-colors",
                    isUrgent ? "bg-rose-500/10 text-rose-400" : "bg-slate-100 dark:bg-white/5 text-white/40 group-hover:bg-[#C448FA]/10 group-hover:text-[#C448FA]"
                )}>
                    {getIcon()}
                </div>

                <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                        <h4 className="text-[12px] font-bold text-slate-700 dark:text-white/90 group-hover:text-white transition-colors">
                            {recommendation.title}
                        </h4>
                        <span className={cn(
                            "text-[8px] px-2 py-0.5 rounded-full font-black tracking-widest border",
                            badgeColors[band as keyof typeof badgeColors] || badgeColors.LOW
                        )}>
                            {band}
                        </span>
                    </div>

                    <p className="text-[11px] text-slate-700 dark:text-white/50 leading-relaxed font-medium">
                        {recommendation.description}
                    </p>

                    {/* Rationale Toggle */}
                    <button 
                        onClick={() => setShowRationale(!showRationale)}
                        className="flex items-center gap-1.5 mt-2 text-[9px] font-bold text-slate-500 dark:text-white/30 hover:text-slate-700 dark:text-white/60 transition-colors uppercase tracking-widest"
                    >
                        {showRationale ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                        Ver Razonamiento IA
                    </button>

                    {showRationale && (
                        <div className="mt-2 p-3 bg-white dark:bg-black/20 rounded-lg border border-slate-200 dark:border-white/5 space-y-2 animate-in fade-in slide-in-from-top-1">
                            <div className="flex items-start gap-2">
                                <Info className="h-3 w-3 text-indigo-400 mt-0.5" />
                                <p className="text-[9px] text-slate-500 dark:text-white/70 leading-relaxed font-medium">
                                    {recommendation.rationale.extended_explanation}
                                </p>
                            </div>
                            
                            {recommendation.priority_score && (
                                <div className="pt-2 border-t border-slate-200 dark:border-white/5">
                                    <p className="text-[8px] font-black text-slate-500 dark:text-white/40 uppercase tracking-tighter mb-1">Señales de Prioridad:</p>
                                    <div className="flex flex-wrap gap-1">
                                        {recommendation.priority_score.factors.map((f, i) => (
                                            <span key={i} className="text-[7px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-white/70 border border-slate-200 dark:border-white/5">
                                                {f.factor} ({(f.weight * 100).toFixed(0)}%)
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    <div className="flex items-center gap-2 pt-3">
                        <button
                            onClick={() => onAccept?.(recommendation.id)}
                            className={cn(
                                "flex-1 h-8 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1.5 transition-all text-white",
                                isUrgent ? "bg-rose-500 hover:bg-rose-600 shadow-lg shadow-rose-500/20" : "bg-[#C448FA] hover:bg-[#D16BFF] shadow-lg shadow-sm dark:shadow-[#C448FA]/20"
                            )}
                        >
                            {recommendation.review_required ? 'REVISAR Y EJECUTAR' : 'ACEPTAR'} <CheckCircle2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                            onClick={() => onDismiss?.(recommendation.id)}
                            className="h-8 w-8 rounded-lg bg-slate-100 dark:bg-white/5 flex items-center justify-center hover:bg-slate-200 dark:bg-white/10 transition-colors border border-slate-200 dark:border-white/5"
                        >
                            <XCircle className="h-4 w-4 text-slate-500 dark:text-white/20" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
