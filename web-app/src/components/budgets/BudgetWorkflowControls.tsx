"use client";

import React, { useState } from 'react';
import { 
    Send, 
    CheckCircle2, 
    XCircle, 
    RotateCcw, 
    MessageSquare,
    ChevronDown,
    Zap,
    Lock,
    Unlock
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { 
    Dialog, 
    DialogContent, 
    DialogHeader, 
    DialogTitle, 
    DialogFooter,
    DialogDescription
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { BudgetVersion, BudgetVersionStatus } from '@/lib/brain/contracts';
import { toast } from 'sonner';

interface BudgetWorkflowControlsProps {
    version: BudgetVersion;
    onUpdateStatus: (status: BudgetVersionStatus, comment?: string) => Promise<any>;
    loading?: boolean;
}

export function BudgetWorkflowControls({ version, onUpdateStatus, loading }: BudgetWorkflowControlsProps) {
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [targetStatus, setTargetStatus] = useState<BudgetVersionStatus | null>(null);
    const [comment, setComment] = useState("");

    const statusConfig: Record<string, { label: string, color: string, icon: any }> = {
        'DRAFT': { label: 'Borrador', color: 'bg-slate-500', icon: MessageSquare },
        'REVIEW': { label: 'En Revisión', color: 'bg-amber-500', icon: Send },
        'APPROVED': { label: 'Aprobado', color: 'bg-emerald-500', icon: CheckCircle2 },
        'REJECTED': { label: 'Rechazado', color: 'bg-rose-500', icon: XCircle },
        'ARCHIVED': { label: 'Archivado', color: 'bg-white dark:bg-slate-800', icon: Lock }
    };

    const currentConfig = statusConfig[version.status] || statusConfig['DRAFT'];

    const handleAction = (status: BudgetVersionStatus) => {
        setTargetStatus(status);
        setIsDialogOpen(true);
    };

    const confirmStatusChange = async () => {
        if (!targetStatus) return;
        if ((targetStatus === 'REJECTED' || targetStatus === 'REVIEW') && !comment.trim()) {
            toast.error("El comentario es obligatorio para esta acción");
            return;
        }

        try {
            await onUpdateStatus(targetStatus, comment);
            setIsDialogOpen(false);
            setComment("");
        } catch (err) {
            // Error manejado en el hook
        }
    };

    return (
        <div className="flex items-center gap-4 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 p-2 rounded-2xl backdrop-blur-md">
            {/* Indicador de Estado Actual */}
            <div className="flex items-center gap-3 px-4 border-r border-slate-300 dark:border-white/10 mr-2">
                <div className={`p-1.5 rounded-lg ${currentConfig.color}/20`}>
                    <currentConfig.icon className={`h-4 w-4 ${currentConfig.color.replace('bg-', 'text-')}`} />
                </div>
                <div>
                    <p className="text-[8px] font-black uppercase tracking-widest text-slate-500">Estado Actual</p>
                    <p className="text-[10px] font-black uppercase text-slate-800 dark:text-white tracking-widest">{currentConfig.label}</p>
                </div>
            </div>

            {/* Acciones Disponibles */}
            <div className="flex items-center gap-2">
                {version.status === 'DRAFT' && (
                    <Button 
                        onClick={() => handleAction('REVIEW')}
                        disabled={loading}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl h-10 px-4 text-[9px] font-black uppercase tracking-widest flex items-center gap-2"
                    >
                        <Send className="h-3.5 w-3.5" /> Enviar a Revisión
                    </Button>
                )}

                {version.status === 'REVIEW' && (
                    <>
                        <Button 
                            onClick={() => handleAction('APPROVED')}
                            disabled={loading}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl h-10 px-4 text-[9px] font-black uppercase tracking-widest flex items-center gap-2"
                        >
                            <CheckCircle2 className="h-3.5 w-3.5" /> Aprobar
                        </Button>
                        <Button 
                            onClick={() => handleAction('REJECTED')}
                            disabled={loading}
                            variant="destructive"
                            className="rounded-xl h-10 px-4 text-[9px] font-black uppercase tracking-widest flex items-center gap-2"
                        >
                            <XCircle className="h-3.5 w-3.5" /> Rechazar
                        </Button>
                    </>
                )}

                {(version.status === 'APPROVED' || version.status === 'REJECTED') && (
                    <Button 
                        onClick={() => handleAction('DRAFT')}
                        disabled={loading}
                        variant="outline"
                        className="border-slate-300 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 text-slate-800 dark:text-white rounded-xl h-10 px-4 text-[9px] font-black uppercase tracking-widest flex items-center gap-2"
                    >
                        <RotateCcw className="h-3.5 w-3.5" /> Reabrir Borrador
                    </Button>
                )}

                {version.is_locked ? (
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-rose-500/10 rounded-xl border border-rose-500/20">
                        <Lock className="h-3 w-3 text-rose-500" />
                        <span className="text-[8px] font-black uppercase text-rose-500 tracking-tighter">Matriz Bloqueada</span>
                    </div>
                ) : (
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 rounded-xl border border-emerald-500/20">
                        <Unlock className="h-3 w-3 text-emerald-500" />
                        <span className="text-[8px] font-black uppercase text-emerald-500 tracking-tighter">Edición Abierta</span>
                    </div>
                )}
            </div>

            {/* Diálogo de Confirmación */}
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent className="bg-white dark:bg-[#050505] border-slate-300 dark:border-white/10 text-white rounded-[2rem] max-w-sm p-6 overflow-hidden">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-black italic tracking-tighter uppercase mb-2">
                             Confirmar <span className="text-indigo-600">Transición</span>
                        </DialogTitle>
                        <DialogDescription className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                            Estás cambiando el estado de {version.status} a {targetStatus}
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <label className="text-[9px] font-black uppercase tracking-widest text-slate-500 ml-1">Comentario / Motivo</label>
                            <Textarea 
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                                placeholder="Escribe el motivo del cambio..."
                                className="bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 rounded-xl min-h-[100px] text-xs font-medium focus:border-indigo-600 transition-all resize-none"
                            />
                            {(targetStatus === 'REJECTED' || targetStatus === 'REVIEW') && (
                                <p className="text-[8px] text-rose-500 font-bold uppercase tracking-widest ml-1 animate-pulse">
                                    * Este campo es obligatorio
                                </p>
                            )}
                        </div>
                    </div>

                    <DialogFooter className="flex-col sm:flex-col gap-2">
                        <Button 
                            onClick={confirmStatusChange}
                            className="w-full bg-white text-black hover:bg-slate-200 rounded-xl h-12 font-black uppercase tracking-widest"
                        >
                            Confirmar Acción
                        </Button>
                        <Button 
                            variant="ghost"
                            onClick={() => setIsDialogOpen(false)}
                            className="w-full text-slate-500 hover:text-slate-800 dark:text-white rounded-xl h-10 text-[9px] font-black uppercase tracking-widest"
                        >
                            Cancelar
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
