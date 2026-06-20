"use client";

import React, { useState } from "react";
import {
    Zap,
    Plus,
    RefreshCcw,
    History,
    Settings,
    ChevronLeft,
    Activity,
    ShieldAlert
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { BrainAutomationRuleCard } from "@/components/brain/BrainAutomationRuleCard";
import { BrainAutomationExecutionTable } from "@/components/brain/BrainAutomationExecutionTable";
import { BrainAutomationRuleEditor } from "@/components/brain/BrainAutomationRuleEditor";
import { useBrainAutomation } from "@/hooks/use-brain-automation";
import { useTenantSupabase } from "@/hooks/useTenantSupabase";
import { createClient } from "@/lib/supabase/client";
import { useCompany } from "@/contexts/CompanyContext";
import { useAuth } from "@/contexts/AuthContext";

export default function BrainAutomationPage() {
    const { activeCompanyId } = useCompany();
    const { user } = useAuth();
    const companyId = activeCompanyId && activeCompanyId !== "all" ? activeCompanyId : "";
    const {
        rules,
        executions,
        loading,
        error,
        refreshRules,
        refreshExecutions,
        toggleRuleStatus
    } = useBrainAutomation(companyId);

    const [isEditorOpen, setIsEditorOpen] = useState(false);

    const handleCreateRule = async (ruleData: any) => {
        const supabase = createClient();
        if (!companyId || !user?.id) {
            (globalThis as any).alert("Selecciona una empresa activa antes de crear una regla.");
            return;
        }

        const { error } = await supabase
            .from("brain_automation_rules")
            .insert({
                ...ruleData,
                company_id: companyId,
                created_by: user.id
            });

        if (error) {
            (globalThis as any).alert(`Error: ${error.message}`);
            return;
        }

        setIsEditorOpen(false);
        refreshRules();
    };

    const handleDeleteRule = async (id: string) => {
        if (!(globalThis as any).confirm("¿Estás seguro de eliminar esta regla?")) return;
        const supabase = createClient();
        await supabase.from("brain_automation_rules").delete().eq("id", id);
        refreshRules();
    };

    return (
        <div className="flex-1 h-full bg-white dark:bg-[#050505] flex flex-col overflow-hidden">
            {/* Header */}
            <div className="h-16 flex items-center justify-between px-8 border-b border-slate-200 dark:border-white/5 bg-white dark:bg-slate-950/50 shrink-0">
                <div className="flex items-center gap-4">
                    <Link
                        href="/brain"
                        className="p-2 hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 rounded-lg text-slate-500 dark:text-white/70 hover:text-slate-800 dark:text-white transition-colors"
                    >
                        <ChevronLeft className="h-5 w-5" />
                    </Link>
                    <div>
                        <h1 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
                            <Zap className="h-5 w-5 text-purple-400" />
                            Brain Automation
                        </h1>
                        <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">
                            Rules Engine & Event Triggers
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        onClick={() => { refreshRules(); refreshExecutions(); }}
                        disabled={loading}
                        className="p-2 hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 rounded-lg text-slate-500 dark:text-white/70 hover:text-slate-800 dark:text-white transition-colors disabled:opacity-50"
                    >
                        <RefreshCcw className={cn("h-4 w-4", loading && "animate-spin")} />
                    </button>
                    <button
                        onClick={() => setIsEditorOpen(true)}
                        className="flex items-center gap-2 bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-lg text-[11px] font-black uppercase tracking-widest transition-all shadow-lg shadow-purple-900/20"
                    >
                        <Plus className="h-3.5 w-3.5" />
                        Nueva Regla
                    </button>
                </div>
            </div>

            {/* Dashboard Content */}
            <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
                <div className="max-w-7xl mx-auto space-y-10">
                    {error && (
                        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm flex items-center gap-3">
                            <ShieldAlert className="h-5 w-5" />
                            {error}
                        </div>
                    )}

                    {/* Rules Grid */}
                    <section className="space-y-4">
                        <div className="flex items-center justify-between px-1">
                            <h2 className="text-xs font-black uppercase text-slate-500 tracking-[0.2em] flex items-center gap-2">
                                <Settings className="h-3.5 w-3.5" /> Reglas de Automatización
                            </h2>
                            <span className="text-[10px] text-slate-600 font-bold bg-white dark:bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                                {rules.length} Activas
                            </span>
                        </div>

                        {rules.length === 0 && !loading ? (
                            <div className="p-12 text-center bg-white dark:bg-slate-900/30 border border-dashed border-slate-800 rounded-2xl">
                                <Zap className="h-10 w-10 text-slate-800 mx-auto mb-4" />
                                <h3 className="text-slate-500 dark:text-white/70 font-bold mb-1">No hay reglas configuradas</h3>
                                <p className="text-xs text-slate-600 mb-6">Empieza a automatizar respuestas o alertas operativas.</p>
                                <button
                                    onClick={() => setIsEditorOpen(true)}
                                    className="text-purple-400 text-xs font-bold hover:text-purple-300 transition-colors"
                                >
                                    + Crear mi primera regla
                                </button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {rules.map(rule => (
                                    <BrainAutomationRuleCard
                                        key={rule.id}
                                        rule={rule}
                                        onToggle={toggleRuleStatus}
                                        onDelete={handleDeleteRule}
                                    />
                                ))}
                                {loading && [1, 2, 3].map(i => (
                                    <div key={i} className="h-48 bg-white dark:bg-slate-900 animate-pulse rounded-xl border border-slate-800" />
                                ))}
                            </div>
                        )}
                    </section>

                    {/* Executions History */}
                    <section className="space-y-4">
                        <div className="flex items-center justify-between px-1">
                            <h2 className="text-xs font-black uppercase text-slate-500 tracking-[0.2em] flex items-center gap-2">
                                <History className="h-3.5 w-3.5" /> Historial de Ejecuciones
                            </h2>
                            <Link
                                href="#"
                                className="text-[10px] font-black uppercase text-purple-400 hover:text-purple-300 tracking-wider"
                            >
                                Ver registros completos
                            </Link>
                        </div>

                        <BrainAutomationExecutionTable
                            executions={executions}
                            loading={loading}
                        />
                    </section>

                    {/* Operational Insights */}
                    <div className="p-6 bg-white dark:bg-slate-900/50 border border-slate-800 rounded-2xl flex items-center justify-between">
                        <div className="flex items-center gap-6">
                            <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400">
                                <Activity className="h-6 w-6" />
                            </div>
                            <div>
                                <h4 className="text-sm font-bold text-slate-200">Estado del Motor</h4>
                                <p className="text-xs text-slate-500">Evaluando eventos en tiempo real con latencia {"<"} 50ms.</p>
                            </div>
                        </div>
                        <div className="flex gap-10">
                            <div className="text-center">
                                <p className="text-[10px] font-black uppercase text-slate-600 tracking-widest mb-1">Ahorro Manual</p>
                                <p className="text-xl font-black text-slate-800 dark:text-white">~12h</p>
                            </div>
                            <div className="text-center">
                                <p className="text-[10px] font-black uppercase text-slate-600 tracking-widest mb-1">Éxito Ejecución</p>
                                <p className="text-xl font-black text-emerald-400">99.2%</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Editor Modal */}
            {isEditorOpen && (
                <BrainAutomationRuleEditor
                    onClose={() => setIsEditorOpen(false)}
                    onSave={handleCreateRule}
                />
            )}
        </div>
    );
}
