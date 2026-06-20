'use client';

import React, { useEffect, useState } from 'react';
import {
    ShieldAlert,
    Terminal,
    Activity,
    Search,
    Filter,
    ArrowUpRight,
    User,
    Clock,
    MessageCircle,
    Hash,
    Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { getCrossTenantIncidents } from '@/lib/brain/federated-incidents';
import { BrainFederatedIncident } from '@/lib/brain/contracts';

export default function BrainCommandCenterPage() {
    const [incidents, setIncidents] = useState<BrainFederatedIncident[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function load() {
            // In a real app, groupId comes from session/context
            const data = await getCrossTenantIncidents('group-alpha-01');
            setIncidents(data);
            setLoading(false);
        }
        load();
    }, []);

    return (
        <div className="flex-1 bg-white dark:bg-[#050505] flex flex-col h-full">
            {/* Command Header */}
            <div className="p-8 border-b border-slate-200 dark:border-white/5 flex items-center justify-between bg-white/[0.01]">
                <div className="flex items-center gap-6">
                    <div className="h-14 w-14 bg-[#C448FA]/10 border border-[#C448FA]/30 rounded-2xl flex items-center justify-center">
                        <ShieldAlert className="h-7 w-7 text-[#C448FA]" />
                    </div>
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <span className={cn(
                                "h-2 w-2 rounded-full animate-pulse",
                                incidents.some(i => i.severity === 'critical') ? "bg-rose-500" : "bg-emerald-500"
                            )} />
                            <h1 className="text-2xl font-black text-slate-800 dark:text-white tracking-tighter">COMMAND CENTER</h1>
                        </div>
                        <p className="text-slate-500 dark:text-white/30 text-[11px] font-bold uppercase tracking-widest">
                            Gestión de Incidentes Críticos y Excepciones Sistémicas
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <div className="relative group">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 dark:text-white/20 group-focus-within:text-[#C448FA] transition-colors" />
                        <input
                            type="text"
                            placeholder="Buscar incidentes..."
                            className="bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5 rounded-xl pl-10 pr-4 h-11 text-[13px] text-slate-800 dark:text-white w-64 focus:outline-none focus:border-[#C448FA]/40 transition-all"
                        />
                    </div>
                    <button className="h-11 w-11 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5 rounded-xl flex items-center justify-center text-slate-500 dark:text-white/40 hover:text-white transition-all">
                        <Filter className="h-4 w-4" />
                    </button>
                </div>
            </div>

            {/* Incident Feed */}
            <div className="flex-1 p-8 overflow-y-auto no-scrollbar grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Active Critical Queue */}
                <div className="lg:col-span-8 space-y-6">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-white/20">Cola de Incidencias Federadas</span>
                        <span className={cn(
                            "text-[10px] font-black",
                            incidents.length > 0 ? "text-rose-500" : "text-emerald-500"
                        )}>
                            {loading ? 'CARGANDO...' : `${incidents.length} ACTIVAS`}
                        </span>
                    </div>

                    <div className="space-y-4">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center h-64 text-slate-500 dark:text-white/20">
                                <Loader2 className="h-8 w-8 animate-spin mb-4" />
                                <span className="text-[10px] font-black uppercase tracking-widest">Sincronizando Estado...</span>
                            </div>
                        ) : incidents.length === 0 ? (
                            <div className="p-12 rounded-3xl border border-dashed border-slate-200 dark:border-white/5 flex flex-col items-center justify-center text-slate-500 dark:text-white/10">
                                <Activity className="h-12 w-12 mb-4 opacity-10" />
                                <p className="text-[13px] font-bold uppercase tracking-widest">No hay incidentes federados activos</p>
                                <p className="text-[11px] font-medium mt-2">El sistema opera dentro de los parámetros nominales.</p>
                            </div>
                        ) : incidents.map(incident => (
                            <div key={incident.id} className={cn(
                                "p-8 rounded-3xl border transition-all group",
                                incident.severity === 'critical' 
                                    ? "bg-rose-500/[0.03] border-rose-500/20 hover:border-rose-500/40" 
                                    : "bg-slate-50 dark:bg-white/[0.02] border-slate-200 dark:border-white/5 hover:border-[#C448FA]/30"
                            )}>
                                <div className="flex items-start justify-between mb-6">
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-3">
                                            <div className={cn(
                                                "h-10 w-10 rounded-xl flex items-center justify-center",
                                                incident.severity === 'critical' ? "bg-rose-500/20" : "bg-[#C448FA]/20"
                                            )}>
                                                {incident.severity === 'critical' 
                                                    ? <Activity className="h-5 w-5 text-rose-400" />
                                                    : <ShieldAlert className="h-5 w-5 text-[#C448FA]" />
                                                }
                                            </div>
                                            <div>
                                                <h3 className="text-[18px] font-black text-slate-800 dark:text-white tracking-tight">{incident.title}</h3>
                                                <div className="flex items-center gap-3 mt-1">
                                                    <span className={cn(
                                                        "text-[9px] font-black uppercase tracking-widest",
                                                        incident.severity === 'critical' ? "text-rose-400" : "text-[#C448FA]"
                                                    )}>
                                                        {incident.severity} SEVERIDAD
                                                    </span>
                                                    <span className="text-slate-500 dark:text-white/10">•</span>
                                                    <span className="text-[9px] font-bold text-slate-500 dark:text-white/30 uppercase">DOMINIOS: {incident.affected_domains.join(', ')}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <button className="h-10 w-10 bg-slate-100 dark:bg-white/5 rounded-xl flex items-center justify-center text-white/20 hover:bg-[#C448FA] hover:text-white transition-all">
                                        <ArrowUpRight className="h-5 w-5" />
                                    </button>
                                </div>

                                <p className="text-[14px] text-slate-700 dark:text-white/60 mb-8 leading-relaxed font-medium">
                                    {incident.description}
                                </p>

                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-8">
                                        <div className="flex -space-x-2">
                                            <div className="h-8 w-8 rounded-full bg-[#C448FA]/20 border-2 border-[#050505] flex items-center justify-center text-[10px] font-black text-[#C448FA]">
                                                {incident.federated_owner_id ? <User className="h-4 w-4" /> : '?'}
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4 text-[11px] font-bold text-slate-500 dark:text-white/20 uppercase tracking-tight">
                                            <span className="flex items-center gap-1.5">
                                                <Clock className="h-4 w-4" /> 
                                                {new Date(incident.created_at).toLocaleTimeString()}
                                            </span>
                                            <span className="flex items-center gap-1.5 uppercase">
                                                {incident.status}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button className="h-10 px-6 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5 text-[11px] font-black text-slate-700 dark:text-white/60 hover:bg-slate-200 dark:bg-white/10 transition-all">
                                            REASIGNAR
                                        </button>
                                        <button className={cn(
                                            "h-10 px-6 rounded-xl text-[11px] font-black text-white shadow-lg transition-all hover:scale-[1.02]",
                                            incident.severity === 'critical' 
                                                ? "bg-rose-500 shadow-rose-500/20" 
                                                : "bg-[#C448FA] shadow-sm dark:shadow-[#C448FA]/20"
                                        )}>
                                            TOMAR CONTROL
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>


                {/* Right Panel: Ops Status */}
                <div className="lg:col-span-4 space-y-8">
                    <div className="p-6 rounded-2xl bg-[#C448FA]/5 border border-[#C448FA]/10">
                        <div className="flex items-center gap-2 mb-4">
                            <Terminal className="h-4 w-4 text-[#C448FA]" />
                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-700 dark:text-white/60">Operadores Activos</span>
                        </div>
                        <div className="space-y-3">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <div className="h-2 w-2 rounded-full bg-emerald-500" />
                                        <span className="text-[11px] font-bold text-slate-700 dark:text-white/80">Operador {i}</span>
                                    </div>
                                    <span className="text-[9px] font-black text-slate-500 dark:text-white/20 uppercase">Treasury</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-4">
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-white/20">Señales de Orquestación</span>
                        <div className="space-y-2">
                            <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 flex items-center justify-between group cursor-pointer hover:border-slate-300 dark:border-white/10 transition-all">
                                <div className="flex items-center gap-3">
                                    <Hash className="h-4 w-4 text-slate-500 dark:text-white/20 group-hover:text-[#C448FA] transition-colors" />
                                    <h4 className="text-[11px] font-bold text-slate-700 dark:text-white/60 uppercase">Jobs en Falla</h4>
                                </div>
                                <span className="text-[12px] font-black text-slate-700 dark:text-white/90">12</span>
                            </div>
                            <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 flex items-center justify-between group cursor-pointer hover:border-slate-300 dark:border-white/10 transition-all">
                                <div className="flex items-center gap-3">
                                    <Hash className="h-4 w-4 text-slate-500 dark:text-white/20 group-hover:text-[#C448FA] transition-colors" />
                                    <h4 className="text-[11px] font-bold text-slate-700 dark:text-white/60 uppercase">Bloqueos Cross</h4>
                                </div>
                                <span className="text-[12px] font-black text-rose-500">3</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
