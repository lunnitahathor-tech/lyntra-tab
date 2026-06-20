"use client";

import React from "react";
import { ShieldAlert, AlertTriangle, Target, PieChart } from "lucide-react";
import { cn } from "@/lib/utils";

import { Shell } from "@/shared/components/v2/Shell";

// Removed local PremiumShell

export default function BancosRiesgoPage() {
    return (
        <div className="p-12 space-y-12">
            <div className="flex flex-col gap-4">
                <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.4em] text-[#C448FA]">
                    <ShieldAlert size={14} /> Bank Concentration Risk
                </div>
                <h2 className="text-4xl font-black uppercase italic leading-none tracking-tighter text-slate-800 dark:text-white">
                    Riesgo <span className="text-[#C448FA]">Bancario</span>
                </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 <Shell className="p-10 space-y-4">
                    <PieChart className="text-[#C448FA]" />
                    <h4 className="text-xl font-black italic text-slate-800 dark:text-white uppercase tracking-tighter">Concentración</h4>
                    <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest leading-relaxed">Reparto porcentual de la exposición total por cada entidad del pool.</p>
                </Shell>
                <Shell className="p-10 space-y-4">
                    <Target className="text-amber-500" />
                    <h4 className="text-xl font-black italic text-slate-800 dark:text-white uppercase tracking-tighter">Límites Riesgo</h4>
                    <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest leading-relaxed">Control de consumo de líneas y umbrales de seguridad crediticia.</p>
                </Shell>
            </div>
        </div>
    );
}
