"use client";

import React from "react";
import { 
    Layers, 
    Search, 
    Filter, 
    ArrowUpRight, 
    Landmark, 
    CreditCard, 
    Box 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

function PremiumShell({ children, className }: { children: React.ReactNode, className?: string }) {
    return (
        <div className={cn("rounded-[2rem] border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-white/[0.02] backdrop-blur-3xl overflow-hidden shadow-2xl transition-all hover:border-slate-300 dark:border-white/10", className)}>
            {children}
        </div>
    );
}

export default function TodasOperacionesPage() {
    return (
        <div className="p-12 space-y-12">
            <div className="flex flex-col gap-4">
                <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.4em] text-[#C448FA]">
                    <Layers size={14} /> Global Funding Repository
                </div>
                <h2 className="text-4xl font-black uppercase italic leading-none tracking-tighter text-slate-800 dark:text-white">
                    Todas las <span className="text-[#C448FA]">Operaciones</span>
                </h2>
            </div>

            <div className="flex items-center gap-4 bg-slate-100 dark:bg-white/5 p-4 rounded-2xl border border-slate-300 dark:border-white/10">
                <Search size={18} className="text-slate-600" />
                <Input placeholder="Buscar por entidad, referencia o tipo..." className="bg-transparent border-none text-[11px] font-bold uppercase tracking-widest placeholder:text-slate-700 focus-visible:ring-0" />
                <Button variant="outline" className="h-10 text-[9px] font-black uppercase tracking-widest bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 text-slate-800 dark:text-white flex gap-2">
                    <Filter size={14} /> Filtros
                </Button>
            </div>

            <div className="grid grid-cols-1 gap-4">
                {[] .length > 0 ? (
                    [
                        { ref: 'PR-2024-001', entity: 'Santander', type: 'Préstamo L/P', amount: '€1.2M', status: 'Activo', icon: Landmark, color: 'emerald' },
                        { ref: 'PL-2023-042', entity: 'BBVA', type: 'Póliza de Crédito', amount: '€500K', status: 'Review', icon: CreditCard, color: 'amber' },
                        { ref: 'LS-2024-015', entity: 'CaixaBank', type: 'Leasing Flota', amount: '€120K', status: 'Activo', icon: Box, color: 'indigo' },
                    ].map((op, i) => (
                        <PremiumShell key={i} className="p-6 flex items-center justify-between group cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 transition-all">
                            <div className="flex items-center gap-6">
                                <div className={cn(
                                    "h-12 w-12 rounded-xl flex items-center justify-center",
                                    op.color === 'emerald' ? "bg-emerald-500/10 text-emerald-500" :
                                    op.color === 'amber' ? "bg-amber-500/10 text-amber-500" :
                                    "bg-indigo-500/10 text-indigo-500"
                                )}>
                                    <op.icon size={20} />
                                </div>
                                <div className="space-y-1">
                                    <h4 className="text-[11px] font-black uppercase text-slate-800 dark:text-white italic tracking-widest">{op.type} · {op.entity}</h4>
                                    <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Ref: {op.ref}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-10">
                                <div className="text-right">
                                    <p className="text-[13px] font-black text-slate-800 dark:text-white italic">{op.amount}</p>
                                    <Badge className={cn("mt-1 text-[7px] font-black uppercase border-none px-2", op.status === 'Activo' ? "bg-emerald-500/10 text-emerald-500" : "bg-amber-500/10 text-amber-500")}>
                                        {op.status}
                                    </Badge>
                                </div>
                                <ArrowUpRight size={18} className="text-slate-800 group-hover:text-[#C448FA] group-hover:translate-x-1 group-hover:-translate-y-1 transition-all" />
                            </div>
                        </PremiumShell>
                    ))
                ) : (
                    <div className="py-32 text-center opacity-30 border border-dashed border-white/10 rounded-[2.5rem] bg-white/[0.01]">
                        <p className="text-[10px] font-black uppercase tracking-[0.3em] italic">No se han registrado operaciones de financiación para el perímetro seleccionado.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
