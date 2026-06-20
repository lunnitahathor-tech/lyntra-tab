"use client";

import React from "react";
import { 
    History, 
    Zap, 
    RefreshCw, 
    FileText, 
    ArrowRight, 
    CreditCard, 
    ArrowUpRight, 
    ArrowDownLeft 
} from "lucide-react";
import { Shell } from "@/shared/components/v2/Shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface BankRecentActivityTableProps {
    attachments: any[];
}


export function BankRecentActivityTable({ attachments }: BankRecentActivityTableProps) {
    if (!attachments || attachments.length === 0) {
        return (
            <Shell className="p-10 space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-500">
                <div className="text-center py-20 opacity-30 italic font-bold uppercase tracking-widest text-[10px]">
                    No se detecta actividad reciente en el Hub
                </div>
            </Shell>
        );
    }

    return (
        <Shell className="p-10 space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-500">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-[1.5rem] bg-indigo-500/10 flex items-center justify-center text-indigo-500">
                        <History size={20} />
                    </div>
                    <div className="space-y-1">
                        <h4 className="text-xl font-black italic text-slate-800 dark:text-white uppercase tracking-tighter">Actividad Reciente del Hub</h4>
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest italic">Consolidación de últimas operaciones y subidas</p>
                    </div>
                </div>

                <Button variant="ghost" className="h-12 px-6 rounded-xl border border-slate-200 dark:border-white/10 text-slate-500 hover:text-slate-800 dark:text-white font-black uppercase text-[10px] tracking-widest italic">
                    Ver Bitácora Completa <ArrowRight size={14} className="ml-2" />
                </Button>
            </div>

            <div className="overflow-x-auto rounded-[2rem] border border-slate-200 dark:border-white/5">
                <table className="w-full text-left">
                    <thead className="bg-slate-100 dark:bg-white/[0.04] text-[9px] font-black uppercase tracking-widest text-slate-500 italic">
                        <tr>
                            <th className="px-8 py-6">Evento / Tipo</th>
                            <th className="px-8 py-6">Entidad / Producto</th>
                            <th className="px-8 py-6">Estado</th>
                            <th className="px-8 py-6">Fecha / Hora</th>
                            <th className="px-8 py-6 text-right">Referencia</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-white/5">
                        {attachments.map((item) => (
                            <tr key={item.id} className="group hover:bg-[#C448FA]/5 transition-colors cursor-pointer">
                                <td className="px-8 py-6">
                                    <div className="flex items-center gap-4">
                                        <div className="h-8 w-8 rounded-xl bg-[#C448FA]/10 flex items-center justify-center text-[#C448FA]">
                                            <FileText size={14} />
                                        </div>
                                        <div className="space-y-0.5">
                                            <div className="text-xs font-black uppercase tracking-tighter text-slate-800 dark:text-white italic">Carga de Extracto</div>
                                            <div className="text-[9px] font-bold text-slate-500 uppercase tracking-widest leading-none">Manual Upload</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-8 py-6 text-[10px] font-black uppercase text-slate-500 dark:text-white/70 italic tracking-wider">
                                    {item.bank_name || 'Entidad Bancaria'} · {item.account_name || 'Cuenta'}
                                </td>
                                <td className="px-8 py-6">
                                    <Badge className={cn(
                                        "border-none text-[8px] font-black px-2 py-0.5 uppercase",
                                        item.status === 'processed' ? "bg-emerald-500/10 text-emerald-500" : "bg-indigo-500/10 text-indigo-500"
                                    )}>
                                        {item.status || 'Uploaded'}
                                    </Badge>
                                </td>
                                <td className="px-8 py-6 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                                    {new Date(item.created_at).toLocaleString('es-ES', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                                </td>
                                <td className="px-8 py-6 text-right font-mono text-[9px] text-slate-400">
                                    #{item.id.substring(0, 8).toUpperCase()}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </Shell>
    );
}
