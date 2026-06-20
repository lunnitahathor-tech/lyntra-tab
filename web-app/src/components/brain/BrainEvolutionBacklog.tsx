'use client';

import React from 'react';
import { 
    Activity, 
    AlertCircle, 
    ArrowUpRight, 
    CheckCircle2, 
    Clock, 
    Filter,
    Layers,
    MessageSquare,
    Search
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { PostGoLiveEvolutionItem } from '@/lib/brain/contracts';

interface Props {
    items: PostGoLiveEvolutionItem[];
}

export function BrainEvolutionBacklog({ items }: Props) {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-[18px] font-black uppercase tracking-tighter text-slate-800 dark:text-white">Backlog de Evolución Continua</h2>
                    <p className="text-[12px] text-slate-500 dark:text-white/40 font-medium italic">Gobernado por evidencia operativa real</p>
                </div>
                <div className="flex items-center gap-2">
                    <button className="h-9 px-4 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-[11px] font-black text-slate-700 dark:text-white/60 flex items-center gap-2 hover:bg-slate-200 dark:bg-white/10 transition-all">
                        <Filter className="h-3.5 w-3.5" /> FILTRAR
                    </button>
                    <button className="h-9 px-4 rounded-xl bg-[#C448FA] shadow-lg shadow-sm dark:shadow-[#C448FA]/20 text-[11px] font-black text-white flex items-center gap-2 hover:bg-[#D16BFF] transition-all">
                        <Activity className="h-3.5 w-3.5" /> NUEVO HALLAZGO
                    </button>
                </div>
            </div>

            <div className="overflow-hidden bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-3xl">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-slate-200 dark:border-white/5 bg-white/[0.01]">
                            <th className="px-6 py-4 text-[10px] font-black text-slate-500 dark:text-white/30 uppercase tracking-widest">Estado</th>
                            <th className="px-6 py-4 text-[10px] font-black text-slate-500 dark:text-white/30 uppercase tracking-widest">Hallazgo / Evolución</th>
                            <th className="px-6 py-4 text-[10px] font-black text-slate-500 dark:text-white/30 uppercase tracking-widest">Prioridad</th>
                            <th className="px-6 py-4 text-[10px] font-black text-slate-500 dark:text-white/30 uppercase tracking-widest">Evidencia</th>
                            <th className="px-6 py-4 text-[10px] font-black text-slate-500 dark:text-white/30 uppercase tracking-widest text-right">Acción</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.03]">
                        {items.map((item) => (
                            <tr key={item.id} className="group hover:bg-slate-50 dark:bg-white/[0.02] transition-colors">
                                <td className="px-6 py-5">
                                    <StatusBadge status={item.status} />
                                </td>
                                <td className="px-6 py-5">
                                    <div className="flex flex-col">
                                        <span className="text-[13px] font-bold text-slate-700 dark:text-white/90 group-hover:text-[#C448FA] transition-colors">{item.title}</span>
                                        <div className="flex items-center gap-2 mt-1">
                                            <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-white/40 uppercase">{item.domain}</span>
                                            <span className="text-[10px] font-medium text-slate-500 dark:text-white/20">{item.affected_module}</span>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-5">
                                    <PriorityTag level={item.priority} />
                                </td>
                                <td className="px-6 py-5">
                                    <div className="flex items-center gap-2 text-[11px] font-bold text-slate-500 dark:text-white/40">
                                        <EvidenceIcon type={item.evidence_type} />
                                        {item.evidence_type.toUpperCase()}
                                    </div>
                                </td>
                                <td className="px-6 py-5 text-right">
                                    <button className="p-2 text-slate-500 dark:text-white/20 hover:text-slate-700 dark:text-white/60 transition-colors">
                                        <ArrowUpRight className="h-4 w-4" />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

function StatusBadge({ status }: { status: string }) {
    const config: any = {
        pending: { color: 'text-amber-400', bg: 'bg-amber-400/10', label: 'PENDIENTE' },
        in_progress: { color: 'text-blue-400', bg: 'bg-blue-400/10', label: 'EN CURSO' },
        completed: { color: 'text-emerald-400', bg: 'bg-emerald-400/10', label: 'CERRADO' },
        deferred: { color: 'text-white/30', bg: 'bg-slate-100 dark:bg-white/5', label: 'APLAZADO' }
    };
    const c = config[status] || config.pending;
    return (
        <span className={cn("inline-flex items-center px-2.5 py-1 rounded-full text-[9px] font-black border border-current/10 whitespace-nowrap", c.bg, c.color)}>
            {c.label}
        </span>
    );
}

function PriorityTag({ level }: { level: string }) {
    const config: any = {
        P0: { color: 'bg-rose-500', label: 'P0 - CRÍTICO' },
        P1: { color: 'bg-orange-500', label: 'P1 - ALTA' },
        P2: { color: 'bg-blue-500', label: 'P2 - MEDIA' },
        P3: { color: 'bg-slate-200 dark:bg-white/10', label: 'P3' }
    };
    const c = config[level] || config.P2;
    return (
        <div className="flex items-center gap-2">
            <div className={cn("h-1.5 w-1.5 rounded-full shadow-lg", c.color)} />
            <span className="text-[10px] font-black text-slate-700 dark:text-white/60 tracking-tight">{c.label}</span>
        </div>
    );
}

function EvidenceIcon({ type }: { type: string }) {
    switch (type) {
        case 'error': return <AlertCircle className="h-3 w-3 text-rose-400" />;
        case 'feedback': return <MessageSquare className="h-3 w-3 text-[#C448FA]" />;
        case 'metric': return <Activity className="h-3 w-3 text-emerald-400" />;
        default: return <Clock className="h-3 w-3 text-slate-500 dark:text-white/20" />;
    }
}
