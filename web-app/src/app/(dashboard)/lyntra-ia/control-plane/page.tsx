'use client';

import React, { useEffect, useState } from 'react';
import {
    ShieldAlert,
    Activity,
    Globe,
    Zap,
    AlertTriangle,
    ChevronRight,
    LayoutDashboard,
    Server,
    Layers,
    Search,
    Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { getActiveOrchestrations } from '@/lib/brain/orchestration';
import { getFederatedHealthMatrix } from '@/lib/brain/federation';
import { BrainOrchestrationCase, FederatedCompanyHealth } from '@/lib/brain/contracts';
import { useCompany } from '@/contexts/CompanyContext';

export default function BrainControlPlanePage() {
    const { activeCompanyId } = useCompany();
    const [orchestrations, setOrchestrations] = useState<BrainOrchestrationCase[]>([]);
    const [companyHealth, setCompanyHealth] = useState<FederatedCompanyHealth[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function load() {
            if (!activeCompanyId || activeCompanyId === 'all') {
                setOrchestrations([]);
                setCompanyHealth([]);
                setLoading(false);
                return;
            }

            setLoading(true);
            try {
                const orcs = await getActiveOrchestrations(activeCompanyId);
                
                setOrchestrations(orcs);
                setCompanyHealth([]);
            } catch (error) {
                console.error('Failed to load control plane data:', error);
            } finally {
                setLoading(false);
            }
        }
        void load();
    }, [activeCompanyId]);

    const systemicHealth = companyHealth.length > 0 
        ? Math.round(companyHealth.reduce((acc, c) => acc + c.overall_health, 0) / companyHealth.length)
        : 100;

    return (
        <div className="flex-1 bg-white dark:bg-[#050505] p-8 overflow-y-auto no-scrollbar">
            {/* Enterprise Header */}
            <div className="mb-12 flex items-end justify-between">
                <div className="space-y-2">
                    <div className="flex items-center gap-2 text-[#C448FA]">
                        <Globe className="h-5 w-5" />
                        <span className="text-[10px] font-black uppercase tracking-[0.3em]">Lyntra Enterprise OS</span>
                    </div>
                    <h1 className="text-4xl font-black text-slate-800 dark:text-white tracking-tighter">CONTROL PLANE</h1>
                    <p className="text-slate-500 dark:text-white/30 text-[13px] font-medium max-w-lg">
                        Supervisión transversal de salud operativa, orquestación inter-módulo y cumplimiento de políticas de gobierno a nivel grupo.
                    </p>
                </div>
                <div className="flex items-center gap-4 bg-slate-100 dark:bg-white/5 p-4 rounded-2xl border border-slate-200 dark:border-white/5">
                    <div className="text-right">
                        <span className="block text-[9px] font-black text-slate-500 dark:text-white/20 uppercase tracking-widest">Salud Grupal</span>
                        <span className={cn(
                            "text-[14px] font-black uppercase",
                            systemicHealth > 90 ? "text-emerald-500" : systemicHealth > 70 ? "text-amber-500" : "text-rose-500"
                        )}>
                            {systemicHealth > 90 ? 'OPERATIVO NOMINAL' : systemicHealth > 70 ? 'ATENCIÓN REQUERIDA' : 'CRÍTICO'}
                        </span>
                    </div>
                    <div className="h-8 w-[1px] bg-slate-200 dark:bg-white/10" />
                    {loading ? <Loader2 className="h-8 w-8 text-slate-500 dark:text-white/20 animate-spin" /> : <Activity className="h-8 w-8 text-emerald-500 animate-pulse" />}
                </div>
            </div>

            {/* Health Grid: Real Company Health */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                {companyHealth.map((h) => (
                    <div key={h.company_id} className="p-6 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 hover:border-[#C448FA]/30 transition-all group">
                        <div className="flex justify-between items-start mb-4">
                            <span className="text-[11px] font-black uppercase tracking-tight text-slate-500 dark:text-white/40 group-hover:text-white transition-colors">
                                {h.company_label}
                            </span>
                            <div className={cn(
                                "text-[18px] font-black",
                                h.overall_health > 90 ? "text-emerald-500" : h.overall_health > 70 ? "text-amber-500" : "text-rose-500"
                            )}>
                                {h.overall_health}%
                            </div>
                        </div>
                        <div className="h-1.5 w-full bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden mb-4">
                            <div
                                className={cn(
                                    "h-full transition-all duration-1000",
                                    h.overall_health > 90 ? "bg-emerald-500" : h.overall_health > 70 ? "bg-amber-500" : "bg-rose-500"
                                )}
                                style={{ width: `${h.overall_health}%` }}
                            />
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-[9px] font-bold text-slate-500 dark:text-white/20 uppercase tracking-widest">
                                {h.risk_level} risk
                            </span>
                            {h.active_incidents > 0 && (
                                <span className="text-[9px] font-black text-rose-400 bg-rose-400/10 px-2 py-0.5 rounded border border-rose-400/20 uppercase">
                                    {h.active_incidents} INCIDENTES
                                </span>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Active Orchestrations */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/5 pb-4">
                        <div className="flex items-center gap-2">
                            <Layers className="h-5 w-5 text-[#C448FA]" />
                            <h2 className="text-[14px] font-black text-slate-800 dark:text-white uppercase tracking-tight">Orquestaciones Activas</h2>
                        </div>
                        <button className="text-[10px] font-black text-slate-500 dark:text-white/30 hover:text-white transition-colors flex items-center gap-1">
                            VER TODAS <ChevronRight className="h-4 w-4" />
                        </button>
                    </div>

                    <div className="space-y-4">
                        {loading ? (
                            Array(3).fill(0).map((_, i) => <div key={i} className="h-24 bg-slate-100 dark:bg-white/5 animate-pulse rounded-2xl" />)
                        ) : orchestrations.length === 0 ? (
                            <div className="h-40 flex flex-col items-center justify-center bg-white/[0.01] rounded-2xl border border-dashed border-slate-200 dark:border-white/5 text-slate-500 dark:text-white/20">
                                <Activity className="h-8 w-8 mb-2 opacity-20" />
                                <p className="text-[11px] font-medium">No hay orquestaciones multi-módulo activas.</p>
                            </div>
                        ) : orchestrations.map((orc) => (
                            <div key={orc.id} className="p-6 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 hover:bg-white/[0.04] transition-all cursor-pointer group">
                                <div className="flex items-center justify-between mb-3">
                                    <div className="flex items-center gap-3">
                                        <span className={cn(
                                            "text-[9px] font-black px-2 py-0.5 rounded",
                                            orc.severity === 'critical' ? "bg-rose-500 text-white" : "bg-[#C448FA] text-white"
                                        )}>
                                            {orc.severity.toUpperCase()}
                                        </span>
                                        <span className="text-[10px] font-black text-slate-500 dark:text-white/30 tracking-widest uppercase">#{orc.case_key}</span>
                                    </div>
                                    <span className="text-[10px] font-black text-[#C448FA] uppercase">{orc.status}</span>
                                </div>
                                <h3 className="text-[16px] font-bold text-slate-800 dark:text-white mb-2 group-hover:text-[#C448FA] transition-colors">{orc.title}</h3>
                                <div className="flex items-center gap-4 text-[10px] font-medium text-slate-500 dark:text-white/40">
                                    <div className="flex items-center gap-1.5 capitalize">
                                        <Server className="h-3.5 w-3.5" /> {orc.modules_involved.join(' + ')}
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <Activity className="h-3.5 w-3.5" /> Prioridad {orc.priority}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Right Panel: Top Level Exceptions */}
                <div className="space-y-6">
                    <div className="flex items-center gap-2 border-b border-slate-200 dark:border-white/5 pb-4">
                        <AlertTriangle className="h-5 w-5 text-amber-500" />
                        <h2 className="text-[14px] font-black text-slate-800 dark:text-white uppercase tracking-tight">Alertas de Gobierno</h2>
                    </div>

                    <div className="space-y-3">
                        {companyHealth.filter(c => c.overall_health < 80).map(c => (
                            <div key={c.company_id} className="p-4 rounded-xl bg-rose-500/5 border border-rose-500/20 space-y-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-[9px] font-black text-rose-400 uppercase tracking-widest">Degradación Crítica</span>
                                    <span className="text-[8px] font-bold text-slate-500 dark:text-white/20 uppercase">{new Date(c.last_signal).toLocaleTimeString()}</span>
                                </div>
                                <p className="text-[12px] font-bold text-slate-700 dark:text-white/90 leading-snug">
                                    Salud de {c.company_label} por debajo del umbral operativo ({c.overall_health}%).
                                </p>
                                <button className="w-full h-8 bg-rose-500/20 hover:bg-rose-500/40 text-rose-400 text-[9px] font-black rounded-lg transition-all border border-rose-500/20 uppercase">
                                    ABRIR EN COMMAND CENTER
                                </button>
                            </div>
                        ))}

                        <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/20 space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="text-[9px] font-black text-amber-400 uppercase tracking-widest">Excepción IA</span>
                                <span className="text-[8px] font-bold text-slate-500 dark:text-white/20">HACE 45M</span>
                            </div>
                            <p className="text-[12px] font-bold text-slate-700 dark:text-white/90 leading-snug">
                                Recomendación de Riesgo Bloqueada por Política G-04
                            </p>
                            <button className="w-full h-8 bg-amber-500/20 hover:bg-amber-500/40 text-amber-400 text-[9px] font-black rounded-lg transition-all border border-amber-500/20 uppercase">
                                REVISAR POLÍTICA
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
