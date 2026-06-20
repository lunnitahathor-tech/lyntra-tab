"use client";

import React from "react";
import { Settings } from "lucide-react";
import { Shell } from "@/shared/components/v2/Shell";

export default function ConfigurationPage() {
    return (
        <div className="p-12 space-y-8 animate-in fade-in duration-1000">
            <div className="space-y-4 text-center py-20">
                <Settings size={64} className="mx-auto text-slate-200 dark:text-white/10 mb-6 animate-spin-slow" />
                <h1 className="text-4xl font-black uppercase italic tracking-tighter text-slate-800 dark:text-white">
                    Configuración <span className="text-[#C448FA]">Financiera</span>
                </h1>
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500 italic max-w-lg mx-auto leading-relaxed">
                    Ajustes de conectividad, SLAs y credenciales bancarias.
                </p>
            </div>
            
            <Shell className="p-20 border-dashed border-slate-200 dark:border-white/5 flex flex-col items-center justify-center text-slate-400 gap-4">
                <p className="text-[9px] font-black uppercase tracking-widest italic text-[#C448FA]">Security Hub Operational</p>
                <p className="text-[9px] font-bold uppercase tracking-widest italic opacity-40">
                    Los ajustes se gestionan actualmente desde el panel contextual del banco.
                </p>
            </Shell>
        </div>
    );
}
