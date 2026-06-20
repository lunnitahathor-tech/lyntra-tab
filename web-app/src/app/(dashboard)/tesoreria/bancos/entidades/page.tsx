"use client";

import React from "react";
import { Landmark } from "lucide-react";
import { Shell } from "@/shared/components/v2/Shell";

export default function EntidadesPage() {
    return (
        <div className="p-12 space-y-8 animate-in fade-in duration-1000">
            <div className="space-y-4 text-center py-20">
                <Landmark size={64} className="mx-auto text-slate-200 dark:text-white/10 mb-6" />
                <h1 className="text-4xl font-black uppercase italic tracking-tighter text-slate-800 dark:text-white">
                    Listado de <span className="text-[#C448FA]">Entidades</span>
                </h1>
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500 italic max-w-lg mx-auto leading-relaxed">
                    Acceso directo a la infraestructura bancaria conectada. 
                    Esta vista se integrará con el Hub principal próximamente.
                </p>
            </div>
            
            <Shell className="p-20 border-dashed border-slate-200 dark:border-white/5 flex items-center justify-center text-slate-400">
                <p className="text-[9px] font-bold uppercase tracking-widest italic opacity-40">
                    Módulo en preparación · Use el Hub (Resumen) para operar actualmente
                </p>
            </Shell>
        </div>
    );
}
