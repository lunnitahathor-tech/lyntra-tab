"use client";

import React, { useEffect, useState } from "react";
import {
    Plus,
    Target,
    Activity,
    Copy,
    Trash2,
    CheckCircle2,
    BarChart3,
    ArrowRight
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useCompany } from "@/contexts/CompanyContext";

type ScenarioRow = {
    id: string;
    label?: string | null;
    name?: string | null;
    is_default?: boolean | null;
    color?: string | null;
    modifiers?: {
        income?: string | number;
        expenses?: string | number;
        delay?: string | number;
        cost?: string | number;
    } | null;
    income_modifier_pct?: number | null;
    expense_modifier_pct?: number | null;
    collection_delay_days?: number | null;
    financing_cost_bps?: number | null;
};

function formatModifier(value: string | number | null | undefined, suffix = "%") {
    if (typeof value === "string" && value.trim()) return value;
    if (typeof value === "number") return `${value > 0 ? "+" : ""}${value}${suffix}`;
    return "0%";
}

export default function CashFlowScenarios() {
    const { activeCompanyId } = useCompany();
    const [scenarios, setScenarios] = useState<ScenarioRow[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadScenarios() {
            if (!activeCompanyId || activeCompanyId === "all") {
                setScenarios([]);
                setLoading(false);
                return;
            }

            setLoading(true);
            try {
                const res = await fetch(`/api/cashflow-config?entity=scenarios&companyId=${activeCompanyId}`);
                const json = await res.json();
                setScenarios(Array.isArray(json?.data) ? json.data : []);
            } catch (error) {
                console.error("[cashflow/scenarios] loadScenarios", error);
                setScenarios([]);
            } finally {
                setLoading(false);
            }
        }

        void loadScenarios();
    }, [activeCompanyId]);

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            <header className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-black uppercase tracking-tighter italic text-slate-800 dark:text-white flex items-center gap-3">
                        Escenarios de Proyección
                        <span className="text-[10px] h-5 px-2 rounded-md bg-blue-500/10 border border-blue-500/20 text-blue-500 flex items-center font-black not-italic tracking-widest whitespace-nowrap">
                            <BarChart3 className="h-3 w-3 mr-1" /> MODELADO ESTRATÉGICO
                        </span>
                    </h2>
                    <p className="text-[10px] font-bold text-slate-500 dark:text-white/40 uppercase tracking-widest">Define variaciones paramétricas para simular estados futuros</p>
                </div>
                <Button disabled className="btn-chic-primary rounded-2xl px-6 disabled:opacity-60">
                    <Plus className="h-4 w-4 mr-2" /> Crear Escenario
                </Button>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {scenarios.length > 0 ? (
                    scenarios.map((scenario) => {
                        const income = scenario.modifiers?.income ?? scenario.income_modifier_pct ?? 0;
                        const expenses = scenario.modifiers?.expenses ?? scenario.expense_modifier_pct ?? 0;
                        const delay = scenario.modifiers?.delay ?? scenario.collection_delay_days ?? 0;
                        const cost = scenario.modifiers?.cost ?? scenario.financing_cost_bps ?? 0;
                        return (
                            <div key={scenario.id} className={cn(
                                "p-8 rounded-[2.5rem] bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 transition-all group hover:border-white/20 relative overflow-hidden flex flex-col justify-between",
                                scenario.is_default && "border-[#C448FA]/40 bg-[#C448FA]/5"
                            )}>
                                {scenario.is_default && (
                                    <div className="absolute top-4 right-4 h-6 px-2 rounded-lg bg-[#C448FA] text-white flex items-center gap-1.5 text-[8px] font-black uppercase tracking-widest">
                                        <CheckCircle2 className="h-3 w-3" /> Default
                                    </div>
                                )}

                                <div className="space-y-6">
                                    <div className="space-y-1">
                                        <span className={cn("text-[10px] font-black uppercase tracking-widest", scenario.color || "text-blue-500")}>Varianza: {formatModifier(income)}</span>
                                        <h3 className="text-lg font-black text-slate-800 dark:text-white uppercase italic tracking-tighter line-clamp-2 leading-tight">{scenario.label || scenario.name || "Escenario sin nombre"}</h3>
                                    </div>

                                    <div className="space-y-3 p-4 rounded-3xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5">
                                        <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest">
                                            <span className="text-slate-500 dark:text-white/20">Ingresos</span>
                                            <span className={cn(String(income).startsWith("-") ? "text-rose-500" : "text-emerald-500")}>{formatModifier(income)}</span>
                                        </div>
                                        <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest">
                                            <span className="text-slate-500 dark:text-white/20">Gastos Var.</span>
                                            <span className="text-slate-800 dark:text-white">{formatModifier(expenses)}</span>
                                        </div>
                                        <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest">
                                            <span className="text-slate-500 dark:text-white/20">Retraso Cobro</span>
                                            <span className="text-amber-500">{typeof delay === "number" ? `${delay}d` : String(delay)}</span>
                                        </div>
                                        <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest">
                                            <span className="text-slate-500 dark:text-white/20">Coste Fin.</span>
                                            <span className="text-rose-500">{typeof cost === "number" ? `${cost} bps` : String(cost)}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 mt-8 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Button variant="ghost" size="sm" disabled className="flex-1 h-9 rounded-xl bg-slate-200 dark:bg-white/10 text-[9px] font-black uppercase tracking-widest text-slate-800 dark:text-white">
                                        <ArrowRight className="h-3 w-3 mr-2" /> Editar
                                    </Button>
                                    <Button variant="ghost" size="icon" disabled className="h-9 w-9 rounded-xl text-slate-500 dark:text-white/40">
                                        <Copy className="h-3.5 w-3.5" />
                                    </Button>
                                    {!scenario.is_default && (
                                        <Button variant="ghost" size="icon" disabled className="h-9 w-9 rounded-xl text-rose-500/40">
                                            <Trash2 className="h-3.5 w-3.5" />
                                        </Button>
                                    )}
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <div className="col-span-full py-32 text-center bg-white/[0.01] border border-dashed border-white/10 rounded-[3rem] opacity-30 flex flex-col items-center gap-6">
                        <Target size={64} strokeWidth={1} className="text-slate-400" />
                        <div className="space-y-2">
                            <h3 className="text-xl font-black uppercase tracking-[0.2em]">{loading ? "Cargando escenarios" : "Sin modelos de proyección"}</h3>
                            <p className="text-[10px] font-bold uppercase tracking-widest italic max-w-sm mx-auto">
                                {loading ? "Consultando escenarios reales de cashflow." : "No hay escenarios reales configurados todavía para la empresa activa."}
                            </p>
                        </div>
                    </div>
                )}
            </div>

            <div className="p-10 rounded-[3rem] bg-white/[0.01] border border-slate-200 dark:border-white/5 flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="flex items-center gap-6">
                    <div className="h-16 w-16 rounded-[2rem] bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                        <Activity className="h-8 w-8 text-blue-400" />
                    </div>
                    <div className="space-y-1">
                        <h4 className="text-2xl font-black text-slate-800 dark:text-white uppercase italic tracking-tighter">Comparador de Parámetros</h4>
                        <p className="text-[10px] font-black text-slate-500 dark:text-white/30 uppercase tracking-[0.25em]">Analizar impacto cruzado de varios escenarios a la vez.</p>
                    </div>
                </div>
                <button disabled className="h-14 px-10 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-slate-800 dark:text-white font-black text-[10px] uppercase tracking-[0.3em] transition-all disabled:opacity-60">
                    Abrir Comparador
                </button>
            </div>
        </div>
    );
}
