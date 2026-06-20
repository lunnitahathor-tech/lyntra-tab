
"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
    TrendingUp, ArrowLeft, RefreshCw, Search, Filter,
    ArrowRight, Users, ShieldCheck, AlertTriangle,
    CheckCircle2, Activity, LineChart, Calendar, Zap,
    History, FileSearch, BarChart3
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/contexts/ToastContext";
import { useCompany } from "@/contexts/CompanyContext";
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Legend
} from "recharts";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { Shell } from "@/shared/components/v2/Shell";

export default function PrevisionCirculantePage() {
    const router = useRouter();
    const { toast } = useToast();
    const { activeCompanyId, activeCompany } = useCompany();
    const handleBack = () => router.push('/capital-circulante');
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState<any>(null);

    async function loadData() {
        setLoading(true);
        try {
            const query = activeCompanyId && activeCompanyId !== 'all' ? `?company_id=${activeCompanyId}` : '';
            const res = await fetch(`/api/treasury/working-capital${query}`);
            const data = await res.json();
            if (data.success) {
                setStats(data.data);
            }
        } catch (err) {
            console.error("Error loading forecast:", err);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadData();
    }, [activeCompanyId]);

    const forecastData = stats?.projections || [];
    const metrics = stats?.metrics || {};

    return (
        <EnterprisePageTemplate
            title="Previsión de Circulante"
            description={`${activeCompanyId === 'all' ? 'Consolidación Global' : activeCompany?.name || '...'} · Cash In/Out Projection & Liquidity Gap`}
            breadcrumb={["Capital Circulante", "Previsión"]}
            headerMetrics={
                <div className="flex gap-12">
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-slate-500">Pico Salida</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">
                            {loading ? "..." : `€${((metrics.total_ap || 0)/1000).toFixed(0)}K`}
                        </div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-[#BC13FE]">Surplus Real</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">
                           {loading ? "..." : `€${((metrics.net_wc || 0)/1000).toFixed(0)}K`}
                        </div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-emerald-500">Fiabilidad</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">98%</div>
                    </div>
                </div>
            }
            actions={
                <div className="flex items-center gap-3">
                    <Button
                        variant="ghost"
                        onClick={handleBack}
                        className="h-10 px-4 text-slate-500 hover:text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 rounded-xl flex items-center gap-2 group transition-all"
                    >
                        <ArrowLeft size={16} />
                        <span className="text-[10px] font-black uppercase tracking-widest">Atrás</span>
                    </Button>
                    <Button 
                        onClick={() => loadData()}
                        className="h-12 px-8 rounded-xl bg-[#BC13FE] text-white text-[10px] font-black uppercase italic tracking-widest shadow-lg shadow-[#BC13FE]/20 hover:scale-105 transition-all"
                    >
                        <RefreshCw size={14} className={cn("mr-2", loading && "animate-spin")} /> Recalcular Forecast
                    </Button>
                </div>
            }
        >
            <div className="space-y-12">
                <Shell className="p-10 space-y-10">
                    <div className="flex justify-between items-center">
                        <h4 className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase italic">
                            Proyección de Flujos Operativos (Próximos 42 Días)
                        </h4>
                        <div className="flex items-center gap-6">
                            <div className="flex items-center gap-2">
                                <span className="h-2 w-2 rounded-full bg-[#BC13FE]" />
                                <span className="text-[7px] font-black text-slate-500 uppercase tracking-widest">Cobros</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="h-2 w-2 rounded-full bg-slate-700 dark:bg-white/20" />
                                <span className="text-[7px] font-black text-slate-500 uppercase tracking-widest">Pagos</span>
                            </div>
                        </div>
                    </div>
                    
                    <div className="h-[400px] w-full mt-8">
                        {loading ? (
                            <div className="h-full w-full flex items-center justify-center opacity-30">
                                <div className="text-[10px] font-black uppercase tracking-widest animate-pulse">Analizando serie temporal...</div>
                            </div>
                        ) : (
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={forecastData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="colorCobros" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#BC13FE" stopOpacity={0.3}/>
                                            <stop offset="95%" stopColor="#BC13FE" stopOpacity={0}/>
                                        </linearGradient>
                                        <linearGradient id="colorPagos" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#475569" stopOpacity={0.3}/>
                                            <stop offset="95%" stopColor="#475569" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" vertical={false} />
                                    <XAxis 
                                        dataKey="name" 
                                        axisLine={false} 
                                        tickLine={false} 
                                        tick={{ fill: '#475569', fontSize: 10, fontWeight: '900' }}
                                    />
                                    <YAxis 
                                        axisLine={false} 
                                        tickLine={false} 
                                        tick={{ fill: '#475569', fontSize: 10, fontWeight: '900' }}
                                        tickFormatter={(v) => `€${v/1000}K`}
                                    />
                                    <Tooltip 
                                        contentStyle={{ backgroundColor: '#050505', border: '1px solid rgba(188,19,254,0.1)', borderRadius: '1rem' }}
                                        itemStyle={{ fontSize: '10px', fontWeight: '900', textTransform: 'uppercase' }}
                                    />
                                    <Area type="monotone" dataKey="cobros" stroke="#BC13FE" strokeWidth={3} fillOpacity={1} fill="url(#colorCobros)" />
                                    <Area type="monotone" dataKey="pagos" stroke="#475569" strokeWidth={3} fillOpacity={1} fill="url(#colorPagos)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                </Shell>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[
                        { label: 'Excedente Neto WC', value: `€${((metrics.net_wc || 0)/1000).toFixed(0)}K`, sub: 'Saldo AR - AP', accent: 'emerald' },
                        { label: 'DSO Objetivo', value: `${metrics.dso || 0} d`, sub: 'Target Operativo', accent: 'violet' },
                        { label: 'DPO Promedio', value: `${metrics.dpo || 0} d`, sub: 'Ciclo de Pago', accent: 'indigo' },
                        { label: 'Fiabilidad', value: '98%', sub: 'Nivel Confianza', accent: 'amber' },
                    ].map((kpi, i) => (
                        <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                            <Shell className="p-8 space-y-4 group hover:border-[#BC13FE]/20 transition-all">
                                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{kpi.label}</p>
                                <div className="space-y-1">
                                    <h3 className="text-3xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase tracking-tighter italic">
                                        {loading ? "..." : kpi.value}
                                    </h3>
                                    <div className="flex items-center gap-2">
                                        <span className="text-[8px] font-bold text-slate-700 uppercase tracking-widest italic">{kpi.sub}</span>
                                    </div>
                                </div>
                            </Shell>
                        </motion.div>
                    ))}
                </div>

                <Shell className="p-10 space-y-8 border-[#BC13FE]/10">
                    <div className="flex flex-col items-center text-center space-y-6">
                         <div className="h-16 w-16 rounded-full bg-[#BC13FE]/5 border border-[#BC13FE]/10 flex items-center justify-center text-[#BC13FE]">
                             <Zap size={28} />
                         </div>
                         <div className="space-y-2">
                            <h3 className="text-[11px] font-black uppercase tracking-widest text-slate-800 dark:text-white italic">Motor de Previsión Activo</h3>
                            <p className="text-[9px] font-bold text-slate-700 uppercase tracking-widest max-w-lg mx-auto leading-relaxed italic">
                                Calculando gaps de liquidez basados en el libro auxiliar de facturas y los vencimientos del maestro de tesorería.
                            </p>
                         </div>
                    </div>
                </Shell>
            </div>
        </EnterprisePageTemplate>
    );
}

