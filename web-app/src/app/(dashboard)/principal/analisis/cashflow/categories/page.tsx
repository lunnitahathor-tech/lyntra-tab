"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
    Plus,
    Search,
    Edit3,
    Trash2,
    Tag,
    Layers,
    CheckCircle2,
    XCircle
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCompany } from "@/contexts/CompanyContext";

type GroupRow = { id: string; label?: string | null; name?: string | null };
type CategoryRow = {
    id: string;
    label?: string | null;
    name?: string | null;
    group_id?: string | null;
    affects?: string | null;
    impact_scope?: string | null;
    type?: string | null;
    is_active?: boolean | null;
};
type RuleRow = {
    id: string;
    category_id?: string | null;
    target_category_id?: string | null;
    category_ref?: string | null;
    action_value?: string | null;
};

export default function CashFlowCategories() {
    const { activeCompanyId } = useCompany();
    const [search, setSearch] = useState("");
    const [categories, setCategories] = useState<CategoryRow[]>([]);
    const [groups, setGroups] = useState<GroupRow[]>([]);
    const [rules, setRules] = useState<RuleRow[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadData() {
            if (!activeCompanyId || activeCompanyId === "all") {
                setCategories([]);
                setGroups([]);
                setRules([]);
                setLoading(false);
                return;
            }

            setLoading(true);
            try {
                const [categoriesRes, groupsRes, rulesRes] = await Promise.all([
                    fetch(`/api/cashflow-config?entity=categories&companyId=${activeCompanyId}`),
                    fetch(`/api/cashflow-config?entity=groups&companyId=${activeCompanyId}`),
                    fetch(`/api/cashflow-config?entity=rules&companyId=${activeCompanyId}`)
                ]);

                const [categoriesJson, groupsJson, rulesJson] = await Promise.all([
                    categoriesRes.json(),
                    groupsRes.json(),
                    rulesRes.json()
                ]);

                setCategories(Array.isArray(categoriesJson?.data) ? categoriesJson.data : []);
                setGroups(Array.isArray(groupsJson?.data) ? groupsJson.data : []);
                setRules(Array.isArray(rulesJson?.data) ? rulesJson.data : []);
            } catch (error) {
                console.error("[cashflow/categories] loadData", error);
                setCategories([]);
                setGroups([]);
                setRules([]);
            } finally {
                setLoading(false);
            }
        }

        void loadData();
    }, [activeCompanyId]);

    const groupMap = useMemo(() => new Map(groups.map((group) => [group.id, group.label || group.name || "Sin grupo"])), [groups]);

    const normalized = useMemo(() => {
        return categories
            .map((category) => {
                const label = category.label || category.name || "Sin nombre";
                const group = category.group_id ? (groupMap.get(category.group_id) || "Grupo sin nombre") : (category.type || "Sin grupo");
                const affects = (category.affects || category.impact_scope || category.type || "GENERAL").toUpperCase();
                const rulesCount = rules.filter((rule) =>
                    rule.category_id === category.id ||
                    rule.target_category_id === category.id ||
                    rule.category_ref === category.id ||
                    rule.action_value === category.id
                ).length;

                return {
                    id: category.id,
                    label,
                    group,
                    affects,
                    rulesCount,
                    isActive: category.is_active ?? true
                };
            })
            .filter((category) => category.label.toUpperCase().includes(search.trim().toUpperCase()) || category.group.toUpperCase().includes(search.trim().toUpperCase()));
    }, [categories, groupMap, rules, search]);

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            <header className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-black uppercase tracking-tighter italic text-slate-800 dark:text-white">Directorio de Categorías</h2>
                    <p className="text-[10px] font-bold text-slate-500 dark:text-white/40 uppercase tracking-widest">Gestión detallada de categorías y vinculación a reglas</p>
                </div>
                <Button disabled className="btn-chic-primary rounded-2xl px-6 disabled:opacity-60">
                    <Plus className="h-4 w-4 mr-2" /> Nueva Categoría
                </Button>
            </header>

            <div className="rounded-[2.5rem] bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 overflow-hidden shadow-2xl backdrop-blur-md">
                <div className="p-6 border-b border-slate-200 dark:border-white/5 flex flex-col md:flex-row gap-4 items-center justify-between">
                    <div className="relative w-full md:w-96">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 dark:text-white/20" />
                        <Input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="BUSCAR CATEGORÍA..."
                            className="pl-12 h-11 rounded-xl bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/5 text-[10px] font-black uppercase tracking-widest focus:border-[#C448FA]/50"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-slate-200 dark:border-white/5 bg-white/[0.01]">
                                <th className="px-8 py-5 text-[10px] font-black text-slate-500 dark:text-white/20 uppercase tracking-[0.2em]">Categoría</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-500 dark:text-white/20 uppercase tracking-[0.2em]">Grupo Principal</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-500 dark:text-white/20 uppercase tracking-[0.2em]">Impacto</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-500 dark:text-white/20 uppercase tracking-[0.2em]">Reglas Vinculadas</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-500 dark:text-white/20 uppercase tracking-[0.2em]">Estado</th>
                                <th className="px-8 py-5 text-right"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/[0.03]">
                            {normalized.length > 0 ? (
                                normalized.map((category) => (
                                    <tr key={category.id} className="group hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors">
                                        <td className="px-8 py-5">
                                            <div className="flex items-center gap-3">
                                                <div className="h-8 w-8 rounded-lg bg-slate-100 dark:bg-white/5 flex items-center justify-center text-[#C448FA]">
                                                    <Tag className="h-4 w-4" />
                                                </div>
                                                <span className="text-[10px] font-black text-slate-800 dark:text-white uppercase tracking-tight">{category.label}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <span className="text-[10px] font-bold text-slate-500 dark:text-white/40 uppercase tracking-widest">{category.group}</span>
                                        </td>
                                        <td className="px-8 py-5">
                                            <span className={cn(
                                                "text-[8px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded-md",
                                                category.affects.includes("INCOME") || category.affects.includes("BOTH") ? "bg-emerald-500/10 text-emerald-500" :
                                                    category.affects.includes("EXPENSE") || category.affects.includes("OUTFLOW") ? "bg-amber-500/10 text-amber-500" :
                                                        "bg-blue-500/10 text-blue-500"
                                            )}>
                                                {category.affects}
                                            </span>
                                        </td>
                                        <td className="px-8 py-5">
                                            <div className="flex items-center gap-2">
                                                <Layers className="h-3 w-3 text-slate-500 dark:text-white/20" />
                                                <span className="text-[10px] font-bold text-slate-700 dark:text-white/60">{category.rulesCount} reglas</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            {category.isActive ? (
                                                <div className="flex items-center gap-1.5 text-emerald-500 text-[8px] font-black uppercase">
                                                    <CheckCircle2 className="h-3 w-3" /> Activo
                                                </div>
                                            ) : (
                                                <div className="flex items-center gap-1.5 text-slate-500 dark:text-white/20 text-[8px] font-black uppercase">
                                                    <XCircle className="h-3 w-3" /> Inactivo
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-8 py-5 text-right">
                                            <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <Button variant="ghost" size="icon" disabled className="h-8 w-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5">
                                                    <Edit3 className="h-4 w-4 text-slate-500 dark:text-white/40" />
                                                </Button>
                                                <Button variant="ghost" size="icon" disabled className="h-8 w-8 rounded-lg text-rose-500/40">
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={6} className="px-8 py-32 text-center text-slate-400">
                                        <div className="flex flex-col items-center gap-4 opacity-40">
                                            <Tag size={64} strokeWidth={1} />
                                            <h3 className="text-lg font-black uppercase tracking-[0.3em]">{loading ? "Cargando categorías" : "Sin categorías definidas"}</h3>
                                            <p className="text-[10px] font-bold uppercase tracking-widest max-w-sm mx-auto leading-relaxed italic">
                                                {loading ? "Consultando la configuración real de cashflow." : "No hay categorías reales configuradas todavía para la empresa activa."}
                                            </p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
