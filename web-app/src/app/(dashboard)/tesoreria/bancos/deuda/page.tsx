"use client";

import React from "react";
import { Landmark, CreditCard, TrendingDown, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Removed unused PremiumShell

export default function BancosDeudaPage() {
    return (
        <div className="p-12 space-y-12">
            <div className="flex flex-col gap-4">
                <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.4em] text-[#C448FA]">
                    <CreditCard size={14} /> Passive Exposure by Bank
                </div>
                <h2 className="text-4xl font-black uppercase italic leading-none tracking-tighter text-slate-800 dark:text-white">
                    Deuda por <span className="text-[#C448FA]">Entidad</span>
                </h2>
            </div>

            <div className="p-32 rounded-[3rem] border border-dashed border-slate-200 dark:border-white/5 flex flex-col items-center justify-center text-center space-y-6">
                <CreditCard size={64} className="text-slate-900" />
                <div className="space-y-2">
                    <h2 className="text-2xl font-black italic text-slate-500 dark:text-white/40 uppercase tracking-tighter">Instrumentos de Pasivo</h2>
                    <p className="text-[10px] font-bold text-slate-700 uppercase tracking-[0.4em]">Visualice préstamos y líneas agrupados por cada banco conector</p>
                </div>
            </div>
        </div>
    );
}
