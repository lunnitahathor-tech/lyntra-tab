"use client";

import React from "react";
import {
    ShieldCheck,
    BarChart3,
    Zap,
    Lock,
    AlertTriangle,
    Search,
    Filter
} from "lucide-react";
import { useCompany } from "@/contexts/CompanyContext";
import { useBrainAiGovernance } from "@/hooks/use-brain-ai-governance";
import { BrainAiCommandTable } from "@/components/brain/BrainAiCommandTable";
import { BrainAiQuotaCard } from "@/components/brain/BrainAiQuotaCard";
import { BrainAiPolicyEditor } from "@/components/brain/BrainAiPolicyEditor";

export default function BrainAiGovernancePage() {
    const { activeCompanyId } = useCompany();
    const companyId = activeCompanyId && activeCompanyId !== "all" ? activeCompanyId : "";
    const { commands, policy, stats, loading, updatePolicy } = useBrainAiGovernance(companyId);

    return (
        <div className="min-h-screen bg-white dark:bg-black text-slate-200 p-8 space-y-10">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="space-y-2">
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-purple-600/20 rounded-2xl border border-purple-500/30">
                            <ShieldCheck className="h-6 w-6 text-purple-400" />
                        </div>
                        <h1 className="text-3xl font-black text-slate-800 dark:text-white tracking-tighter uppercase italic">Gobernanza IA</h1>
                    </div>
                    <p className="text-slate-500 dark:text-white/70 font-medium max-w-xl">
                        Capas de control, cuotas y políticas enterprise para la operación asistida de Lyntra OS.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <div className="px-5 py-3 bg-white dark:bg-slate-900/50 border border-slate-800 rounded-2xl flex items-center gap-4">
                        <div className="flex flex-col items-end">
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-none">Status del Motor</span>
                            <span className="text-xs font-bold text-emerald-400 mt-1">OPERATIVO / ENFORCED</span>
                        </div>
                        <div className="h-2 w-2 rounded-full bg-emerald-500 shadow-sm dark:shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                    </div>
                </div>
            </div>

            {/* Quota Highlights */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <BrainAiQuotaCard
                    title="Consumo Diario (Tenant)"
                    current={stats.companyRunsToday}
                    max={policy?.max_runs_per_company_day || 500}
                    type="company"
                    trend={{ value: "+12%", positive: false }}
                />
                <BrainAiQuotaCard
                    title="Promedio por Usuario"
                    current={12}
                    max={policy?.max_runs_per_user_day || 50}
                    type="user"
                />
                <BrainAiQuotaCard
                    title="Coste Estimado Mes"
                    current={stats.estimatedCostMonth}
                    max={400}
                    unit="USD"
                    type="cost"
                    trend={{ value: "Safe Range", positive: true }}
                />
                <div className="bg-white dark:bg-slate-900/30 border border-slate-800/50 rounded-2xl p-5 flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Bloqueos de Política</span>
                        <AlertTriangle className="h-4 w-4 text-amber-500" />
                    </div>
                    <div className="mt-4">
                        <span className="text-3xl font-black text-slate-800 dark:text-white">{stats.blockedAttempts}</span>
                        <p className="text-[10px] text-slate-500 font-bold uppercase mt-1">Intentos restringidos (24h)</p>
                    </div>
                </div>
            </div>

            {/* Main Content Layout */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 items-start">

                {/* Command Registry Table (Left 2/3) */}
                <div className="xl:col-span-2 space-y-6">
                    <div className="flex items-center justify-between px-2">
                        <div className="flex items-center gap-2">
                            <Zap className="h-4 w-4 text-purple-400" />
                            <h3 className="text-sm font-black uppercase tracking-widest text-slate-500 dark:text-white/70">Catálogo de Comandos Gobernados</h3>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="relative group">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500" />
                                <input
                                    type="text"
                                    placeholder="Filtrar comandos..."
                                    className="bg-white dark:bg-slate-900/50 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-[11px] font-bold text-slate-500 dark:text-white/70 focus:border-purple-500/50 outline-none w-64 transition-all"
                                />
                            </div>
                        </div>
                    </div>
                    <BrainAiCommandTable commands={commands} loading={loading} />
                </div>

                {/* Policy Editor (Right 1/3) */}
                <div className="space-y-6">
                    <div className="flex items-center gap-2 px-2">
                        <Lock className="h-4 w-4 text-purple-400" />
                        <h3 className="text-sm font-black uppercase tracking-widest text-slate-500 dark:text-white/70">Control de Políticas</h3>
                    </div>
                    {policy ? (
                        <BrainAiPolicyEditor policy={policy} onSave={updatePolicy} />
                    ) : (
                        <div className="p-8 bg-white dark:bg-slate-900/40 border border-slate-800 rounded-3xl text-center">
                            <AlertTriangle className="h-8 w-8 text-slate-700 mx-auto mb-3" />
                            <p className="text-sm text-slate-500">Cargando política activa...</p>
                        </div>
                    )}

                    {/* Quick Access or Alert Information */}
                    <div className="bg-gradient-to-br from-purple-900/20 to-black border border-purple-500/10 rounded-3xl p-6">
                        <h4 className="text-[11px] font-black uppercase text-purple-400 mb-3 tracking-widest">Auditoría en Tiempo Real</h4>
                        <div className="space-y-4">
                            {[1, 2].map(i => (
                                <div key={i} className="flex gap-4 p-3 bg-white dark:bg-black/40 rounded-xl border border-slate-800/50">
                                    <div className="w-1.5 h-1.5 rounded-full bg-red-500 mt-1.5" />
                                    <div>
                                        <p className="text-[11px] font-bold text-slate-500 dark:text-white/70 leading-tight">Ejecución bloqueada por Cuota de Usuario</p>
                                        <p className="text-[9px] text-slate-600 font-mono mt-1">Comando: /risks • Usuario: CFO_Master</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}
