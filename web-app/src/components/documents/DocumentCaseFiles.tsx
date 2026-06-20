import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
    Briefcase, Folder, ChevronRight, FileText, 
    MoreVertical, Plus, Calendar, Shield 
} from 'lucide-react';
import { DocumentCaseFile, DocumentRecord } from '@/lib/treasury/contracts/documents';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface DocumentCaseFilesProps {
    caseFiles: DocumentCaseFile[];
    documents: DocumentRecord[];
    onSelectCase?: (id: string) => void;
}

export function DocumentCaseFiles({ caseFiles, documents, onSelectCase }: DocumentCaseFilesProps) {
    
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                        <Briefcase className="h-5 w-5 text-indigo-400" /> Expedientes & Legajos
                    </h2>
                    <p className="text-xs text-slate-500 font-medium">Agrupación lógica de evidencias por proceso o entidad</p>
                </div>
                <Button className="h-9 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold uppercase tracking-wider px-4 rounded-xl">
                    <Plus className="h-4 w-4 mr-2" /> Nuevo Expediente
                </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {caseFiles.length === 0 ? (
                    <div className="md:col-span-2 py-16 flex flex-col items-center justify-center text-center bg-white dark:bg-slate-900/40 rounded-3xl border border-dashed border-slate-800">
                        <Folder className="h-12 w-12 text-slate-700 mb-4" />
                        <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-1">Sin Expedientes Activos</h3>
                        <p className="text-sm text-slate-500 max-w-sm">Crea expedientes para organizar la documentación legal de esta compañía.</p>
                    </div>
                ) : (
                    caseFiles.map((cf) => {
                        const docCount = documents.filter(d => d.case_file_id === cf.id).length;
                        return (
                            <motion.div 
                                key={cf.id}
                                className="p-5 rounded-3xl bg-white dark:bg-slate-900/60 border border-slate-800 hover:border-indigo-500/30 transition-all group relative overflow-hidden"
                            >
                                <div className="absolute top-0 right-0 p-4">
                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-slate-800 dark:text-white">
                                        <MoreVertical className="h-4 w-4" />
                                    </Button>
                                </div>

                                <div className="flex items-start gap-4 mb-6">
                                    <div className="h-12 w-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
                                        <Folder className="h-6 w-6 text-indigo-400" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h4 className="text-base font-bold text-slate-800 dark:text-white uppercase tracking-tight truncate pr-8">{cf.title}</h4>
                                        <span className={cn(
                                            "inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-bold uppercase mt-1",
                                            cf.status === 'OPEN' ? "bg-emerald-500/10 text-emerald-400" : "bg-amber-500/10 text-amber-400"
                                        )}>
                                            {cf.status}
                                        </span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4 mb-6">
                                    <div className="flex items-center gap-2">
                                        <FileText className="h-3.5 w-3.5 text-slate-500" />
                                        <span className="text-[10px] font-bold text-slate-500 dark:text-white/70 uppercase tracking-wider">{docCount} Documentos</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Shield className="h-3.5 w-3.5 text-slate-500" />
                                        <span className="text-[10px] font-bold text-slate-500 dark:text-white/70 uppercase tracking-wider">{cf.linked_entity_type || 'General'}</span>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between pt-4 border-t border-white/[0.04]">
                                    <div className="flex items-center gap-2">
                                        <Calendar className="h-3 w-3 text-slate-600" />
                                        <span className="text-[9px] text-slate-500 font-bold uppercase">{new Date(cf.created_at).toLocaleDateString()}</span>
                                    </div>
                                    <Button 
                                        onClick={() => onSelectCase?.(cf.id)}
                                        variant="ghost" 
                                        className="h-8 text-[10px] font-bold text-indigo-400 hover:text-indigo-300 hover:bg-indigo-500/10 uppercase tracking-widest"
                                    >
                                        Abrir Expediente <ChevronRight className="h-3 w-3 ml-1" />
                                    </Button>
                                </div>
                            </motion.div>
                        );
                    })
                )}
            </div>
        </div>
    );
}
