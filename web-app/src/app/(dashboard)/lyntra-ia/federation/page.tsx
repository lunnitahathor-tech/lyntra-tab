'use client';

import React, { useEffect, useState } from 'react';
import {
    Globe,
    ShieldCheck,
    Activity,
    AlertCircle,
    ChevronRight,
    BarChart3,
    Building2,
    Lock,
    ExternalLink,
    Search
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { getFederatedHealthMatrix } from '@/lib/brain/federation';
import { getCrossTenantIncidents } from '@/lib/brain/federated-incidents';
import { FederatedCompanyHealth, BrainFederatedIncident } from '@/lib/brain/cross-module';

export default function BrainFederationPage() {
    const [healthMatrix, setHealthMatrix] = useState<FederatedCompanyHealth[]>([]);
    const [incidents, setIncidents] = useState<BrainFederatedIncident[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function load() {
            try {
                const [matrix, fIncidents] = await (globalThis as any).Promise.all([
                    getFederatedHealthMatrix('group-lyntra-01'),
                    getCrossTenantIncidents('group-lyntra-01')
                ]);
                setHealthMatrix(matrix || []);
                setIncidents(fIncidents || []);
            } catch (e) {
                (globalThis as any).console.error(e);
            } finally {
                setLoading(false);
            }
        }
        load();
    }, []);

    return (
        <div className="flex-1 bg-white dark:bg-[#050505] p-8 overflow-y-auto no-scrollbar">
            {/* Federated Header */}
            <div className="mb-12 flex items-end justify-between">
                <div className="space-y-4">
                    <div className="flex items-center gap-2 text-[#C448FA]">
                        <Globe className="h-5 w-5" />
                        <span className="text-[10px] font-black uppercase tracking-[0.3em]">Governance Center</span>
                    </div>
                    <div className="space-y-1">
                        <h1 className="text-4xl font-black text-slate-800 dark:text-white tracking-tighter">FEDERATED OVERVIEW</h1>
                        <p className="text-slate-500 dark:text-white/30 text-[13px] font-medium max-w-lg">
                            Supervisión inter-tenant y gobierno de grupo. Visibilidad agregada con aislamiento operativo garantizado.
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <div className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5 flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="text-[10px] font-black text-slate-700 dark:text-white/60 tracking-widest uppercase">Grupo Lyntra Global</span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Health Matrix */}
                <div className="lg:col-span-8 space-y-6">
                    <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/5 pb-4">
                        <div className="flex items-center gap-2">
                            <Building2 className="h-5 w-5 text-[#C448FA]" />
                            <h2 className="text-[14px] font-black text-slate-800 dark:text-white uppercase tracking-tight">Compañías del Grupo</h2>
                        </div>
                        <div className="flex items-center gap-3">
                            <button className="h-8 w-8 bg-slate-100 dark:bg-white/5 rounded-lg flex items-center justify-center text-slate-500 dark:text-white/20 hover:text-white transition-all">
                                <Search className="h-4 w-4" />
                            </button>
                            <button className="text-[10px] font-black text-[#C448FA] uppercase hover:underline">Gestionar Scopes</button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {loading ? (
                            (globalThis as any).Array.from({ length: 4 }).map((_: any, i: number) => <div key={i} className="h-32 bg-slate-100 dark:bg-white/5 animate-pulse rounded-2xl" />)
                        ) : (globalThis as any).Array.from(healthMatrix || []).map((company: any) => (
                            <div key={company.company_id} className="p-6 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 hover:bg-white/[0.04] transition-all group">
                                <div className="flex items-start justify-between mb-6">
                                    <div>
                                        <h3 className="text-[16px] font-black text-slate-700 dark:text-white/90 group-hover:text-[#C448FA] transition-colors">{company.company_label}</h3>
                                        <span className="text-[9px] font-bold text-slate-500 dark:text-white/20 uppercase tracking-widest">ID: {((globalThis as any).String(company.company_id)).split('-')[0]}</span>
                                    </div>
                                    <div className={cn(
                                        "px-2 py-0.5 rounded text-[9px] font-black uppercase",
                                        company.overall_health > 90 ? "bg-emerald-500/10 text-emerald-500" : "bg-amber-500/10 text-amber-500"
                                    )}>
                                        Health: {company.overall_health}%
                                    </div>
                                </div>

                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="flex flex-col">
                                            <span className="text-[8px] font-bold text-slate-500 dark:text-white/20 uppercase">Riesgo</span>
                                            <span className={cn(
                                                "text-[10px] font-black",
                                                company.risk_level === 'low' ? "text-emerald-500" : "text-rose-500"
                                            )}>{((globalThis as any).String(company.risk_level)).toUpperCase()}</span>
                                        </div>
                                        <div className="h-6 w-[1px] bg-slate-100 dark:bg-white/5" />
                                        <div className="flex flex-col">
                                            <span className="text-[8px] font-bold text-slate-500 dark:text-white/20 uppercase">Incidentes</span>
                                            <span className="text-[10px] font-black text-slate-800 dark:text-white">{company.active_incidents} ACTIVOS</span>
                                        </div>
                                    </div>
                                    <button className="h-8 w-8 bg-slate-100 dark:bg-white/5 rounded-xl flex items-center justify-center text-white/30 hover:bg-[#C448FA] hover:text-white transition-all">
                                        <ExternalLink className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Federated Alerts & Incidents */}
                <div className="lg:col-span-4 space-y-8">
                    <div className="space-y-6">
                        <div className="flex items-center gap-2 border-b border-slate-200 dark:border-white/5 pb-4 text-rose-500">
                            <AlertCircle className="h-5 w-5" />
                            <h2 className="text-[14px] font-black uppercase tracking-tight">Incidentes Federados</h2>
                        </div>

                        <div className="space-y-4">
                            {(incidents as any[]).length === 0 && !loading ? (
                                <div className="p-8 rounded-2xl bg-white/[0.01] border border-dashed border-slate-200 dark:border-white/5 text-center">
                                    <ShieldCheck className="h-8 w-8 text-emerald-500/20 mx-auto mb-3" />
                                    <p className="text-[11px] font-medium text-slate-500 dark:text-white/20">No hay crisis inter-tenant detectadas.</p>
                                </div>
                            ) : (incidents as any[]).map((inc: any) => (
                                <div key={inc.id} className="p-5 rounded-xl bg-rose-500/5 border border-rose-500/20 space-y-4">
                                    <div className="flex items-center justify-between">
                                        <span className="text-[9px] font-black text-rose-400 uppercase tracking-widest">{((globalThis as any).String(inc.severity)).toUpperCase()} IMPACT</span>
                                        <span className="text-[8px] font-bold text-slate-500 dark:text-white/20">GLOBAL</span>
                                    </div>
                                    <h4 className="text-[13px] font-bold text-slate-800 dark:text-white leading-tight">{inc.title}</h4>
                                    <div className="flex flex-wrap gap-1.5">
                                        {((globalThis as any).Array.from(inc.affected_companies || []) as any[]).map((cId: any) => (
                                            <span key={cId} className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/5 text-[8px] font-bold text-slate-500 dark:text-white/40 border border-slate-200 dark:border-white/5">
                                                {cId}
                                            </span>
                                        ))}
                                    </div>
                                    <button className="w-full h-9 bg-rose-500/20 hover:bg-rose-500/40 text-rose-400 text-[9px] font-black rounded-lg transition-all border border-rose-500/20 uppercase">
                                        ABRIR SALA DE CRISIS
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="flex items-center gap-2 border-b border-slate-200 dark:border-white/5 pb-4 text-[#C448FA]">
                            <Lock className="h-5 w-5" />
                            <h2 className="text-[14px] font-black uppercase tracking-tight">Seguridad Federada</h2>
                        </div>
                        <div className="p-5 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5">
                            <div className="flex items-center justify-between mb-4">
                                <span className="text-[10px] font-bold text-slate-500 dark:text-white/40 tracking-wider">AUDIT LOG RECIENTE</span>
                                <BarChart3 className="h-4 w-4 text-slate-500 dark:text-white/20" />
                            </div>
                            <div className="space-y-3">
                                <div className="text-[11px] text-slate-700 dark:text-white/60">
                                    <span className="font-bold text-[#C448FA]">Admin_01</span> accedió a vista agregada de <span className="font-bold text-slate-800 dark:text-white">Tenant_B</span>
                                    <p className="text-[9px] text-slate-500 dark:text-white/20 mt-1 uppercase font-black">Hace 14 minutos</p>
                                </div>
                                <div className="text-[11px] text-slate-700 dark:text-white/60">
                                    <span className="font-bold text-[#C448FA]">G-Policy_Sys</span> aplicó override en <span className="font-bold text-slate-800 dark:text-white">Lyntra_IT</span>
                                    <p className="text-[9px] text-slate-500 dark:text-white/20 mt-1 uppercase font-black">Hace 2 horas</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
