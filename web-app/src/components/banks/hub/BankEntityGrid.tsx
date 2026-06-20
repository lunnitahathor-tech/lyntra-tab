"use client";

import React from "react";
import { BankEntityCard } from "./BankEntityCard";
import { RefreshCw, Landmark } from "lucide-react";

interface BankEntityGridProps {
    banks: any[];
    loading: boolean;
    selectedBankId: string | null;
    onSelectBank: (id: string) => void;
    onSyncBank: (e: React.MouseEvent, id: string) => void;
}

export function BankEntityGrid({ 
    banks, 
    loading, 
    selectedBankId, 
    onSelectBank, 
    onSyncBank 
}: BankEntityGridProps) {
    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center p-40 gap-6 text-slate-500 dark:text-white/20 animate-in fade-in duration-1000">
                <div className="relative">
                    <RefreshCw size={64} className="animate-spin-slow opacity-20" />
                    <div className="absolute inset-0 flex items-center justify-center">
                        <Landmark size={24} className="opacity-10" />
                    </div>
                </div>
                <div className="text-center space-y-2">
                    <p className="text-[10px] font-black uppercase tracking-[0.6em] text-[#C448FA] italic">Deep Sync Hub</p>
                    <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400">Accediendo a Bóveda Central Lyntra...</p>
                </div>
            </div>
        );
    }

    if (banks.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center p-40 gap-6 text-slate-500 dark:text-white/10 border-2 border-dashed border-slate-200 dark:border-white/5 rounded-[4rem] animate-in fade-in zoom-in-95 duration-1000">
                <Landmark size={64} className="opacity-10" />
                <div className="text-center space-y-2">
                    <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 italic">No Entities Found</p>
                    <p className="text-[9px] font-bold uppercase tracking-widest text-slate-500/60 leading-relaxed max-w-xs">
                        Conecta tu primera entidad bancaria para empezar a consolidar tu operativa financiera
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 gap-6 animate-in fade-in slide-in-from-left-6 duration-1000 delay-300">
            {banks.map((bank) => (
                <BankEntityCard 
                    key={bank.id}
                    bank={bank}
                    isActive={selectedBankId === bank.id}
                    onClick={() => onSelectBank(bank.id)}
                    onSync={(e) => onSyncBank(e, bank.id)}
                />
            ))}
        </div>
    );
}
