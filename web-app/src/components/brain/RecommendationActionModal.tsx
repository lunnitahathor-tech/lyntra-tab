'use client';

import React, { useState } from 'react';
import { 
    Dialog, 
    DialogContent, 
    DialogHeader, 
    DialogTitle,
    DialogFooter
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { 
    CheckCircle2, 
    AlertCircle, 
    MessageSquare,
    ShieldCheck,
    ArrowRightCircle,
    Play
} from 'lucide-react';
import { OperationalRecommendation } from '@/lib/brain/contracts';
import { cn } from '@/lib/utils';

interface Props {
    recommendation: OperationalRecommendation | null;
    isOpen: boolean;
    onClose: () => void;
    onExecute: (id: string, notes: string, modPayload?: any) => void;
    onReject: (id: string, notes: string) => void;
}

export function RecommendationActionModal({ 
    recommendation, 
    isOpen, 
    onClose, 
    onExecute, 
    onReject 
}: Props) {
    const [notes, setNotes] = useState('');
    const [isExecuting, setIsExecuting] = useState(false);

    if (!recommendation) return null;

    const handleExecute = async () => {
        setIsExecuting(true);
        await onExecute(recommendation.id, notes);
        setIsExecuting(false);
        onClose();
    };

    const handleReject = async () => {
        await onReject(recommendation.id, notes);
        onClose();
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[500px] bg-white dark:bg-[#0a0a0a] border-slate-300 dark:border-white/10 text-white p-0 overflow-hidden rounded-2xl shadow-2xl">
                <DialogHeader className="px-6 py-5 border-b border-slate-200 dark:border-white/5 bg-white/[0.01]">
                    <DialogTitle className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-lg bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
                            <ShieldCheck className="h-4 w-4 text-indigo-400" />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-sm font-black uppercase tracking-widest italic">{recommendation.review_required ? 'Revisión y Ejecución' : 'Confirmar Acción'}</span>
                            <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Protocolo de Seguridad IA</span>
                        </div>
                    </DialogTitle>
                </DialogHeader>

                <div className="px-6 py-5 space-y-6">
                    {/* Summary Card */}
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 space-y-2">
                        <h4 className="text-xs font-black text-slate-700 dark:text-white/90">{recommendation.title}</h4>
                        <p className="text-[11px] text-slate-500 dark:text-white/70 leading-relaxed font-medium">{recommendation.description}</p>
                    </div>

                    {/* Prescriptive Rationale */}
                    <div className="space-y-2">
                        <div className="flex items-center gap-1.5">
                            <AlertCircle className="h-3 w-3 text-indigo-400" />
                            <span className="text-[9px] font-black text-indigo-400/70 uppercase tracking-widest">Justificación del Motor</span>
                        </div>
                        <p className="text-[10px] text-slate-500 dark:text-white/70 italic pl-4 border-l border-slate-300 dark:border-white/10 leading-relaxed">
                            {recommendation.rationale.extended_explanation}
                        </p>
                    </div>

                    {/* Feedback Input */}
                    <div className="space-y-3">
                        <div className="flex items-center gap-1.5">
                            <MessageSquare className="h-3 w-3 text-slate-500" />
                            <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Notas de Revisión / Justificación Humana</span>
                        </div>
                        <Textarea 
                            placeholder="Añada comentarios sobre la validación o motivos de la decisión..."
                            className="bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 text-xs text-slate-200 placeholder:text-slate-600 focus:border-indigo-500/50 min-h-[100px] rounded-xl"
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                        />
                    </div>
                </div>

                <DialogFooter className="px-6 py-5 bg-white/[0.01] border-t border-slate-200 dark:border-white/5 flex sm:justify-between items-center gap-4">
                    <Button 
                        variant="ghost" 
                        onClick={handleReject}
                        className="text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-rose-400 hover:bg-rose-400/5"
                    >
                        DESESTIMAR
                    </Button>
                    
                    <div className="flex gap-2">
                        <Button 
                            variant="secondary"
                            onClick={onClose}
                            className="text-[10px] font-black uppercase tracking-widest bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5 hover:bg-slate-200 dark:bg-white/10"
                        >
                            CANCELAR
                        </Button>
                        <Button 
                            onClick={handleExecute}
                            disabled={isExecuting}
                            className={cn(
                                "text-[10px] font-black uppercase tracking-widest gap-2 rounded-lg h-9 px-5",
                                isExecuting ? "bg-slate-700" : "bg-indigo-500 hover:bg-indigo-600 shadow-lg shadow-indigo-500/20"
                            )}
                        >
                            {isExecuting ? 'EJECUTANDO...' : (recommendation.review_required ? 'VALIDAR Y EJECUTAR' : 'EJECUTAR')}
                            <ArrowRightCircle className="h-4 w-4" />
                        </Button>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
