"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Plus, Settings2, Trash2, Edit2, Play,
    ArrowRight, Info, Zap, Globe, Building2,
    Search, Filter, ChevronDown, CheckCircle2,
    AlertCircle, Sparkles, FilterIcon
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useCompany } from "@/contexts/CompanyContext";

type RuleRow = {
    id: string;
    name: string;
    trigger: string;
    action: string;
    priority: number;
    scope: string;
    active: boolean;
};

export default function RulesConfig() {
    const { activeCompanyId } = useCompany();
    const [rules, setRules] = useState<RuleRow[]>([]);
    const [selectedRule, setSelectedRule] = useState<RuleRow | null>(null);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);

    const companyId = activeCompanyId && activeCompanyId !== "all" ? activeCompanyId : "";

    const filteredRules = useMemo(() => {
        const query = search.toLowerCase();
        return rules.filter((rule) =>
            rule.name.toLowerCase().includes(query) ||
            rule.trigger.toLowerCase().includes(query) ||
            rule.action.toLowerCase().includes(query)
        );
    }, [rules, search]);

    useEffect(() => {
        async function fetchRules() {
            try {
                setLoading(true);
                const url = companyId ? `/api/banks/rules?companyId=${companyId}` : "/api/banks/rules";
                const response = await fetch(url, { cache: "no-store" });
                const payload = await response.json();

                if (!response.ok || !payload.success) {
                    throw new Error(payload?.error || "No se pudo cargar el motor de reglas.");
                }

                const normalized = (payload.data || []).map((rule: any) => ({
                    id: rule.id,
                    name: rule.name || rule.rule_name || "Regla",
                    trigger: rule.trigger || rule.trigger_type || "TRIGGER",
                    action: rule.action || rule.action_type || "ACTION",
                    priority: Number(rule.priority || 1),
                    scope: rule.scope || (companyId ? "Empresa" : "Global"),
                    active: Boolean(rule.active ?? rule.is_active ?? true),
                }));

                setRules(normalized);
                setSelectedRule((current) => normalized.find((item: RuleRow) => item.id === current?.id) || normalized[0] || null);
            } catch {
                setRules([]);
                setSelectedRule(null);
            } finally {
                setLoading(false);
            }
        }

        void fetchRules();
    }, [companyId]);

    return (
        <div className="space-y-8 pb-32">

            {/* Rules Header */}
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/5 py-4">
                <div className="flex items-start gap-4">
                    <div className="p-3 rounded-2xl bg-[#C448FA]/10 border border-[#C448FA]/20 text-[#C448FA] shadow-lg shadow-sm dark:shadow-[#C448FA]/10">
                        <Settings2 size={24} />
                    </div>
                    <div>
                        <h2 className="text-xl font-black text-slate-800 dark:text-white uppercase tracking-tighter">Motor de Reglas Automáticas</h2>
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mt-1">Automatización operativa y clasificación inteligente</p>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <button className="flex items-center gap-3 px-8 py-4 rounded-2xl bg-[#C448FA] hover:bg-[#b040e0] text-white text-[11px] font-black uppercase tracking-[0.2em] transition-all shadow-xl shadow-sm dark:shadow-[#C448FA]/20 active:scale-95">
                        <Plus size={18} /> Crear Nueva Regla
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-12 gap-8">

                {/* Rules List (Left 5 cols) */}
                <div className="col-span-5 space-y-4">
                    <div className="relative group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-[#C448FA] transition-colors" size={16} />
                        <input
                            placeholder="Buscar en el motor..."
                            value={search} onChange={e => setSearch(e.target.value)}
                            className="bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-2xl pl-12 pr-4 py-3 text-xs font-bold text-slate-800 dark:text-white placeholder-slate-600 outline-none focus:border-[#C448FA]/50 transition-all w-full"
                        />
                    </div>

                    <div className="space-y-3">
                        {loading ? (
                            <div className="py-20 text-center bg-white/[0.02] border border-white/5 rounded-[2rem] opacity-60">
                                <p className="text-[10px] font-black uppercase tracking-[0.2em] italic">Cargando reglas...</p>
                            </div>
                        ) : filteredRules.length > 0 ? (
                            filteredRules.map((rule) => (
                                <motion.button
                                    key={rule.id}
                                    onClick={() => setSelectedRule(rule)}
                                    whileHover={{ scale: 1.01 }}
                                    className={cn(
                                        "w-full text-left p-6 rounded-[2rem] border transition-all relative overflow-hidden",
                                        selectedRule?.id === rule.id
                                            ? "bg-slate-100 dark:bg-white/5 border-[#C448FA]/40 shadow-2xl shadow-sm dark:shadow-[#C448FA]/10"
                                            : "bg-slate-50 dark:bg-white/[0.02] border-slate-200 dark:border-white/5 hover:border-white/20"
                                    )}
                                >
                                    <div className="flex items-start justify-between mb-3">
                                        <div className="flex items-center gap-3">
                                            <div className={cn(
                                                "w-2 h-2 rounded-full",
                                                rule.active ? "bg-emerald-500 shadow-sm dark:shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "bg-slate-600"
                                            )} />
                                            <span className="text-sm font-black text-slate-800 dark:text-white">{rule.name}</span>
                                        </div>
                                        <span className="text-[10px] font-black uppercase tracking-widest text-[#C448FA] bg-[#C448FA]/10 px-2 py-0.5 rounded border border-[#C448FA]/20">P{rule.priority}</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                                        <Zap size={10} className="text-[#C448FA]" /> {rule.trigger}
                                    </div>
                                    <div className="flex items-center gap-2 mt-2 text-[10px] font-bold text-slate-500 dark:text-white/70 uppercase tracking-widest">
                                        <ArrowRight size={10} className="text-emerald-400" /> {rule.action}
                                    </div>
                                    {selectedRule?.id === rule.id && <div className="absolute right-0 top-0 h-full w-1 bg-[#C448FA]" />}
                                </motion.button>
                            ))
                        ) : (
                            <div className="py-20 text-center bg-white/[0.02] border border-white/5 rounded-[2rem] opacity-40">
                                <Sparkles size={40} strokeWidth={1} className="mx-auto mb-4 text-slate-400" />
                                <p className="text-[10px] font-black uppercase tracking-[0.2em] italic">Sin reglas automatizadas</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Rule Builder (Right 7 cols) */}
                <div className="col-span-7">
                    <AnimatePresence mode="wait">
                        {selectedRule ? (
                            <motion.div
                                key={selectedRule.id}
                                initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }}
                                className="bg-white/[0.03] border border-slate-300 dark:border-white/10 rounded-[2.5rem] p-10 backdrop-blur-3xl shadow-2xl flex flex-col h-full"
                            >
                                <div className="flex items-center justify-between mb-10">
                                    <div className="flex items-center gap-4">
                                        <div className="p-3 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-slate-800 dark:text-white">
                                            <Edit2 size={24} />
                                        </div>
                                        <div>
                                            <h3 className="text-2xl font-black text-slate-800 dark:text-white uppercase tracking-tighter leading-none">{selectedRule.name}</h3>
                                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mt-2">Motor de Lógica ID: {selectedRule.id}</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-3">
                                        <button className="p-4 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-slate-500 hover:text-slate-800 dark:text-white transition-all"><Trash2 size={20} /></button>
                                        <button className="p-4 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-slate-500 hover:text-slate-800 dark:text-white transition-all"><Play size={20} /></button>
                                    </div>
                                </div>

                                <div className="space-y-12">
                                    {/* IF SECTION */}
                                    <div className="relative">
                                        <h4 className="text-xs font-black uppercase tracking-[0.2em] text-[#C448FA] mb-6 flex items-center gap-3">
                                            <FilterIcon size={16} /> SI (Trigger)
                                        </h4>
                                        <div className="p-6 rounded-3xl bg-white dark:bg-black border-2 border-dashed border-slate-300 dark:border-white/10 space-y-4">
                                            <div className="flex items-center gap-4">
                                                <select className="flex-1 bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-xl px-4 py-3 text-xs font-bold text-slate-800 dark:text-white outline-none appearance-none cursor-pointer hover:border-[#C448FA]/50 transition-all uppercase tracking-widest leading-none">
                                                    <option>Descripción de Operación</option>
                                                    <option>IBAN de Contraparte</option>
                                                    <option>Importe Mayor que</option>
                                                    <option>Importe Menor que</option>
                                                    <option>Recurrencia Estimada</option>
                                                </select>
                                                <select className="w-40 bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-xl px-4 py-3 text-xs font-bold text-slate-800 dark:text-white outline-none appearance-none cursor-pointer hover:border-[#C448FA]/50 transition-all uppercase tracking-widest leading-none">
                                                    <option>CONTIENE</option>
                                                    <option>EMPIEZA POR</option>
                                                    <option>ES IGUAL A</option>
                                                    <option>REGEX MATCH</option>
                                                </select>
                                            </div>
                                            <input defaultValue="NOMINA" className="w-full bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-xl px-5 py-4 text-sm font-bold text-slate-800 dark:text-white outline-none focus:border-[#C448FA]/50 transition-all font-mono" />
                                        </div>
                                        <div className="absolute left-1/2 -bottom-9 -translate-x-1/2 w-6 h-6 rounded-full bg-[#C448FA] flex items-center justify-center text-white shadow-lg shadow-sm dark:shadow-[#C448FA]/30 z-10">
                                            <ChevronDown size={14} />
                                        </div>
                                    </div>

                                    {/* THEN SECTION */}
                                    <div className="relative">
                                        <h4 className="text-xs font-black uppercase tracking-[0.2em] text-emerald-400 mb-6 flex items-center gap-3">
                                            <ArrowRight size={16} /> ENTONCES (Action)
                                        </h4>
                                        <div className="p-6 rounded-3xl bg-white dark:bg-black border-2 border-dashed border-slate-300 dark:border-white/10 space-y-4">
                                            <div className="flex items-center gap-4">
                                                <select className="flex-1 bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-xl px-4 py-3 text-xs font-bold text-slate-800 dark:text-white outline-none appearance-none cursor-pointer hover:border-emerald-500/50 transition-all uppercase tracking-widest leading-none">
                                                    <option>Asignar Categoría</option>
                                                    <option>Etiquetar como</option>
                                                    <option>Generar Alerta de Nivel</option>
                                                    <option>Marcar como Traspaso Interno</option>
                                                </select>
                                                <div className="w-1 h-8 bg-emerald-500/20 rounded-full" />
                                                <input defaultValue="Gastos de Personal" className="flex-1 bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-xl px-5 py-3 text-xs font-bold text-slate-800 dark:text-white outline-none focus:border-emerald-500/50 transition-all" />
                                            </div>
                                        </div>
                                    </div>

                                    {/* PRIORITIES & SCOPE */}
                                    <div className="grid grid-cols-2 gap-6 pt-8 border-t border-slate-200 dark:border-white/5">
                                        <div>
                                            <label className="text-[9px] font-black uppercase tracking-widest text-slate-500 block mb-3">Nivel de Prioridad (Motor)</label>
                                            <div className="flex gap-2">
                                                {[1, 2, 3, 4].map((p) => (
                                                    <button key={p} className={cn(
                                                        "flex-1 py-3 rounded-xl border font-black text-[11px] transition-all",
                                                        selectedRule.priority === p
                                                            ? "bg-[#C448FA]/10 border-[#C448FA] text-[#C448FA]"
                                                            : "bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 text-slate-500 hover:text-white"
                                                    )}>P{p}</button>
                                                ))}
                                            </div>
                                        </div>
                                        <div>
                                            <label className="text-[9px] font-black uppercase tracking-widest text-slate-500 block mb-3">Alcance de Aplicación (Scope)</label>
                                            <div className="flex gap-2">
                                                {["Global", "Holding", "Empresa"].map((s) => (
                                                    <button key={s} className={cn(
                                                        "flex-1 py-3 rounded-xl border font-black text-[11px] uppercase tracking-tighter transition-all",
                                                        selectedRule.scope === s
                                                            ? "bg-blue-500/10 border-blue-500 text-blue-400"
                                                            : "bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 text-slate-500 hover:text-white"
                                                    )}>{s}</button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <button className="w-full py-5 mt-12 mb-4 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-[11px] font-black uppercase tracking-[0.2em] text-slate-500 dark:text-white/70 hover:text-slate-800 dark:text-white hover:bg-slate-200 dark:bg-white/10 transition-all flex items-center justify-center gap-3">
                                    <Sparkles size={16} className="text-[#C448FA]" /> Ejecutar Validación de Lógica
                                </button>
                            </motion.div>
                        ) : (
                            <div className="h-full bg-slate-50 dark:bg-white/[0.02] border-2 border-dashed border-slate-200 dark:border-white/5 rounded-[2.5rem] flex flex-col items-center justify-center text-center p-12 opacity-50">
                                <Settings2 size={48} className="text-slate-700 mb-6" />
                                <h3 className="text-xl font-black text-slate-800 dark:text-white uppercase tracking-tighter">Editor de Reglas Master</h3>
                                <p className="text-xs font-medium text-slate-500 mt-2 leading-relaxed">Selecciona una regla del listado lateral para <br />editar su estructura lógica IF/THEN.</p>
                            </div>
                        )}
                    </AnimatePresence>
                </div>

            </div>

        </div>
    );
}
