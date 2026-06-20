'use client';

import React, { useEffect, useState } from 'react';
import { 
    HumanReviewRequest, 
    HumanReviewStatus 
} from '@/lib/brain/contracts';
import { HumanReviewService } from '@/lib/brain/services/human-review.service';
import { 
    ShieldCheck, 
    Clock, 
    AlertCircle, 
    CheckCircle2, 
    XCircle, 
    ChevronRight,
    ExternalLink,
    Brain
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
    companyId: string;
    userId: string;
    roleId?: string;
    onSelection?: (review: HumanReviewRequest) => void;
}

export function HumanReviewQueuePanel({ companyId, userId, roleId, onSelection }: Props) {
    const [reviews, setReviews] = useState<HumanReviewRequest[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadReviews();
    }, [companyId, userId, roleId]);

    const loadReviews = async () => {
        setLoading(true);
        try {
            const data = await HumanReviewService.getPendingReviews(companyId, userId, roleId);
            setReviews(data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handleDecision = async (id: string, decision: HumanReviewStatus) => {
        try {
            await HumanReviewService.submitDecision(id, userId, decision, "Validation from Queue Panel");
            setReviews(prev => prev.filter(r => r.id !== id));
        } catch (e) {
            console.error(e);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center p-12 space-y-4">
                <div className="h-8 w-8 border-2 border-[#C448FA]/20 border-t-[#C448FA] rounded-full animate-spin" />
                <span className="text-[11px] font-black uppercase text-slate-500 dark:text-white/30 tracking-widest">Orquestando Cola de Revisión...</span>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 bg-[#C448FA]/10 rounded-xl flex items-center justify-center border border-[#C448FA]/20">
                        <ShieldCheck className="h-5 w-5 text-[#C448FA]" />
                    </div>
                    <div>
                        <h3 className="text-[14px] font-black text-slate-800 dark:text-white uppercase tracking-tight">Validación HITL</h3>
                        <p className="text-[11px] text-slate-500 dark:text-white/40 font-medium italic">Human-in-the-Loop Governance Queue</p>
                    </div>
                </div>
                <div className="bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-lg px-3 py-1.5 flex items-center gap-2">
                    <span className="text-[10px] font-black text-slate-500 dark:text-white/40 uppercase">Pendientes:</span>
                    <span className="text-[12px] font-mono text-[#C448FA] font-bold">{reviews.length}</span>
                </div>
            </div>

            <div className="space-y-3">
                <AnimatePresence mode="popLayout">
                    {reviews.length === 0 ? (
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="p-12 text-center bg-slate-50 dark:bg-white/[0.02] border border-dashed border-slate-300 dark:border-white/10 rounded-2xl"
                        >
                            <CheckCircle2 className="h-8 w-8 text-emerald-500/20 mx-auto mb-3" />
                            <p className="text-[11px] text-slate-500 dark:text-white/30 font-bold uppercase tracking-widest">Todo en Orden</p>
                            <p className="text-[10px] text-slate-500 dark:text-white/20 mt-1 italic">No hay recomendaciones IA esperando validación humana.</p>
                        </motion.div>
                    ) : (
                        reviews.map((review) => (
                            <motion.div
                                key={review.id}
                                layout
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="group relative bg-white dark:bg-[#0A0A0B] border border-slate-300 dark:border-white/10 rounded-2xl p-5 hover:border-[#C448FA]/40 transition-all duration-300"
                            >
                                <div className="flex items-start justify-between">
                                    <div className="space-y-2 flex-1">
                                        <div className="flex items-center gap-2">
                                            <span className={cn(
                                                "text-[9px] font-black px-2 py-0.5 rounded-full uppercase border",
                                                review.priority === 'urgent' ? "bg-rose-500/10 text-rose-400 border-rose-500/20" : "bg-blue-500/10 text-blue-400 border-blue-500/20"
                                            )}>
                                                {review.priority}
                                            </span>
                                            <span className="text-[10px] text-slate-500 dark:text-white/30 font-mono">Run: {review.ai_run_id.split('-')[0]}</span>
                                        </div>
                                        <h4 className="text-[13px] font-bold text-slate-700 dark:text-white/90">{review.request_payload.envelope.title}</h4>
                                        <p className="text-[11px] text-slate-700 dark:text-white/50 leading-relaxed line-clamp-2 italic">
                                            {review.request_payload.envelope.body}
                                        </p>
                                    </div>
                                    <div className="flex flex-col items-end gap-3 ml-4">
                                        <div className="flex items-center gap-1.5 p-2 bg-slate-100 dark:bg-white/5 rounded-xl border border-slate-200 dark:border-white/5">
                                            <Brain className="h-3.5 w-3.5 text-[#C448FA]" />
                                            <span className="text-[11px] font-mono text-[#C448FA] font-bold">
                                                {(review.request_payload.confidence.score * 100).toFixed(0)}%
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-5 pt-4 border-t border-slate-200 dark:border-white/5 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <button 
                                            onClick={() => handleDecision(review.id, 'APPROVED')}
                                            className="h-9 px-4 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 text-[10px] font-black uppercase tracking-wider rounded-xl border border-emerald-500/20 transition-all"
                                        >
                                            Aprobar
                                        </button>
                                        <button 
                                            onClick={() => handleDecision(review.id, 'REJECTED')}
                                            className="h-9 px-4 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-[10px] font-black uppercase tracking-wider rounded-xl border border-rose-500/20 transition-all"
                                        >
                                            Rechazar
                                        </button>
                                    </div>
                                    <button 
                                        onClick={() => onSelection?.(review)}
                                        className="flex items-center gap-2 text-[10px] font-black text-slate-500 dark:text-white/30 hover:text-white uppercase tracking-widest transition-colors"
                                    >
                                        Investigar <ChevronRight className="h-3.5 w-3.5" />
                                    </button>
                                </div>
                            </motion.div>
                        ))
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}
