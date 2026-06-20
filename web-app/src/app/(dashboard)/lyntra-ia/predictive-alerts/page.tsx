
"use client";

import React, { useState, useEffect } from 'react';
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { useCompany } from '@/contexts/CompanyContext';
import { AlertTriangle, Info, Zap, ShieldAlert, Loader2, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function AIAlertsPage() {
    const { activeCompanyId } = useCompany();
    const [loading, setLoading] = useState(true);
    const [alerts, setAlerts] = useState<any[]>([]);

    const fetchAlerts = async () => {
        if (!activeCompanyId) return;
        setLoading(true);
        try {
            const res = await fetch(`/api/ai/predictive-alerts?companyId=${activeCompanyId}`);
            const data = await res.json();
            setAlerts(data.data || []);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAlerts();
    }, [activeCompanyId]);

    return (
        <EnterprisePageTemplate
            title="Alertas Predictivas"
            description="Motor de detección temprana de anomalías y riesgos de liquidez mediante IA."
            breadcrumb={["AI Assistant", "Alertas Predictivas"]}
            headerActions={
                <button 
                    onClick={fetchAlerts}
                    className="p-3 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl text-slate-500 hover:text-white transition-colors"
                >
                    <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
                </button>
            }
        >
            <div className="space-y-8 pb-20">
                {loading ? (
                    <div className="h-96 flex flex-col items-center justify-center gap-4 text-slate-400">
                        <Loader2 size={40} className="animate-spin text-[#00ECFF]" />
                        <span className="text-[10px] font-black uppercase tracking-widest">Escaneando Infraestructura Neuronal...</span>
                    </div>
                ) : alerts.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {alerts.map((alert) => (
                            <div 
                                key={alert.id}
                                className={cn(
                                    "p-8 rounded-[2.5rem] border transition-all duration-500 hover:-translate-y-1 relative overflow-hidden group",
                                    alert.type === 'CRITICAL' ? "bg-red-500/5 border-red-500/20" : 
                                    alert.type === 'WARNING' ? "bg-amber-500/5 border-amber-500/20" : 
                                    "bg-blue-500/5 border-blue-500/20"
                                )}
                            >
                                <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                                    {alert.type === 'CRITICAL' ? <ShieldAlert size={80} /> : <Zap size={80} />}
                                </div>

                                <div className="space-y-4 relative z-10">
                                    <div className="flex items-center justify-between">
                                        <div className={cn(
                                            "px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest",
                                            alert.type === 'CRITICAL' ? "bg-red-500/20 text-red-500" : 
                                            alert.type === 'WARNING' ? "bg-amber-500/20 text-amber-500" : 
                                            "bg-blue-500/20 text-blue-500"
                                        )}>
                                            {alert.type}
                                        </div>
                                        <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{alert.category}</span>
                                    </div>

                                    <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase leading-tight tracking-tight">
                                        {alert.title}
                                    </h3>
                                    <p className="text-[10px] text-slate-500 dark:text-white/40 font-bold leading-relaxed uppercase">
                                        {alert.description}
                                    </p>

                                    <div className="pt-4 border-t border-slate-200 dark:border-white/5 flex justify-between items-center">
                                        <button className="text-[9px] font-black text-[#00ECFF] uppercase hover:underline">Resolver Alerta</button>
                                        <button className="text-[9px] font-black text-slate-400 uppercase">Detalles</button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="h-96 rounded-[3rem] bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 flex flex-col items-center justify-center text-slate-400 gap-4">
                        <Info size={32} />
                        <span className="text-[10px] font-black uppercase tracking-widest">Sin riesgos críticos detectados</span>
                    </div>
                )}
            </div>
        </EnterprisePageTemplate>
    );
}
