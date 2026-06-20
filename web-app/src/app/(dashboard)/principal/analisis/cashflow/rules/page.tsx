"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
    Plus,
    AlertCircle,
    Search,
    Play,
    Shield,
    CheckCircle2,
    ArrowRight,
    Zap
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCompany } from "@/contexts/CompanyContext";

type RuleRow = {
    id: string;
    label?: string | null;
    name?: string | null;
    summary?: string | null;
    description?: string | null;
    scope?: string | null;
    priority?: number | null;
    is_active?: boolean | null;
    logic_operator?: string | null;
    trigger_type?: string | null;
};

export default function CashFlowRules() {
    const { activeCompanyId } = useCompany();
    const [rules, setRules] = useState<RuleRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    useEffect(() => {
        async function loadRules() {
            if (!activeCompanyId || activeCompanyId === "all") {
                setRules([]);
                setLoading(false);
                return;
            }

            setLoading(true);
            try {
                const res = await fetch(`/api/cashflow-config?entity=rules&companyId=${activeCompanyId}`);
                const json = await res.json();
                setRules(Array.isArray(json?.data) ? json.data : []);
            } catch (error) {
                console.error("[cashflow/rules] loadRules", error);
                setRules([]);
            } finally {
                setLoading(false);
            }
        }

        void loadRules();
    }, [activeCompanyId]);

    const filteredRules = useMemo(() => {
        return rules.filter((rule) => {
            const label = `${rule.label || rule.name || ""} ${rule.summary || rule.description || ""}`.toUpperCase();
            return !search.trim() || label.includes(search.trim().toUpperCase());
        });
    }, [rules, search]);

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            <header className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-black uppercase tracking-tighter italic text-slate-800 dark:text-white flex items-center gap-3">
                        Reglas de Clasificación
                        <span className="text-[10px] h-5 px-2 rounded-md bg-[#C448FA]/10 border border-[#C448FA]/20 text-[#C448FA] flex items-center font-black not-italic tracking-widest">
                            <Zap className="h-3 w-3 mr-1" /> MOTOR ACTIVO
                        </span>
                    </h2>
                    <p className="text-[10px] font-bold text-slate-500 dark:text-white/40 uppercase tracking-widest">Asignación automática de categorías basada en metadatos</p>
                </div>
                <div className="flex gap-2">
                    <Button variant="ghost" className="rounded-2xl border border-slate-200 dark:border-white/5 hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 text-[10px] font-black uppercase tracking-widest text-slate-700 dark:text-white/60">
                        <AlertCircle className="h-4 w-4 mr-2" /> Ver Colisiones
                    </Button>
                    <Button disabled className="btn-chic-primary rounded-2xl px-6 disabled:opacity-60">
                        <Plus className="h-4 w-4 mr-2" /> Crear Regla
                    </Button>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-4">
                    <div className="flex gap-2 mb-6">
                        <div className="relative flex-1">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 dark:text-white/20" />
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="BUSCAR POR NOMBRE O CRITERIO..."
                                className="pl-12 h-12 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border-slate-200 dark:border-white/5 text-[10px] font-black uppercase tracking-widest focus:border-[#C448FA]/50 focus:ring-0 transition-all placeholder:text-slate-500 dark:placeholder:text-white/10"
                            />
                        </div>
                    </div>

                    <div className="space-y-3">
                        {filteredRules.length > 0 ? (
                            filteredRules.map((rule) => (
                                <div key={rule.id} className="p-6 rounded-[2rem] bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 hover:border-[#C448FA]/20 transition-all group relative overflow-hidden">
                                    {rule.is_active === false && (
                                        <div className="absolute inset-0 bg-white dark:bg-black/60 backdrop-blur-[2px] z-10 flex items-center justify-center">
                                            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 dark:text-white/40">Inactivo</span>
                                        </div>
                                    )}
                                    <div className="flex items-center justify-between relative z-20">
                                        <div className="flex items-center gap-6">
                                            <div className="flex flex-col items-center justify-center h-12 w-12 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 font-black text-slate-500 dark:text-white/40">
                                                <span className="text-[8px] uppercase">PRIO</span>
                                                <span className="text-lg leading-none">{rule.priority || 0}</span>
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2 mb-1">
                                                    <h4 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-tight">{rule.label || rule.name || "Regla sin nombre"}</h4>
                                                    <span className={cn(
                                                        "text-[8px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded-md",
                                                        (rule.scope || "").toUpperCase() === "GLOBAL" ? "bg-violet-500/10 text-violet-500" :
                                                            (rule.scope || "").toUpperCase() === "HOLDING" ? "bg-blue-500/10 text-blue-500" :
                                                                "bg-amber-500/10 text-amber-500"
                                                    )}>
                                                        {(rule.scope || "COMPANY").toUpperCase()}
                                                    </span>
                                                </div>
                                                <p className="text-[10px] font-medium text-slate-500 dark:text-white/30 font-mono tracking-tight">{rule.summary || rule.description || rule.logic_operator || rule.trigger_type || "Sin resumen operativo"}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Button variant="ghost" size="icon" disabled className="h-10 w-10 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5">
                                                <ArrowRight className="h-4 w-4 text-slate-500 dark:text-white/40" />
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="py-24 text-center bg-white/[0.01] border border-dashed border-white/10 rounded-[2.5rem] opacity-30">
                                <Zap size={48} strokeWidth={1} className="mx-auto mb-4 text-slate-400" />
                                <h3 className="text-sm font-black uppercase tracking-[0.2em]">{loading ? "Cargando reglas" : "Motor sin reglas"}</h3>
                                <p className="text-[9px] font-bold uppercase tracking-widest mt-2 italic">{loading ? "Consultando reglas reales de clasificación." : "No hay reglas reales definidas todavía para la empresa activa."}</p>
                            </div>
                        )}
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="p-8 rounded-[2.5rem] bg-foreground border border-slate-300 dark:border-white/10 shadow-2xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-8 opacity-10">
                            <Play className="h-24 w-24 text-slate-800 dark:text-white" />
                        </div>
                        <h3 className="text-xl font-black text-background uppercase italic tracking-tighter mb-2 relative z-10">Simulador de Reglas</h3>
                        <p className="text-[10px] font-bold text-background/40 uppercase tracking-widest mb-8 relative z-10">Prueba tu lógica antes de desplegar</p>

                        <div className="space-y-4 relative z-10">
                            <div className="space-y-1">
                                <label className="text-[9px] font-black uppercase tracking-widest text-background/60 ml-2">Concepto Bancario</label>
                                <Input placeholder="EJ: NOMINA MARZO 2024" className="h-11 rounded-xl bg-background/5 border-background/10 text-background text-[10px] font-black placeholder:text-background/20" />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[9px] font-black uppercase tracking-widest text-background/60 ml-2">IBAN Contraparte</label>
                                <Input placeholder="ES12 3456 ..." className="h-11 rounded-xl bg-background/5 border-background/10 text-background text-[10px] font-black placeholder:text-background/20" />
                            </div>

                            <Button disabled className="w-full h-12 rounded-xl bg-background text-foreground font-black text-[10px] uppercase tracking-widest mt-4 disabled:opacity-70">
                                <Play className="h-3 w-3 mr-2 fill-current" /> Ejecutar Validación
                            </Button>
                        </div>

                        <div className="mt-8 pt-8 border-t border-background/10">
                            <div className="flex items-center gap-3 text-background/40">
                                <div className="h-8 w-8 rounded-lg bg-background/5 flex items-center justify-center">
                                    <CheckCircle2 className="h-4 w-4" />
                                </div>
                                <div>
                                    <span className="text-[9px] font-black uppercase tracking-widest">Resultado esperado</span>
                                    <p className="text-[10px] font-bold text-background opacity-60">El simulador todavía no está conectado a ejecución real.</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="p-6 rounded-[2rem] bg-white/[0.01] border border-slate-200 dark:border-white/5">
                        <div className="flex items-center gap-3 mb-4">
                            <Shield className="h-4 w-4 text-emerald-400" />
                            <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-800 dark:text-white">Prioridad de Capas</h4>
                        </div>
                        <div className="space-y-2">
                            <div className="flex items-center justify-between text-[10px] p-2 bg-slate-100 dark:bg-white/5 rounded-lg border border-slate-200 dark:border-white/5">
                                <span className="text-slate-500 dark:text-white/40 uppercase font-black">1. Empresa</span>
                                <span className="text-emerald-400 font-black">MÁXIMA</span>
                            </div>
                            <div className="flex items-center justify-between text-[10px] p-2">
                                <span className="text-slate-500 dark:text-white/20 uppercase font-black">2. Holding</span>
                                <span className="text-slate-500 dark:text-white/20 font-black">MEDIA</span>
                            </div>
                            <div className="flex items-center justify-between text-[10px] p-2">
                                <span className="text-slate-500 dark:text-white/20 uppercase font-black">3. Global</span>
                                <span className="text-slate-500 dark:text-white/10 font-black">BAJA</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
