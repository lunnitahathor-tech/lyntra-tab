"use client";

import React from "react";
import { 
    FileUp, 
    History, 
    AlertTriangle, 
    Zap, 
    TrendingUp, 
    CreditCard, 
    Landmark,
    ShieldCheck,
    RefreshCw,
    X
} from "lucide-react";
import { Shell } from "@/shared/components/v2/Shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface BankContextPanelProps {
    selectedBank: any | null;
    onClose: () => void;
    onUploadClick: () => void;
    attachments: any[];
}

export function BankContextPanel({ 
    selectedBank, 
    onClose, 
    onUploadClick,
    attachments 
}: BankContextPanelProps) {
    if (!selectedBank) {
        return (
            <div className="space-y-8 animate-in fade-in slide-in-from-right-8 duration-1000">
                {/* IDLE: Upload Helper */}
                <Shell className="p-8 space-y-6 border-dashed border-[#C448FA]/20 group overflow-hidden relative">
                    <div className="space-y-6">
                        <div 
                            className="p-10 border-2 border-dashed border-white/10 rounded-[2rem] bg-white/5 flex flex-col items-center justify-center gap-4 group-hover:border-[#C448FA]/40 transition-all cursor-pointer" 
                            onClick={onUploadClick}
                        >
                            <FileUp size={32} className="text-[#C448FA]/40 group-hover:text-[#C448FA] transition-colors" />
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 text-center">
                                Arrastra y suelta un archivo o <span className="text-[#C448FA]">haz clic para seleccionar</span>
                            </p>
                        </div>

                        <div className="flex gap-3">
                            <Button 
                                onClick={() => {}}
                                className="flex-1 h-12 rounded-xl bg-[#C448FA] text-white font-black uppercase text-[10px] tracking-widest italic flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-95 transition-all shadow-lg"
                            >
                                Procesar extracto
                            </Button>
                            <Button 
                                variant="ghost"
                                onClick={() => {}}
                                className="h-12 px-6 rounded-xl bg-white/5 text-slate-500 font-black uppercase text-[10px] tracking-widest italic"
                            >
                                Limpiar
                            </Button>
                        </div>
                    </div>
                </Shell>

                {/* Recent Statement History Summary */}
                <div className="space-y-4">
                    <div className="flex items-center gap-3 px-2">
                        <History size={14} className="text-slate-500" />
                        <h5 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500 italic">Recent Uploads</h5>
                    </div>
                    
                    <div className="space-y-3">
                        {attachments.length === 0 ? (
                            <div className="p-10 rounded-[2.5rem] border border-dashed border-slate-200 dark:border-white/5 flex flex-col items-center justify-center text-center gap-3 opacity-40">
                                <FileUp size={32} />
                                <p className="text-[9px] font-bold uppercase tracking-widest">No activity found</p>
                            </div>
                        ) : (
                            attachments.slice(0, 3).map((a) => (
                                <div key={a.id} className="p-5 rounded-3xl bg-slate-100 dark:bg-white/[0.03] border border-slate-200 dark:border-white/5 flex flex-col gap-2">
                                    <div className="flex justify-between items-start">
                                        <span className="text-[10px] font-black text-slate-800 dark:text-white uppercase tracking-tighter truncate max-w-[150px]">{a.file_name}</span>
                                        <Badge className="bg-emerald-500/10 text-emerald-500 border-none text-[8px] font-black px-2 py-0.5">OK</Badge>
                                    </div>
                                    <div className="flex justify-between items-center text-[8px] font-bold text-slate-500 uppercase tracking-widest">
                                        <span>{new Date(a.created_at).toLocaleDateString('es-ES')}</span>
                                        <span>{a.content_type?.split('/')[1] || 'FILE'}</span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Connectivity Alerts */}
                <div className="p-8 rounded-[3rem] bg-amber-500/5 border border-amber-500/10 space-y-4">
                    <div className="flex items-center gap-3">
                        <AlertTriangle size={16} className="text-amber-500" />
                        <h5 className="text-[10px] font-black uppercase tracking-[0.2em] text-amber-500 italic">Alertas del Sistema</h5>
                    </div>
                    <p className="text-[9px] font-bold text-amber-500/60 uppercase tracking-widest leading-relaxed">
                        No se detectan incidencias críticas de conexión bancaria. Toda la infraestructura opera con normalidad.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-right-12 duration-1000">
             {/* SELECTED: Bank Detail Summary */}
             <Shell className="p-8 space-y-8 relative overflow-hidden bg-white/[0.02] border-[#C448FA]/10">
                <button 
                    onClick={onClose}
                    className="absolute top-6 right-6 h-8 w-8 rounded-full border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-500 hover:text-rose-500 transition-colors"
                >
                    <X size={14} />
                </button>

                <div className="space-y-6">
                    <div className="flex flex-col items-center text-center gap-4">
                        <div className="h-20 w-20 rounded-3xl bg-white flex items-center justify-center p-4 shadow-2xl ring-2 ring-violet-500/20">
                            {/* Bank Logo would go here */}
                            <Landmark size={40} className="text-slate-800" />
                        </div>
                        <div className="space-y-1">
                            <h4 className="text-2xl font-black italic text-slate-800 dark:text-white uppercase tracking-tighter">{selectedBank.name}</h4>
                            <p className="text-[10px] font-black uppercase tracking-widest text-[#C448FA]">Entity Operational Detail</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                         <div className="p-4 rounded-2xl bg-slate-100 dark:bg-white/[0.05] border border-slate-200 dark:border-white/5 space-y-1">
                             <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Aggregate Balance</p>
                             <p className="text-sm font-black italic text-slate-800 dark:text-white">€{selectedBank.products.reduce((acc: number, p: any) => acc + (p.balance || 0), 0).toLocaleString('es-ES')}</p>
                         </div>
                         <div className="p-4 rounded-2xl bg-slate-100 dark:bg-white/[0.05] border border-slate-200 dark:border-white/5 space-y-1">
                             <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Products</p>
                             <p className="text-sm font-black italic text-slate-800 dark:text-white">{selectedBank.products.length} Items</p>
                         </div>
                    </div>

                    <div className="space-y-4">
                        <div className="flex items-center gap-3">
                            <CreditCard size={14} className="text-slate-500" />
                            <h5 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500 italic">Internal Portfolio</h5>
                        </div>
                        <div className="space-y-2">
                             {selectedBank.products.slice(0, 4).map((p: any) => (
                                 <div key={p.id} className="flex items-center justify-between p-4 bg-slate-100 dark:bg-white/[0.03] border border-slate-200 dark:border-white/5 rounded-2xl">
                                     <div className="space-y-0.5">
                                         <p className="text-[10px] font-black italic text-slate-800 dark:text-white uppercase tracking-tighter">{p.name}</p>
                                         <p className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">{p.iban?.substring(0, 10)}...</p>
                                     </div>
                                     <p className="text-[11px] font-black italic text-emerald-500">€{(p.balance || 0).toLocaleString('es-ES')}</p>
                                 </div>
                             ))}
                        </div>
                    </div>

                    <div className="pt-4 flex flex-col gap-3">
                        <Button className="w-full h-12 rounded-xl bg-slate-100 dark:bg-white/10 text-slate-800 dark:text-white border-none font-black uppercase text-[10px] tracking-widest italic flex items-center justify-center gap-2">
                            Gestionar Entidad <Landmark size={14} />
                        </Button>
                        <Button 
                             variant="outline"
                             className="w-full h-12 rounded-xl border border-rose-500/20 text-rose-500 hover:bg-rose-500/10 font-black uppercase text-[10px] tracking-widest italic flex items-center justify-center gap-2"
                        >
                            Desvincular <Zap size={14} />
                        </Button>
                    </div>
                </div>
             </Shell>

             {/* Connection Status Panel */}
             <div className="p-8 rounded-[3rem] bg-emerald-500/5 border border-emerald-500/10 flex flex-col items-center gap-4 text-center">
                 <div className="h-12 w-12 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-500 animate-pulse">
                     <ShieldCheck size={24} />
                 </div>
                 <div className="space-y-1">
                    <h5 className="text-[10px] font-black uppercase tracking-widest text-emerald-500 italic">Secure Connection Active</h5>
                    <p className="text-[9px] font-bold text-emerald-500/60 uppercase tracking-widest">Sesión encriptada vía PSD2 Open Banking Hub</p>
                 </div>
             </div>
        </div>
    );
}
