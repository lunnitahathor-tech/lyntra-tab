'use client';

import React, { useState } from 'react';
import {
    ThumbsUp,
    ThumbsDown,
    MessageSquare,
    Send,
    Star,
    CheckCircle2,
    XCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface Props {
    title: string;
    onFeedback: (payload: { type: 'helpful' | 'not_helpful' | 'irrelevant' | 'inaccurate', score: number, notes: string }) => void;
}

export function BrainFeedbackCard({ title, onFeedback }: Props) {
    const [submitted, setSubmitted] = useState(false);
    const [score, setScore] = useState(0);
    const [feedbackType, setFeedbackType] = useState<'helpful' | 'not_helpful' | 'irrelevant' | 'inaccurate' | null>(null);
    const [notes, setNotes] = useState('');

    const handleSubmit = () => {
        if (!feedbackType) return;
        onFeedback({
            type: feedbackType,
            score: score || (feedbackType === 'helpful' ? 5 : 1),
            notes
        });
        setSubmitted(true);
    };

    if (submitted) {
        return (
            <div className="p-6 bg-emerald-500/5 border border-emerald-500/20 rounded-2xl text-center space-y-2 animate-in fade-in zoom-in duration-500">
                <div className="h-10 w-10 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle2 className="h-5 w-5" />
                </div>
                <h4 className="text-[12px] font-black text-slate-700 dark:text-white/90 uppercase tracking-tight">¡Gracias por tu Feedback!</h4>
                <p className="text-[10px] text-slate-500 dark:text-white/40 font-medium leading-relaxed">
                    Tus respuestas están alimentando el bucle de aprendizaje continuo de Brain IA para este dominio.
                </p>
            </div>
        );
    }

    return (
        <div className="p-5 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-2xl space-y-4 group hover:border-slate-300 dark:border-white/10 transition-all duration-300">
            <div className="flex items-center justify-between">
                <h4 className="text-[11px] font-black uppercase tracking-tight text-slate-700 dark:text-white/50 group-hover:text-[#C448FA] transition-colors">¿Fue útil la recomendación?</h4>
                <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map(s => (
                        <button
                            key={s}
                            onClick={() => setScore(s)}
                            className={cn(
                                "p-1 transition-all active:scale-90",
                                score >= s ? "text-amber-400" : "text-slate-500 dark:text-white/10 hover:text-slate-500 dark:text-white/30"
                            )}
                        >
                            <Star className={cn("h-3 w-3", score >= s && "fill-current")} />
                        </button>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
                <button
                    onClick={() => setFeedbackType('helpful')}
                    className={cn(
                        "flex items-center justify-center gap-2 h-9 rounded-xl text-[10px] font-black transition-all border",
                        feedbackType === 'helpful' ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-400 shadow-lg shadow-emerald-500/5" : "bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/5 text-white/40 hover:bg-slate-200 dark:bg-white/10"
                    )}
                >
                    <ThumbsUp className="h-3.5 w-3.5" /> ÚTIL
                </button>
                <button
                    onClick={() => setFeedbackType('not_helpful')}
                    className={cn(
                        "flex items-center justify-center gap-2 h-9 rounded-xl text-[10px] font-black transition-all border",
                        feedbackType === 'not_helpful' ? "bg-rose-500/20 border-rose-500/40 text-rose-400 shadow-lg shadow-rose-500/5" : "bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/5 text-white/40 hover:bg-slate-200 dark:bg-white/10"
                    )}
                >
                    <ThumbsDown className="h-3.5 w-3.5" /> NO ÚTIL
                </button>
            </div>

            <div className="relative">
                <textarea
                    placeholder="Añade una nota técnica (opcional)..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5 rounded-xl p-3 text-[11px] text-slate-700 dark:text-white/80 placeholder:text-slate-500 dark:text-white/20 focus:outline-none focus:border-[#C448FA]/40 transition-all min-h-[80px] no-scrollbar resize-none"
                />
                <MessageSquare className="absolute bottom-3 right-3 h-4 w-4 text-slate-500 dark:text-white/10" />
            </div>

            <button
                disabled={!feedbackType}
                onClick={handleSubmit}
                className={cn(
                    "w-full h-10 rounded-xl text-[11px] font-black flex items-center justify-center gap-2 transition-all active:scale-95",
                    feedbackType ? "bg-[#C448FA] hover:bg-[#D16BFF] text-white shadow-xl shadow-sm dark:shadow-[#C448FA]/20" : "bg-slate-100 dark:bg-white/5 text-white/10 cursor-not-allowed"
                )}
            >
                ENVIAR AL LEARNING LOOP <Send className="h-3.5 w-3.5" />
            </button>
        </div>
    );
}
