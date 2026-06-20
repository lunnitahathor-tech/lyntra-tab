"use client";

import React from "react";
import { Landmark, Search, Filter, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

import { Shell } from "@/shared/components/v2/Shell";

// Removed local PremiumShell

export default function CuentasPage() {
    return (
        <div className="p-12 space-y-12">
            <div className="flex flex-col gap-4">
                <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.4em] text-[#C448FA]">
                    <Landmark size={14} /> Portfolio de Cuentas
                </div>
                <h2 className="text-4xl font-black uppercase italic leading-none tracking-tighter text-slate-800 dark:text-white">
                    Cuentas <span className="text-[#C448FA]">Bancarias</span>
                </h2>
            </div>

            <Shell className="p-10 text-center space-y-6 border-dashed border-slate-300 dark:border-white/10">
                <div className="h-20 w-20 rounded-full bg-slate-100 dark:bg-white/5 flex items-center justify-center mx-auto">
                    <Landmark size={32} className="text-slate-700" />
                </div>
                <div className="space-y-2">
                    <h3 className="text-xl font-black italic text-slate-800 dark:text-white uppercase tracking-tighter">Vista Agrupada de Cuentas</h3>
                    <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest max-w-md mx-auto">
                        Aquí se visualizarán todas las cuentas corrientes y de ahorro de forma consolidada, separadas de otros productos de financiación.
                    </p>
                </div>
                <Button variant="outline" onClick={() => alert('Sincronizando todas las cuentas...')} className="h-10 text-[9px] font-black uppercase italic tracking-widest text-[#C448FA] border-[#C448FA]/20">
                    Sincronizar Todo
                </Button>
            </Shell>
        </div>
    );
}
