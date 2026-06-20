"use client";

import React, { useState } from "react";
import {
    ShieldCheck,
    AlertTriangle,
    Bell,
    Info,
    Save,
    Percent,
    DollarSign,
    Building2,
    Lock,
    Globe
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

export default function CashFlowPolicies() {
    return (
        <div className="space-y-8 animate-in fade-in duration-700 max-w-5xl">
            <header className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-black uppercase tracking-tighter italic text-slate-800 dark:text-white flex items-center gap-3">
                        Políticas de Liquidez
                        <span className="text-[10px] h-5 px-2 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-500 flex items-center font-black not-italic tracking-widest whitespace-nowrap">
                            <Lock className="h-3 w-3 mr-1" /> PROTOCOLO NIVEL 9
                        </span>
                    </h2>
                    <p className="text-[10px] font-bold text-slate-500 dark:text-white/40 uppercase tracking-widest">Define los umbrales de seguridad y alertas estratégicas</p>
                </div>
                <Button className="btn-chic-primary rounded-2xl px-6">
                    <Save className="h-4 w-4 mr-2" /> Guardar Cambios
                </Button>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Global Policy */}
                <div className="p-10 rounded-[2.5rem] bg-slate-50 dark:bg-white/[0.02] border border-slate-300 dark:border-white/10 shadow-2xl relative overflow-hidden flex flex-col justify-between h-full">
                    <div className="absolute top-0 right-0 p-10 opacity-5">
                        <ShieldCheck className="h-40 w-40 text-slate-800 dark:text-white" />
                    </div>

                    <div className="space-y-8 relative z-10">
                        <div className="flex items-center gap-4">
                            <div className="h-14 w-14 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-500">
                                <Globe className="h-7 w-7" />
                            </div>
                            <div>
                                <span className="text-[10px] font-black uppercase tracking-widest text-violet-500">Nivel Holding</span>
                                <h3 className="text-2xl font-black text-slate-800 dark:text-white uppercase italic tracking-tighter">Umbral Global</h3>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-white/40 ml-2">Caja Mínima Consolidada</label>
                                <div className="relative">
                                    <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[#C448FA]" />
                                    <Input defaultValue="1.200.000" className="pl-12 h-14 rounded-2xl bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 text-xl font-black text-slate-800 dark:text-white focus:border-[#C448FA]/50" />
                                </div>
                                <p className="text-[9px] text-slate-500 dark:text-white/20 uppercase font-bold ml-2 italic">* El sistema bloqueará pagos si el consolidado baja de esta cifra.</p>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-white/40 ml-2">Colchón Estratégico (%)</label>
                                <div className="relative">
                                    <Percent className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-blue-400" />
                                    <Input defaultValue="15" className="pl-12 h-14 rounded-2xl bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 text-xl font-black text-slate-800 dark:text-white focus:border-blue-400/50" />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="mt-12 p-6 rounded-3xl bg-amber-500/5 border border-amber-500/10 flex items-center gap-4 relative z-10 transition-all hover:bg-amber-500/10">
                        <div className="h-10 w-10 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-500 shrink-0">
                            <AlertTriangle className="h-5 w-5" />
                        </div>
                        <div className="flex-1">
                            <h4 className="text-[10px] font-black text-amber-500 uppercase tracking-widest">Alerta Preventiva</h4>
                            <p className="text-[10px] font-bold text-amber-500/60 uppercase leading-snug">Notificar al comité si la caja proyectada a 30 días es {"<"} 120% del umbral.</p>
                        </div>
                        <Switch defaultChecked />
                    </div>
                </div>

                {/* Individual Policies */}
                <div className="space-y-6">
                    <div className="p-8 rounded-[2.5rem] bg-white/[0.01] border border-slate-200 dark:border-white/5 space-y-6">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <Building2 className="h-5 w-5 text-slate-500 dark:text-white/40" />
                                <h4 className="text-xs font-black text-slate-800 dark:text-white uppercase tracking-tight">Umbrales por Empresa</h4>
                            </div>
                            <Button variant="ghost" className="text-[9px] font-black uppercase tracking-widest text-[#C448FA]">Editar Todos</Button>
                        </div>

                        <div className="space-y-3">
                            {[
                                { name: "Lyntra Tech S.L.", threshold: "450k €", risk: "BAJO" },
                                { name: "Lyntra Global S.A.", threshold: "200k €", risk: "BAJO" },
                                { name: "Lyntra Services Spain", threshold: "80k €", risk: "MEDIO" },
                                { name: "Lyntra USA Inc.", threshold: "150k $", risk: "ALTO" },
                            ].map((item, i) => (
                                <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 hover:border-slate-300 dark:border-white/10 transition-all">
                                    <div className="flex flex-col">
                                        <span className="text-[10px] font-black text-slate-800 dark:text-white uppercase tracking-tight">{item.name}</span>
                                        <span className={cn(
                                            "text-[8px] font-black uppercase tracking-widest",
                                            item.risk === "BAJO" ? "text-emerald-500" : item.risk === "MEDIO" ? "text-amber-500" : "text-rose-500"
                                        )}>Riesgo: {item.risk}</span>
                                    </div>
                                    <div className="text-right">
                                        <span className="text-sm font-black text-slate-800 dark:text-white">{item.threshold}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="p-8 rounded-[2.5rem] bg-[#C448FA]/5 border border-[#C448FA]/20 flex items-start gap-4">
                        <Info className="h-6 w-6 text-[#C448FA] shrink-0" />
                        <div className="space-y-2">
                            <h4 className="text-[11px] font-black text-[#C448FA] uppercase tracking-widest">Regla de Coherencia</h4>
                            <p className="text-[11px] font-semibold text-[#C448FA]/60 leading-relaxed uppercase">
                                Los umbrales individuales no pueden superar proporcionalmente al umbral global del holding para evitar bloqueos en cadena.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
