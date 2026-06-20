"use client";

import React, { useState } from "react";
import {
    Globe,
    RefreshCw,
    Combine,
    ShieldAlert,
    Coins,
    Save,
    Info,
    ArrowLeftRight,
    Users
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

export default function CashFlowConsolidation() {
    return (
        <div className="space-y-8 animate-in fade-in duration-700 max-w-5xl">
            <header className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-black uppercase tracking-tighter italic text-slate-800 dark:text-white flex items-center gap-3">
                        Consolidación Multiempresa
                        <span className="text-[10px] h-5 px-2 rounded-md bg-blue-500/10 border border-blue-500/20 text-blue-500 flex items-center font-black not-italic tracking-widest whitespace-nowrap">
                            <Combine className="h-3 w-3 mr-1" /> HOLDING VIEW
                        </span>
                    </h2>
                    <p className="text-[10px] font-bold text-slate-500 dark:text-white/40 uppercase tracking-widest">Configura las reglas de agregación y eliminación inter-compañía</p>
                </div>
                <Button className="btn-chic-primary rounded-2xl px-6">
                    <Save className="h-4 w-4 mr-2" /> Guardar Configuración
                </Button>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Currency & FX */}
                <div className="p-8 rounded-[2.5rem] bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 space-y-8">
                    <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-2xl bg-[#C448FA]/10 border border-[#C448FA]/20 flex items-center justify-center text-[#C448FA]">
                            <Coins className="h-6 w-6" />
                        </div>
                        <h3 className="text-lg font-black text-slate-800 dark:text-white uppercase italic tracking-tighter">Moneda & Cambio</h3>
                    </div>

                    <div className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-white/40 ml-2">Moneda Base de Consolidación</label>
                            <Select defaultValue="EUR">
                                <SelectTrigger className="h-14 rounded-2xl bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 text-slate-800 dark:text-white font-black">
                                    <SelectValue placeholder="Seleccionar moneda" />
                                </SelectTrigger>
                                <SelectContent className="bg-white dark:bg-[#1A1A1A] border-slate-300 dark:border-white/10 text-white">
                                    <SelectItem value="EUR">EURO (EUR)</SelectItem>
                                    <SelectItem value="USD">DOLLAR (USD)</SelectItem>
                                    <SelectItem value="GBP">POUND (GBP)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="flex items-center justify-between p-6 rounded-3xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5">
                            <div className="space-y-1">
                                <h4 className="text-[10px] font-black text-slate-800 dark:text-white uppercase tracking-widest">Tipo de Cambio Automático</h4>
                                <p className="text-[10px] font-bold text-slate-500 dark:text-white/20 uppercase">Usar tasas de ECB actualizadas diariamente</p>
                            </div>
                            <Switch defaultChecked />
                        </div>
                    </div>
                </div>

                {/* Internal Flow Rules */}
                <div className="p-8 rounded-[2.5rem] bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 space-y-8">
                    <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-500">
                            <Combine className="h-6 w-6" />
                        </div>
                        <h3 className="text-lg font-black text-slate-800 dark:text-white uppercase italic tracking-tighter">Eliminación Inter-Grupo</h3>
                    </div>

                    <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 hover:border-emerald-500/20 transition-all">
                            <div className="flex items-center gap-4">
                                <ArrowLeftRight className="h-4 w-4 text-emerald-500" />
                                <div>
                                    <h4 className="text-[10px] font-black text-slate-800 dark:text-white uppercase tracking-widest">Eliminar Traspasos Internos</h4>
                                    <p className="text-[10px] font-bold text-slate-500 dark:text-white/20 uppercase">Eliminar flujos entre cuentas del holding</p>
                                </div>
                            </div>
                            <Switch defaultChecked />
                        </div>

                        <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 hover:border-emerald-500/20 transition-all">
                            <div className="flex items-center gap-4">
                                <Users className="h-4 w-4 text-blue-400" />
                                <div>
                                    <h4 className="text-[10px] font-black text-slate-800 dark:text-white uppercase tracking-widest">Préstamos Participativos</h4>
                                    <p className="text-[10px] font-bold text-slate-500 dark:text-white/20 uppercase">Consolidar intereses como flujo operativo</p>
                                </div>
                            </div>
                            <Switch />
                        </div>

                        <div className="mt-4 p-6 rounded-2xl bg-rose-500/5 border border-rose-500/10 flex items-start gap-3">
                            <ShieldAlert className="h-5 w-5 text-rose-500 shrink-0" />
                            <p className="text-[10px] font-bold text-rose-500/60 leading-relaxed uppercase">
                                La eliminación automática requiere que ambas empresas tengan configuradas reglas de contraparte compatibles.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
