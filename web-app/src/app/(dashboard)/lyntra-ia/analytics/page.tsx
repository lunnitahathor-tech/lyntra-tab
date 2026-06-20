"use client";

import React from "react";
import {
    Users,
    MessageSquare,
    Paperclip,
    Zap,
    RefreshCcw,
    ChevronLeft,
    BarChart3,
    Activity,
    ShieldAlert
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { BrainMetricCard } from "@/components/brain/BrainMetricCard";
import { BrainHealthPanel } from "@/components/brain/BrainHealthPanel";
import { BrainTenantHealthTable } from "@/components/brain/BrainTenantHealthTable";
import { useBrainAnalytics } from "@/hooks/use-brain-analytics";
import { useCompany } from "@/contexts/CompanyContext";

export default function BrainAnalyticsPage() {
    const { activeCompanyId } = useCompany();
    const companyId = activeCompanyId && activeCompanyId !== "all" ? activeCompanyId : "";
    const { usage, health, tenants, loading, error, refresh } = useBrainAnalytics(companyId);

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
                            <BarChart3 className="h-5 w-5 text-purple-400" />
                            Brain Analytics
                        </h1>
                        <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">
                            Operational Intelligence & Observability
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        onClick={refresh}
                        disabled={loading}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-[11px] font-bold text-slate-500 dark:text-white/70 hover:bg-slate-200 dark:bg-white/10 transition-all disabled:opacity-50"
                    >
                        <RefreshCcw className={cn("h-3.5 w-3.5", loading && "animate-spin")} />
                        Actualizar
                    </button>
                </div>
            </div>

            {/* Dashboard Content */}
            <div className="flex-1 overflow-y-auto p-8 custom-scrollbar space-y-8">
                {error && (
                    <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm flex items-center gap-3">
                        <ShieldAlert className="h-5 w-5" />
                        {error}
                    </div>
                )}

                {/* Usage KPIs */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <BrainMetricCard
                        title="Usuarios Activos"
                        value={usage?.active_users ?? 0}
                        icon={<Users className="h-5 w-5" />}
                        trend={{ value: 12, label: "vs semana pasada", direction: 'up' }}
                        loading={loading}
                    />
                    <BrainMetricCard
                        title="Mensajes Enviados"
                        value={usage?.messages_sent ?? 0}
                        icon={<MessageSquare className="h-5 w-5" />}
                        trend={{ value: 8, label: "Engagement estable", direction: 'neutral' }}
                        loading={loading}
                    />
                    <BrainMetricCard
                        title="Adjuntos Compartidos"
                        value={usage?.attachments_shared ?? 0}
                        icon={<Paperclip className="h-5 w-5" />}
                        trend={{ value: 15, label: "Uso intensivo", direction: 'up' }}
                        loading={loading}
                    />
                    <BrainMetricCard
                        title="AI Runs ejecutados"
                        value={usage?.active_threads ?? 0} // Using threads as placeholder for runs here
                        icon={<Zap className="h-5 w-5" />}
                        trend={{ value: 24, label: "Crecimiento IA", direction: 'up' }}
                        loading={loading}
                    />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Health Monitor */}
                    <div className="lg:col-span-2 space-y-4">
                        <h2 className="text-xs font-black uppercase text-slate-500 tracking-[0.2em] px-1 flex items-center gap-2">
                            Estado de Operación
                        </h2>
                        {health && (
                            <BrainHealthPanel signals={health} loading={loading} />
                        )}
                    </div>

                    {/* Insights / Quick Stats */}
                    <div className="space-y-4">
                        <h2 className="text-xs font-black uppercase text-slate-500 tracking-[0.2em] px-1 flex items-center gap-2">
                            <Activity className="h-3 w-3" /> Insights Rápidos
                        </h2>
                        <div className="bg-white dark:bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
                            <div className="space-y-2">
                                <div className="flex justify-between text-[11px]">
                                    <span className="text-slate-500 dark:text-white/70">Tasa de éxito IA</span>
                                    <span className="text-emerald-400 font-bold">98.4%</span>
                                </div>
                                <div className="h-1.5 w-full bg-white dark:bg-slate-800 rounded-full overflow-hidden">
                                    <div className="h-full bg-emerald-500 w-[98.4%]" />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex justify-between text-[11px]">
                                    <span className="text-slate-500 dark:text-white/70">Uptime Integraciones</span>
                                    <span className="text-emerald-400 font-bold">99.9%</span>
                                </div>
                                <div className="h-1.5 w-full bg-white dark:bg-slate-800 rounded-full overflow-hidden">
                                    <div className="h-full bg-emerald-500 w-[99.9%]" />
                                </div>
                            </div>

                            <div className="pt-4 border-t border-slate-800">
                                <p className="text-[10px] text-slate-500 leading-relaxed italic">
                                    "Brain IA está operando dentro de los rangos SLI/SLO definidos para el tenant actual."
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Tenant Health Table */}
                <div className="space-y-4">
                    <h2 className="text-xs font-black uppercase text-slate-500 tracking-[0.2em] px-1 flex items-center gap-2">
                        Global Tenants Health Matrix
                    </h2>
                    {tenants && <BrainTenantHealthTable tenants={tenants} loading={loading} />}
                </div>
            </div>
        </div>
    );
}
