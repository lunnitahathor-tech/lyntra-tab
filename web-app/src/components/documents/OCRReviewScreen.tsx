import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Check, X, AlertCircle, RefreshCw, 
    FileText, Save, Info, ChevronRight, 
    CheckCircle2, AlertTriangle, Search
} from 'lucide-react';
import { 
    StructuredDocumentData, 
    ExtractedField, 
    IDPValidationIssue 
} from '@/lib/treasury/contracts/documents';
import { cn } from '@/lib/utils';

interface OCRReviewScreenProps {
    data: StructuredDocumentData;
    issues: IDPValidationIssue[];
    documentUrl?: string;
    onSave: (updatedFields: ExtractedField[], reason?: string) => Promise<void>;
    onApprove: () => Promise<void>;
    onReject: (reason: string) => Promise<void>;
}

export function OCRReviewScreen({ 
    data, 
    issues, 
    documentUrl, 
    onSave, 
    onApprove, 
    onReject 
}: OCRReviewScreenProps) {
    const [fields, setFields] = useState<ExtractedField[]>(data.fields);
    const [isSaving, setIsSaving] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [showReasonModal, setShowReasonModal] = useState(false);
    const [changeReason, setChangeReason] = useState('');

    const handleFieldChange = (key: string, value: any) => {
        setFields(prev => prev.map(f => 
            f.key === key ? { ...f, value, validation_status: 'SUCCESS' as const } : f
        ));
    };

    const handleSaveRequest = () => {
        const hasSignificantChanges = fields.some(f => {
            const original = data.fields.find(orig => orig.key === f.key);
            return original && original.value !== f.value && original.confidence > 0.8;
        });

        if (hasSignificantChanges) {
            setShowReasonModal(true);
        } else {
            performSave();
        }
    };

    const performSave = async () => {
        setIsSaving(true);
        try {
            await onSave(fields, changeReason);
            setShowReasonModal(false);
            setChangeReason('');
        } finally {
            setIsSaving(false);
        }
    };

    const hasCriticalIssues = issues.some(i => i.severity === 'CRITICAL');
    const filteredFields = fields.filter(f => 
        f.label.toLowerCase().includes(searchTerm.toLowerCase()) || 
        f.key.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="flex h-full bg-white dark:bg-slate-950/50 rounded-3xl overflow-hidden border border-slate-800">
            {/* Left: Document Preview (Simplified for now) */}
            <div className="w-1/2 border-r border-slate-800 bg-white dark:bg-black/40 flex flex-col">
                <div className="p-4 border-b border-slate-200 dark:border-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-violet-400" />
                        <h3 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-widest">Documento Original</h3>
                    </div>
                </div>
                <div className="flex-1 p-6 overflow-auto">
                    {documentUrl ? (
                        <iframe src={documentUrl} className="w-full h-full rounded-2xl border border-slate-700 shadow-2xl" />
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-slate-600 gap-4">
                            <div className="h-16 w-16 rounded-full bg-white dark:bg-slate-800/50 flex items-center justify-center animate-pulse">
                                <Search className="h-8 w-8 opacity-20" />
                            </div>
                            <p className="text-xs font-bold uppercase tracking-widest">Vista previa no disponible</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Right: Field Correction & Issues */}
            <div className="w-1/2 flex flex-col bg-white dark:bg-slate-900/20 backdrop-blur-xl">
                <div className="p-4 border-b border-slate-200 dark:border-white/5 flex items-center justify-between bg-slate-50 dark:bg-white/[0.02]">
                    <div className="flex items-center gap-4">
                        <div className="flex flex-col">
                            <span className="text-[10px] font-black text-violet-400 uppercase tracking-widest">Extracción Estructurada</span>
                            <h2 className="text-sm font-bold text-slate-800 dark:text-white truncate max-w-[200px]">{data.suggested_type} - Score: {(data.confidence_score * 100).toFixed(0)}%</h2>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <button 
                            onClick={() => onReject('Revisión manual requerida')}
                            className="px-3 py-1.5 rounded-xl border border-rose-500/20 text-rose-400 text-[10px] font-bold uppercase tracking-widest hover:bg-rose-500/10 transition-colors"
                        >
                            Rechazar
                        </button>
                        <button 
                            onClick={onApprove}
                            disabled={hasCriticalIssues || isSaving}
                            className="px-4 py-1.5 rounded-xl bg-emerald-500 text-white text-[10px] font-bold uppercase tracking-widest hover:bg-emerald-600 transition-colors disabled:opacity-30 flex items-center gap-2"
                        >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Aprobar
                        </button>
                    </div>
                </div>

                <div className="flex-1 overflow-auto p-6 space-y-6">
                    {/* Issues Panel */}
                    {issues.length > 0 && (
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-rose-400 uppercase tracking-widest flex items-center gap-2">
                                <AlertTriangle className="h-3 w-3" />
                                Alertas de Validación ({issues.length})
                            </label>
                            <div className="space-y-1">
                                {issues.map((issue, idx) => (
                                    <motion.div 
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        key={idx}
                                        className={cn(
                                            "p-3 rounded-2xl border flex items-start gap-3",
                                            issue.severity === 'CRITICAL' ? "bg-rose-500/5 border-rose-500/20" : "bg-amber-500/5 border-amber-500/20"
                                        )}
                                    >
                                        <AlertCircle className={cn("h-4 w-4 shrink-0 mt-0.5", issue.severity === 'CRITICAL' ? "text-rose-400" : "text-amber-400")} />
                                        <div className="flex-1">
                                            <p className="text-[11px] font-bold text-slate-800 dark:text-white leading-tight">{issue.message}</p>
                                            {issue.field_key && (
                                                <span className="text-[9px] font-black text-slate-500 uppercase mt-1 inline-block bg-slate-100 dark:bg-white/5 px-1.5 py-0.5 rounded">
                                                    Campo: {issue.field_key}
                                                </span>
                                            )}
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Fields List */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between mb-2">
                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Atributos Extraídos</label>
                            <div className="relative">
                                <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-slate-600" />
                                <input 
                                    type="text" 
                                    placeholder="Buscar campo..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-7 pr-3 py-1.5 rounded-lg bg-white dark:bg-black/40 border border-slate-800 text-[10px] text-slate-800 dark:text-white focus:border-violet-500 outline-none w-40"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3">
                            {filteredFields.map((field) => (
                                <div 
                                    key={field.key}
                                    className={cn(
                                        "p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 group hover:border-violet-500/30 transition-all",
                                        field.validation_status === 'ERROR' ? "border-rose-500/30 bg-rose-500/5" : ""
                                    )}
                                >
                                    <div className="flex items-center justify-between mb-2">
                                        <label className="text-[10px] font-bold text-slate-500 dark:text-white/70 uppercase tracking-wider">{field.label}</label>
                                        <div className="flex items-center gap-2">
                                            {field.confidence < 0.8 && (
                                                <span className="text-[8px] font-black px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-500 border border-amber-500/20">
                                                    Low Conf.
                                                </span>
                                            )}
                                            <span className="text-[9px] font-bold text-slate-600">{(field.confidence * 100).toFixed(0)}%</span>
                                        </div>
                                    </div>
                                    <input 
                                        type="text" 
                                        value={field.value || ''}
                                        onChange={(e) => handleFieldChange(field.key, e.target.value)}
                                        className="w-full bg-white dark:bg-black/40 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-white focus:border-violet-500 outline-none transition-all font-mono"
                                    />
                                    {field.validation_message && (
                                        <p className="text-[9px] font-bold text-rose-400 mt-2 flex items-center gap-1">
                                            <AlertCircle className="h-3 w-3" />
                                            {field.validation_message}
                                        </p>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="p-4 border-t border-slate-200 dark:border-white/5 bg-white dark:bg-black/20 flex justify-end">
                    <button 
                        onClick={handleSaveRequest}
                        disabled={isSaving}
                        className="flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-white dark:bg-slate-800 text-slate-800 dark:text-white text-[11px] font-bold uppercase tracking-widest hover:bg-slate-700 transition-all disabled:opacity-50"
                    >
                        {isSaving ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                        Guardar Cambios
                    </button>
                </div>
            </div>

            {/* Audit Reason Modal */}
            <AnimatePresence>
                {showReasonModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-white dark:bg-black/60 backdrop-blur-sm">
                        <motion.div 
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl"
                        >
                            <div className="flex items-center gap-3 mb-4">
                                <div className="h-10 w-10 rounded-xl bg-violet-500/10 flex items-center justify-center text-violet-400">
                                    <Info className="h-5 w-5" />
                                </div>
                                <div>
                                    <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-tight">Justificación de Cambio</h4>
                                    <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Se han modificado campos de alta confianza.</p>
                                </div>
                            </div>
                            
                            <textarea 
                                value={changeReason}
                                onChange={(e) => setChangeReason(e.target.value)}
                                placeholder="Escribe el motivo del cambio (audit trail)..."
                                className="w-full h-24 bg-white dark:bg-black/40 border border-slate-800 rounded-2xl p-4 text-xs text-slate-800 dark:text-white focus:border-violet-500 outline-none transition-all resize-none mb-6"
                            />

                            <div className="flex gap-2">
                                <button 
                                    onClick={() => setShowReasonModal(false)}
                                    className="flex-1 px-4 py-3 rounded-2xl border border-slate-800 text-slate-500 dark:text-white/70 text-[10px] font-bold uppercase tracking-widest hover:bg-slate-800 transition-all"
                                >
                                    Cancelar
                                </button>
                                <button 
                                    onClick={performSave}
                                    disabled={!changeReason || isSaving}
                                    className="flex-1 px-4 py-3 rounded-2xl bg-violet-600 text-white text-[10px] font-bold uppercase tracking-widest hover:bg-violet-700 transition-all disabled:opacity-30"
                                >
                                    Confirmar y Guardar
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
