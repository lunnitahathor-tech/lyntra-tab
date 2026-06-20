import React from 'react';
import { motion } from 'framer-motion';
import { 
    Inbox, AlertTriangle, HelpCircle, 
    Clock, Archive, ShieldAlert, ChevronRight 
} from 'lucide-react';
import { DocumentInboxItem } from '@/lib/treasury/contracts/documents';
import { cn } from '@/lib/utils';

interface DocumentInboxProps {
    items: DocumentInboxItem[];
    onSelectItem?: (item: DocumentInboxItem) => void;
}

export function DocumentInbox({ items, onSelectItem }: DocumentInboxProps) {
    const categories = [
        { id: 'INFORMATION_REQUESTED', label: 'Info Req.', icon: AlertTriangle, color: 'text-amber-500', bg: 'bg-amber-500/10' },
        { id: 'REPLACEMENT_PENDING', label: 'Reponer', icon: Clock, color: 'text-rose-400', bg: 'bg-rose-400/10' },
        { id: 'PENDING_REVIEW', label: 'Pendientes', icon: ShieldAlert, color: 'text-violet-400', bg: 'bg-violet-400/10' },
        { id: 'EXPIRED', label: 'Vencidos', icon: Clock, color: 'text-rose-500', bg: 'bg-rose-500/10' },
        { id: 'IDP_REVIEW', label: 'OCR Review', icon: HelpCircle, color: 'text-cyan-400', bg: 'bg-cyan-400/10' },
    ];

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {categories.map((cat) => {
                    const count = items.filter(i => i.reason === cat.id).length;
                    return (
                        <div 
                            key={cat.id}
                            className="p-4 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-800 flex flex-col gap-2"
                        >
                            <div className={cn("h-8 w-8 rounded-lg flex items-center justify-center", cat.bg)}>
                                <cat.icon className={cn("h-4 w-4", cat.color)} />
                            </div>
                            <div>
                                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{cat.label}</div>
                                <div className="text-xl font-black text-slate-800 dark:text-white">{count}</div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="bg-white dark:bg-slate-900/40 rounded-3xl border border-slate-800 overflow-hidden">
                <div className="p-4 border-b border-slate-200 dark:border-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Inbox className="h-4 w-4 text-violet-400" />
                        <h3 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">Cola de Triaje Operativo</h3>
                    </div>
                </div>

                <div className="divide-y divide-white/5">
                    {items.length === 0 ? (
                        <div className="py-12 flex flex-col items-center justify-center text-slate-600">
                            <Archive className="h-8 w-8 mb-2 opacity-20" />
                            <p className="text-xs font-bold uppercase tracking-widest">Bandeja Vacía</p>
                        </div>
                    ) : (
                        items.map((item) => (
                            <div 
                                key={item.id}
                                className="p-4 hover:bg-slate-50 dark:bg-white/[0.02] transition-colors flex items-center gap-4 group cursor-pointer"
                                onClick={() => onSelectItem?.(item)}
                            >
                                <div className={cn(
                                    "h-10 w-10 rounded-xl flex items-center justify-center border shrink-0",
                                    item.severity === 'CRITICAL' ? "bg-rose-500/10 border-rose-500/20 text-rose-400" :
                                    item.severity === 'HIGH' ? "bg-amber-500/10 border-amber-500/20 text-amber-400" :
                                    "bg-slate-500/10 border-slate-500/20 text-slate-400"
                                )}>
                                    <AlertTriangle className="h-5 w-5" />
                                </div>

                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-0.5">
                                        <h4 className="text-sm font-bold text-slate-800 dark:text-white truncate uppercase tracking-tight">{item.title}</h4>
                                        <span className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 text-[8px] font-black text-slate-500 dark:text-white/70 uppercase tracking-widest">
                                            {item.reason}
                                        </span>
                                    </div>
                                    <p className="text-[10px] font-medium text-slate-500 uppercase tracking-wide">
                                        Detectado el {new Date(item.created_at).toLocaleDateString()} • Prioridad {item.severity}
                                    </p>
                                </div>

                                <ChevronRight className="h-4 w-4 text-slate-700 opacity-0 group-hover:opacity-100 transition-all mr-2" />
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
