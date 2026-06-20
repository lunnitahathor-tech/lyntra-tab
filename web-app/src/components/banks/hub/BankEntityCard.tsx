"use client";

import React from "react";
import { 
    Landmark, 
    RefreshCw, 
    MoreHorizontal, 
    ChevronRight, 
    Zap 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { getBankLogo } from "@/lib/treasury/BankAssets";

interface BankEntityCardProps {
    bank: any;
    isActive: boolean;
    onClick: () => void;
    onSync: (e: React.MouseEvent) => void;
}

export function BankEntityCard({ bank, isActive, onClick, onSync }: BankEntityCardProps) {
    return (
        <div 
            onClick={onClick}
            className={cn(
                "p-6 rounded-[2.5rem] bg-slate-100 dark:bg-white/[0.03] border transition-all duration-500 cursor-pointer group hover:bg-[#C448FA]/5",
                isActive 
                    ? "border-[#C448FA]/40 shadow-2xl shadow-[#C448FA]/10 bg-white/[0.05]" 
                    : "border-slate-200 dark:border-white/5 hover:border-[#C448FA]/20"
            )}
        >
            <div className="flex items-center gap-6">
                <div className="h-16 w-16 rounded-3xl bg-white flex items-center justify-center p-3 shadow-2xl ring-1 ring-slate-200 dark:ring-white/10 group-hover:scale-110 transition-all duration-700">
                    <img src={getBankLogo(bank.name)} alt={bank.name} className="max-h-full max-w-full object-contain" />
                </div>
                
                <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="space-y-1">
                        <h4 className="text-xl font-black italic text-slate-800 dark:text-white uppercase tracking-tighter">{bank.name}</h4>
                        <div className="flex items-center gap-2">
                             <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                             <p className="text-[9px] font-black text-[#C448FA] uppercase tracking-widest">{bank.productsCount} Productos Activos</p>
                        </div>
                    </div>
                    
                    <div className="space-y-1">
                        <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Saldos Consolidados</p>
                        <div className="text-xl font-black italic text-slate-800 dark:text-white uppercase tracking-widest tabular-nums leading-none">
                            €{bank.products.reduce((acc: number, p: any) => acc + Number(p.balance || 0), 0).toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                        </div>
                        <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Aggregate Liquid Value</p>
                    </div>

                    <div className="flex items-center justify-between">
                         <div className="space-y-1 px-4 border-l border-slate-200 dark:border-white/5">
                            <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Status</p>
                            <Badge className="bg-emerald-500/10 text-emerald-500 border-none font-black text-[9px] uppercase px-3 py-1">Synced</Badge>
                         </div>
                         
                         <div className="flex items-center gap-3">
                             <Button 
                                variant="ghost" 
                                size="sm" 
                                onClick={onSync}
                                className="h-10 w-10 p-0 rounded-xl bg-slate-200/50 dark:bg-white/5 text-slate-500 hover:text-slate-800 dark:text-white transition-all shadow-sm"
                            >
                                <RefreshCw size={14} className="group-hover:rotate-180 transition-transform duration-1000" />
                            </Button>
                            <ChevronRight size={20} className={cn(
                                "text-[#C448FA] transition-all duration-300",
                                isActive ? "translate-x-2" : "opacity-0 -translate-x-4"
                            )} />
                         </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
