"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion, Reorder } from "framer-motion";
import {
    Plus,
    GripVertical,
    Trash2,
    Eye,
    Settings2,
    ChevronDown,
    ChevronRight,
    CircleDashed
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useCompany } from "@/contexts/CompanyContext";

type GroupRow = {
    id: string;
    label?: string | null;
    name?: string | null;
    type?: string | null;
};

type CategoryRow = {
    id: string;
    label?: string | null;
    name?: string | null;
    group_id?: string | null;
    affects?: string | null;
    impact_scope?: string | null;
    type?: string | null;
};

export default function CashFlowStructure() {
    const { activeCompanyId } = useCompany();
    const [groups, setGroups] = useState<GroupRow[]>([]);
    const [categories, setCategories] = useState<CategoryRow[]>([]);
    const [expandedGroups, setExpandedGroups] = useState<string[]>([]);

    useEffect(() => {
        async function loadData() {
            if (!activeCompanyId || activeCompanyId === "all") {
                setGroups([]);
                setCategories([]);
                return;
            }

            try {
                const [groupsRes, categoriesRes] = await Promise.all([
                    fetch(`/api/cashflow-config?entity=groups&companyId=${activeCompanyId}`),
                    fetch(`/api/cashflow-config?entity=categories&companyId=${activeCompanyId}`)
                ]);

                const [groupsJson, categoriesJson] = await Promise.all([groupsRes.json(), categoriesRes.json()]);
                const rawGroups = Array.isArray(groupsJson?.data) ? groupsJson.data : [];
                const rawCategories = Array.isArray(categoriesJson?.data) ? categoriesJson.data : [];

                const derivedGroups = rawGroups.length > 0 ? rawGroups : Array.from(
                    new Map(
                        rawCategories
                            .filter((item: CategoryRow) => item.group_id || item.type)
                            .map((item: CategoryRow) => [
                                item.group_id || item.type || item.id,
                                {
                                    id: item.group_id || item.type || item.id,
                                    label: item.type || "Grupo",
                                    type: item.type || "GENERAL"
                                }
                            ])
                    ).values()
                );

                setGroups(derivedGroups);
                setCategories(rawCategories);
                setExpandedGroups(derivedGroups.slice(0, 1).map((group: GroupRow) => group.id));
            } catch (error) {
                console.error("[cashflow/structure] loadData", error);
                setGroups([]);
                setCategories([]);
            }
        }

        void loadData();
    }, [activeCompanyId]);

    const categoriesByGroup = useMemo(() => {
        return groups.reduce<Record<string, CategoryRow[]>>((acc, group) => {
            acc[group.id] = categories.filter((category) => (category.group_id || category.type) === group.id);
            return acc;
        }, {});
    }, [groups, categories]);

    const toggleGroup = (id: string) => {
        setExpandedGroups((prev) => prev.includes(id) ? prev.filter((groupId) => groupId !== id) : [...prev, id]);
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            <header className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-black uppercase tracking-tighter italic text-slate-800 dark:text-white">Estructura Base</h2>
                    <p className="text-[10px] font-bold text-slate-500 dark:text-white/40 uppercase tracking-widest">Define el esqueleto jerárquico de tu flujo de caja</p>
                </div>
                <Button disabled className="btn-chic-primary rounded-2xl px-6 disabled:opacity-60">
                    <Plus className="h-4 w-4 mr-2" /> Nueva Categoría
                </Button>
            </header>

            <div className="grid grid-cols-1 gap-4">
                {groups.length > 0 ? (
                    <Reorder.Group axis="y" values={groups} onReorder={setGroups} className="space-y-4">
                        {groups.map((group) => {
                            const groupCategories = categoriesByGroup[group.id] || [];
                            const groupType = (group.type || group.label || "GENERAL").toUpperCase();
                            return (
                                <Reorder.Item key={group.id} value={group} className="group">
                                    <div className="rounded-[2rem] bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 overflow-hidden transition-all duration-300 hover:border-[#C448FA]/20 shadow-2xl backdrop-blur-md">
                                        <div className="p-6 flex items-center justify-between cursor-pointer" onClick={() => toggleGroup(group.id)}>
                                            <div className="flex items-center gap-4">
                                                <div className="p-2 cursor-grab active:cursor-grabbing text-slate-500 dark:text-white/20 hover:text-slate-500 dark:hover:text-white/40 transition-colors">
                                                    <GripVertical className="h-4 w-4" />
                                                </div>
                                                <div className={cn(
                                                    "h-10 w-10 rounded-2xl flex items-center justify-center border",
                                                    groupType.includes("INCOME") ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500" :
                                                        groupType.includes("EXPENSE") ? "bg-rose-500/10 border-rose-500/20 text-rose-500" :
                                                            groupType.includes("INV") ? "bg-amber-500/10 border-amber-500/20 text-amber-500" :
                                                                "bg-violet-500/10 border-violet-500/20 text-violet-500"
                                                )}>
                                                    <Settings2 className="h-5 w-5" />
                                                </div>
                                                <div>
                                                    <span className="text-[10px] font-black uppercase tracking-widest text-[#C448FA]">{groupType}</span>
                                                    <h3 className="text-lg font-black text-slate-800 dark:text-white uppercase italic tracking-tighter">{group.label || group.name || "Grupo sin nombre"}</h3>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-4">
                                                <div className="flex flex-col items-end">
                                                    <span className="text-[10px] font-black text-slate-500 dark:text-white/20 uppercase tracking-widest">Categorías</span>
                                                    <span className="text-sm font-black text-slate-800 dark:text-white">{groupCategories.length}</span>
                                                </div>
                                                {expandedGroups.includes(group.id) ? <ChevronDown className="h-5 w-5 text-slate-500 dark:text-white/20" /> : <ChevronRight className="h-5 w-5 text-slate-500 dark:text-white/20" />}
                                            </div>
                                        </div>

                                        {expandedGroups.includes(group.id) && (
                                            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} className="border-t border-slate-200 dark:border-white/5 bg-white/[0.01]">
                                                <div className="p-6 space-y-2">
                                                    {groupCategories.map((category) => {
                                                        const impact = (category.affects || category.impact_scope || category.type || "GENERAL").toUpperCase();
                                                        return (
                                                            <div key={category.id} className="group/item flex items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 hover:border-slate-300 dark:hover:border-white/10 transition-all">
                                                                <div className="flex items-center gap-4">
                                                                    <GripVertical className="h-3 w-3 text-slate-500 dark:text-white/10 cursor-grab" />
                                                                    <div className="flex flex-col">
                                                                        <span className="text-xs font-black text-slate-700 dark:text-white/80 uppercase tracking-wide">{category.label || category.name || "Categoría sin nombre"}</span>
                                                                        <div className="flex items-center gap-2">
                                                                            <span className={cn(
                                                                                "text-[8px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded-md",
                                                                                impact.includes("INCOME") ? "bg-emerald-500/10 text-emerald-500" :
                                                                                    impact.includes("EXPENSE") ? "bg-amber-500/10 text-amber-500" :
                                                                                        "bg-blue-500/10 text-blue-500"
                                                                            )}>
                                                                                {impact}
                                                                            </span>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                                <div className="flex items-center gap-2 opacity-0 group-hover/item:opacity-100 transition-opacity">
                                                                    <Button variant="ghost" size="icon" disabled className="h-8 w-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5">
                                                                        <Eye className="h-4 w-4 text-slate-500 dark:text-white/40" />
                                                                    </Button>
                                                                    <Button variant="ghost" size="icon" disabled className="h-8 w-8 rounded-lg text-rose-500/60">
                                                                        <Trash2 className="h-4 w-4" />
                                                                    </Button>
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                    <button disabled className="w-full py-3 rounded-2xl border border-dashed border-slate-200 dark:border-white/5 text-[9px] font-black uppercase tracking-widest text-slate-500 dark:text-white/20 transition-all flex items-center justify-center gap-2 disabled:opacity-60">
                                                        <Plus className="h-3 w-3" /> Añadir Subcategoría en {group.label || group.name || "grupo"}
                                                    </button>
                                                </div>
                                            </motion.div>
                                        )}
                                    </div>
                                </Reorder.Item>
                            );
                        })}
                    </Reorder.Group>
                ) : (
                    <div className="py-40 text-center bg-white/[0.01] border border-dashed border-white/10 rounded-[3rem] opacity-30 flex flex-col items-center gap-6">
                        <CircleDashed size={64} strokeWidth={1} className="text-slate-400 animate-spin-slow" />
                        <div className="space-y-2">
                            <h3 className="text-xl font-black uppercase tracking-[0.2em]">Sin estructura definida</h3>
                            <p className="text-[10px] font-bold uppercase tracking-widest italic max-w-sm mx-auto leading-relaxed">
                                No hay grupos ni categorías reales configurados todavía para la empresa activa.
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
