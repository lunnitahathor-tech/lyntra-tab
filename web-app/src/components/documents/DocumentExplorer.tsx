import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Search, Filter, FileText, Clock, Shield, 
    MoreHorizontal, Download, Eye, Tag, AlertCircle,
    ChevronRight, ArrowUpRight, CheckCircle2, History
} from 'lucide-react';
import { DocumentRecord, DocumentStatus } from '@/lib/treasury/contracts/documents';
import { useDocuments } from '@/hooks/use-documents';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface DocumentExplorerProps {
    companyId: string;
    onSelectDocument?: (doc: DocumentRecord) => void;
}

export function DocumentExplorer({ companyId, onSelectDocument }: DocumentExplorerProps) {
    const { documents, loading, refresh } = useDocuments(companyId);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<DocumentStatus | 'ALL'>('ALL');

    const filteredDocs = useMemo(() => {
        return documents.filter(doc => {
            const matchesSearch = doc.title.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesStatus = statusFilter === 'ALL' || doc.status === statusFilter;
            return matchesSearch && matchesStatus;
        });
    }, [documents, searchQuery, statusFilter]);

    if (loading) return (
        <div className="h-96 flex flex-col items-center justify-center space-y-4 bg-white dark:bg-slate-900/40 rounded-3xl border border-slate-800">
            <div className="h-10 w-10 border-4 border-violet-500/20 border-t-violet-500 rounded-full animate-spin" />
            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Sincronizando Archivos...</span>
        </div>
    );

    return (
        <div className="space-y-6">
            {/* Header / Search */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="relative flex-1 max-w-md group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 group-focus-within:text-violet-400 transition-colors" />
                    <input 
                        type="text"
                        placeholder="Buscar por título, tag o ID..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full h-11 bg-white dark:bg-slate-900/60 border border-slate-800 rounded-2xl pl-11 pr-4 text-sm text-slate-800 dark:text-white focus:outline-none focus:border-violet-500/50 transition-all placeholder:text-slate-600 shadow-lg shadow-black/20"
                    />
                </div>
                <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                    {['ALL', 'APPROVED', 'PENDING_REVIEW', 'EXPIRED'].map((s) => (
                        <button
                            key={s}
                            onClick={() => setStatusFilter(s as any)}
                            className={cn(
                                "px-4 h-9 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all whitespace-nowrap border",
                                statusFilter === s 
                                    ? "bg-violet-500/10 border-violet-500/30 text-violet-400" 
                                    : "bg-white dark:bg-slate-900/60 border-slate-800 text-slate-500 hover:text-slate-300"
                            )}
                        >
                            {s.replace('_', ' ')}
                        </button>
                    ))}
                </div>
            </div>

            {/* Grid / List */}
            <div className="grid grid-cols-1 gap-3">
                <AnimatePresence mode="popLayout">
                    {filteredDocs.length === 0 ? (
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="py-24 flex flex-col items-center justify-center text-center bg-white dark:bg-slate-900/20 rounded-3xl border border-dashed border-slate-800"
                        >
                            <AlertCircle className="h-12 w-12 text-slate-700 mb-4" />
                            <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-1">No se encontraron documentos</h3>
                            <p className="text-sm text-slate-500">Ajusta los filtros o sube nuevos archivos a la bóveda.</p>
                        </motion.div>
                    ) : (
                        filteredDocs.map((doc) => (
                            <motion.div 
                                key={doc.id}
                                layout
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="p-4 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-800 hover:border-violet-500/30 transition-all flex items-center gap-4 group cursor-pointer shadow-lg hover:shadow-violet-500/5"
                                onClick={() => onSelectDocument?.(doc)}
                            >
                                <div className={cn(
                                    "h-14 w-14 rounded-xl flex items-center justify-center border shrink-0 transition-transform group-hover:scale-105",
                                    doc.status === 'APPROVED' ? "bg-emerald-500/10 border-emerald-500/20" : 
                                    doc.status === 'EXPIRED' ? "bg-rose-500/10 border-rose-500/20" : 
                                    "bg-violet-500/10 border-violet-500/20"
                                )}>
                                    <FileText className={cn(
                                        "h-7 w-7",
                                        doc.status === 'APPROVED' ? "text-emerald-400" : 
                                        doc.status === 'EXPIRED' ? "text-rose-400" : 
                                        "text-violet-400"
                                    )} />
                                </div>

                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                        <h4 className="text-sm font-bold text-slate-800 dark:text-white truncate max-w-md uppercase tracking-tight">{doc.title}</h4>
                                        <span className={cn(
                                            "px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-widest",
                                            doc.status === 'APPROVED' ? "bg-emerald-500/10 text-emerald-400" : 
                                            doc.status === 'REJECTED' ? "bg-rose-500/10 text-rose-400" :
                                            doc.status === 'EXPIRED' ? "bg-rose-500/10 text-rose-400" : 
                                            "bg-violet-500/10 text-violet-400"
                                        )}>
                                            {doc.status.replace('_', ' ')}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 uppercase">
                                            <Shield className="h-3 w-3" /> {doc.classification_scope_id || 'SIN SCOPE'}
                                        </div>
                                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 uppercase">
                                            <Tag className="h-3 w-3" /> {doc.document_type_id || 'GENERAL'}
                                        </div>
                                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 uppercase">
                                            <History className="h-3 w-3" /> v{(doc as any).current_version?.version_number || 1}
                                        </div>
                                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 uppercase">
                                            <Clock className="h-3 w-3" /> {new Date(doc.updated_at).toLocaleDateString()}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 pr-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    {doc.status === 'UPLOADED' && (
                                        <Button 
                                            variant="ghost" 
                                            size="sm" 
                                            className="h-8 px-3 text-[10px] font-bold text-violet-400 hover:text-white hover:bg-violet-500/20 rounded-lg uppercase"
                                            onClick={(e) => { e.stopPropagation(); /* Submit logic */ }}
                                        >
                                            <ArrowUpRight className="h-3 w-3 mr-1.5" /> Revisión
                                        </Button>
                                    )}
                                    {doc.status === 'PENDING_REVIEW' && (
                                        <Button 
                                            variant="ghost" 
                                            size="sm" 
                                            className="h-8 px-3 text-[10px] font-bold text-emerald-400 hover:text-white hover:bg-emerald-500/20 rounded-lg uppercase"
                                            onClick={(e) => { e.stopPropagation(); /* Approve logic */ }}
                                        >
                                            <CheckCircle2 className="h-3 w-3 mr-1.5" /> Aprobar
                                        </Button>
                                    )}
                                    <div className="h-6 w-px bg-white dark:bg-slate-800 mx-1" />
                                    <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-500 dark:text-white/70 hover:text-slate-800 dark:text-white hover:bg-slate-200 dark:bg-white/10 rounded-xl">
                                        <Eye className="h-4 w-4" />
                                    </Button>
                                    <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-500 dark:text-white/70 hover:text-slate-800 dark:text-white hover:bg-slate-200 dark:bg-white/10 rounded-xl">
                                        <MoreHorizontal className="h-4 w-4" />
                                    </Button>
                                    <ChevronRight className="h-4 w-4 text-slate-700 ml-1" />
                                </div>
                            </motion.div>
                        ))
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}
