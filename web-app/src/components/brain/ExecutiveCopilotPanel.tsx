'use client';

import React from 'react';
import { 
    Brain, 
    Zap, 
    Target, 
    TrendingUp, 
    AlertCircle, 
    ChevronRight,
    ShieldCheck,
    MessageSquare,
    ClipboardList
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { ExecutiveCopilotPayload } from '@/lib/brain/contracts';

interface Props {
    payload: ExecutiveCopilotPayload;
}

export function ExecutiveCopilotPanel({ payload }: Props) {
    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            {/* Header / Summary */}
            <div className="p-8 bg-gradient-to-br from-[#C448FA]/20 via-[#C448FA]/5 to-transparent border border-[#C448FA]/20 rounded-[2.5rem] relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-10">
                    <Brain className="h-24 w-24 text-[#C448FA]" />
                </div>
                
                <div className="relative z-10 space-y-4">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 bg-[#C448FA] rounded-2xl flex items-center justify-center shadow-lg shadow-sm dark:shadow-[#C448FA]/40">
                            <Zap className="h-5 w-5 text-slate-800 dark:text-white" />
                        </div>
                        <h2 className="text-[18px] font-black uppercase tracking-tighter text-slate-800 dark:text-white">Executive Synthesis</h2>
                    </div>
                    
                    <p className="text-[24px] font-black text-slate-800 dark:text-white italic tracking-tighter leading-[1.1]">
                        "{payload.summary}"
                    </p>
                    
                    <div className="flex items-center gap-4 pt-2">
                        <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 dark:bg-white/5 rounded-full border border-slate-200 dark:border-white/5">
                            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                            <span className="text-[10px] font-black text-slate-700 dark:text-white/60 uppercase">Confianza: {payload.confidence_score}%</span>
                        </div>
                        <span className="text-[10px] font-medium text-slate-500 dark:text-white/20 italic">Generado: {new Date(payload.timestamp).toLocaleString()}</span>
                    </div>
                </div>
            </div>

            {/* Insight Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {payload.insights.map((insight, idx) => (
                    <div key={idx} className="p-6 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-3xl hover:border-slate-300 dark:border-white/10 transition-all">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h3 className="text-[10px] font-black text-slate-500 dark:text-white/30 uppercase tracking-widest">{insight.title}</h3>
                                <p className="text-[28px] font-black text-slate-800 dark:text-white tracking-tighter tabular-nums">{insight.value}</p>
                            </div>
                            <div className={cn(
                                "h-8 w-8 rounded-xl flex items-center justify-center",
                                insight.sentiment === 'positive' ? 'bg-emerald-400/10 text-emerald-400' : 'bg-amber-400/10 text-amber-400'
                            )}>
                                <TrendingUp className={cn("h-4 w-4", insight.trend === 'down' && 'rotate-180')} />
                            </div>
                        </div>
                        <ul className="space-y-2">
                            {insight.details?.map((detail, dIdx) => (
                                <li key={dIdx} className="flex items-center gap-2 text-[11px] font-bold text-slate-500 dark:text-white/40">
                                    <div className="h-1 w-1 rounded-full bg-white/20" />
                                    {detail}
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>

            {/* Decisions and Issues */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-6 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-3xl space-y-4">
                    <div className="flex items-center gap-2 text-amber-400">
                        <AlertCircle className="h-4 w-4" />
                        <h3 className="text-[11px] font-black uppercase tracking-widest">Riesgos Críticos</h3>
                    </div>
                    <div className="space-y-3">
                        {payload.top_issues.map(issue => (
                            <div key={issue.id} className="p-3 bg-slate-100 dark:bg-white/5 rounded-2xl border border-slate-200 dark:border-white/5 flex items-center justify-between group cursor-pointer hover:bg-slate-200 dark:bg-white/10 transition-all">
                                <span className="text-[12px] font-bold text-slate-700 dark:text-white/80">{issue.label}</span>
                                <ChevronRight className="h-4 w-4 text-slate-500 dark:text-white/20 group-hover:text-amber-400 transition-all" />
                            </div>
                        ))}
                    </div>
                </div>

                <div className="p-6 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-3xl space-y-4">
                    <div className="flex items-center gap-2 text-[#C448FA]">
                        <ClipboardList className="h-4 w-4" />
                        <h3 className="text-[11px] font-black uppercase tracking-widest">Decisiones Sugeridas</h3>
                    </div>
                    <div className="space-y-3">
                        {payload.decisions_needed.map(decision => (
                            <div key={decision.id} className="p-4 bg-[#C448FA]/5 border border-[#C448FA]/10 rounded-2xl space-y-1">
                                <p className="text-[12px] font-black text-slate-800 dark:text-white">{decision.action}</p>
                                <p className="text-[10px] font-medium text-slate-500 dark:text-white/40 uppercase tracking-tight">Impacto: {decision.impact}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
