import React from 'react';
import { motion } from 'framer-motion';
import { 
    CheckCircle2, AlertCircle, XCircle, 
    Clock, HelpCircle, ShieldCheck, FileWarning,
    RefreshCw
} from 'lucide-react';
import { CaseRequirementsStatus } from '@/lib/treasury/contracts/documents';
import { cn } from '@/lib/utils';

interface CaseRequirementsPanelProps {
    status: CaseRequirementsStatus;
}

export function CaseRequirementsPanel({ status }: CaseRequirementsPanelProps) {
    const sortedReqs = [...status.requirements].sort((a, b) => {
        if (a.is_mandatory && !b.is_mandatory) return -1;
        if (!a.is_mandatory && b.is_mandatory) return 1;
        return 0;
    });

    const completionRate = Math.round((status.present_count / status.total_requirements) * 100);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white uppercase tracking-tight">Requerimientos de Expediente</h3>
                    <p className="text-xs text-slate-500 font-medium">Estado de cumplimiento normativo y evidencias.</p>
                </div>
                <div className="text-right">
                    <div className="text-2xl font-black text-violet-400">{completionRate}%</div>
                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Completado</div>
                </div>
            </div>

            <div className="h-2 bg-white dark:bg-slate-800 rounded-full overflow-hidden">
                <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${completionRate}%` }}
                    className={cn(
                        "h-full rounded-full transition-all duration-1000",
                        completionRate === 100 ? "bg-emerald-500" : "bg-violet-500 shadow-sm dark:shadow-[0_0_10px_rgba(139,92,246,0.3)]"
                    )}
                />
            </div>

            <div className="grid grid-cols-1 gap-2">
                {sortedReqs.map((req, idx) => (
                    <div 
                        key={idx}
                        className={cn(
                            "p-3 rounded-2xl border transition-all flex items-center gap-3",
                            (req as any).is_processing ? "bg-violet-500/5 border-violet-500/20" :
                            req.status === 'MISSING' && req.is_mandatory ? "bg-rose-500/5 border-rose-500/20" :
                            req.status === 'EXPIRED' ? "bg-amber-500/5 border-amber-500/20" :
                            req.status === 'PRESENT' ? "bg-emerald-500/5 border-emerald-500/20" :
                            "bg-white dark:bg-slate-900/40 border-slate-800"
                        )}
                    >
                        <div className="shrink-0">
                            {(req as any).is_processing ? (
                                <RefreshCw className="h-5 w-5 text-violet-400 animate-spin" />
                            ) : req.status === 'PRESENT' ? (
                                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                            ) : req.status === 'EXPIRED' ? (
                                <FileWarning className="h-5 w-5 text-amber-500" />
                            ) : req.is_mandatory ? (
                                <AlertCircle className="h-5 w-5 text-rose-500" />
                            ) : (
                                <HelpCircle className="h-5 w-5 text-slate-600" />
                            )}
                        </div>

                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-slate-800 dark:text-white uppercase truncate tracking-tight">{req.label}</span>
                                {req.is_mandatory && (
                                    <span className="px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-500 text-[8px] font-black uppercase tracking-widest border border-rose-500/10">
                                        MANDATORIO
                                    </span>
                                )}
                            </div>
                            <p className="text-[10px] text-slate-500 font-medium">
                                {(req as any).is_processing ? 'Procesando evidencias con IA...' :
                                 req.status === 'PRESENT' ? 'Evidencia validada y vigente.' :
                                 req.status === 'EXPIRED' ? 'Documento vencido. Requiere renovación.' :
                                 req.status === 'MISSING' ? 'Falta archivo obligatorio para cierre.' :
                                 'Documento opcional no cargado.'}
                            </p>
                        </div>

                        {req.status === 'PRESENT' && (
                            <ShieldCheck className="h-4 w-4 text-emerald-500/40" />
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
