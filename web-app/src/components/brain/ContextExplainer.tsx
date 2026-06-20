'use client';

import React from 'react';
import { 
    Info, 
    CheckCircle2, 
    XCircle, 
    AlertTriangle, 
    Maximize2,
    Database,
    Network,
    History,
    FileText
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { TreasuryContextExplanation } from '@/lib/brain/contracts';

interface Props {
    explanation: TreasuryContextExplanation;
}

export function ContextExplainer({ explanation }: Props) {
    return (
        <div className="p-6 bg-white dark:bg-slate-950/50 border border-slate-200 dark:border-white/5 rounded-3xl space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Info className="h-4 w-4 text-indigo-400" />
                    <h3 className="text-[12px] font-black uppercase tracking-widest text-slate-800 dark:text-white">Explicabilidad de Contexto</h3>
                </div>
                <div className="px-2 py-1 bg-indigo-500/10 rounded-lg border border-indigo-500/20">
                    <span className="text-[9px] font-black text-indigo-400 uppercase tracking-tight">Run ID: {explanation.run_id.slice(0, 8)}</span>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {Object.entries(explanation.token_usage_breakdown).map(([source, tokens]) => (
                    <div key={source} className="p-3 bg-slate-100 dark:bg-white/5 rounded-2xl border border-slate-200 dark:border-white/5">
                        <div className="flex items-center gap-2 mb-1">
                            {getSourceIcon(source)}
                            <span className="text-[9px] font-black text-slate-500 dark:text-white/40 uppercase">{source}</span>
                        </div>
                        <p className="text-[16px] font-black text-slate-800 dark:text-white tabular-nums">{tokens} <span className="text-[9px] font-bold text-slate-500 dark:text-white/20">tokens</span></p>
                    </div>
                ))}
            </div>

            <div className="space-y-3">
                <div className="flex items-center justify-between">
                    <h4 className="text-[10px] font-black text-slate-500 dark:text-white/20 uppercase tracking-widest">Fuentes Seleccionadas (Prioritarias)</h4>
                    <span className="text-[10px] font-bold text-slate-500 dark:text-white/10 uppercase">{explanation.discarded_count} fuentes descartadas por ruido/coste</span>
                </div>
                
                <div className="space-y-2">
                    {explanation.selected_sources.map((source, idx) => (
                        <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-xl group hover:border-slate-300 dark:border-white/10 transition-all">
                            <div className="flex items-center gap-4">
                                <DecisionIcon decision={source.decision} />
                                <div>
                                    <p className="text-[11px] font-bold text-slate-700 dark:text-white/80">{source.source_id}</p>
                                    <p className="text-[9px] font-medium text-slate-500 dark:text-white/30 truncate max-w-[200px]">{source.reason}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="text-right">
                                    <p className="text-[9px] font-black text-slate-500 dark:text-white/40 uppercase">Prioridad</p>
                                    <p className="text-[11px] font-black text-indigo-400">#{source.priority}</p>
                                </div>
                                <div className="h-8 w-8 bg-slate-100 dark:bg-white/5 rounded-lg flex items-center justify-center text-slate-500 dark:text-white/10 group-hover:text-slate-500 dark:text-white/40 transition-colors">
                                    <Maximize2 className="h-4 w-4" />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {explanation.primary_rel_path.length > 0 && (
                <div className="pt-4 border-t border-slate-200 dark:border-white/5">
                    <p className="text-[9px] font-black text-slate-500 dark:text-white/20 uppercase mb-3 px-1">Camino de Relación Primario (Graph)</p>
                    <div className="flex items-center flex-wrap gap-2 px-1">
                        {explanation.primary_rel_path.map((node, idx) => (
                            <React.Fragment key={idx}>
                                <span className="px-2 py-1 bg-slate-100 dark:bg-white/5 rounded text-[10px] font-bold text-slate-700 dark:text-white/60">{node}</span>
                                {idx < explanation.primary_rel_path.length - 1 && (
                                    <div className="h-px w-2 bg-slate-200 dark:bg-white/10" />
                                )}
                            </React.Fragment>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

function getSourceIcon(source: string) {
    const s = source.toLowerCase();
    if (s.includes('graph')) return <Network className="h-3 w-3 text-[#C448FA]" />;
    if (s.includes('history')) return <History className="h-3 w-3 text-amber-400" />;
    if (s.includes('entity')) return <Database className="h-3 w-3 text-blue-400" />;
    return <FileText className="h-3 w-3 text-slate-500 dark:text-white/20" />;
}

function DecisionIcon({ decision }: { decision: string }) {
    switch (decision) {
        case 'included': return <CheckCircle2 className="h-4 w-4 text-emerald-400" />;
        case 'excluded': return <XCircle className="h-4 w-4 text-rose-400 opacity-40" />;
        case 'truncated': return <AlertTriangle className="h-4 w-4 text-amber-400" />;
        default: return <Info className="h-4 w-4 text-slate-500 dark:text-white/20" />;
    }
}
