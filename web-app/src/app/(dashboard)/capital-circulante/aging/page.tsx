
"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
    History, ArrowLeft, RefreshCw, Search, Filter,
    ArrowRight, Users, ShieldCheck, AlertTriangle,
    CheckCircle2, Activity, BarChart3, BarChart,
    Layers, Clock, Download
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/contexts/ToastContext";
import { useCompany } from "@/contexts/CompanyContext";
import {
    BarChart as ReBarChart,
    Bar as ReBar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Cell
} from "recharts";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { Shell } from "@/shared/components/v2/Shell";

export default function AgingCirculantePage() {
    const router = useRouter();
    const { toast } = useToast();
    const { activeCompanyId, activeCompany } = useCompany();
    const handleBack = () => router.push('/capital-circulante');
    const [viewMode, setViewMode] = useState<'clientes' | 'proveedores'>('clientes');
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState<any>(null);

    useEffect(() => {
        async function fetchStats() {
            setLoading(true);
            try {
                const query = activeCompanyId && activeCompanyId !== 'all' ? `?company_id=${activeCompanyId}` : '';
                const res = await fetch(`/api/treasury/working-capital${query}`);
                const result = await res.json();
                if (result.success) {
                    setStats(result.data);
                }
            } catch (err) {
                console.error("Error fetching WC stats:", err);
            } finally {
                setLoading(false);
            }
        }
        fetchStats();
    }, [activeCompanyId]);

    const agingBuckets = stats?.aging || {};
    const chartData = [
        { range: 'Corriente', amount: agingBuckets.current || 0, color: '#BC13FE' },
        { range: '1-30 Días', amount: agingBuckets.days_1_30 || 0, color: '#A855F7' },
        { range: '31-60 Días', amount: agingBuckets.days_31_60 || 0, color: '#8B5CF6' },
        { range: '61-90 Días', amount: agingBuckets.days_61_90 || 0, color: '#F59E0B' },
        { range: '> 90 Días', amount: agingBuckets.over_90 || 0, color: '#EF4444' },
    ];

    const metrics = stats?.metrics || {};

    return (
        <EnterprisePageTemplate
            title="Antigüedad / Aging"
            description={`${activeCompanyId === 'all' ? 'Consolidación Global' : activeCompany?.name || '...'} · Real-Time AR/AP Maturity Mapping`}
            breadcrumb={["Capital Circulante", "Aging"]}
            headerMetrics={
                <div className="flex gap-12">
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-rose-500">Exposición Crítica</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">
                            {loading ? "..." : `€${((agingBuckets.over_90 || 0)/1000).toFixed(0)}K`}
                        </div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-[#BC13FE]">Deuda Corriente</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white">
                            {loading ? "..." : `€${((agingBuckets.current || 0)/1000).toFixed(0)}K`}
                        </div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-emerald-500">DSO Global</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white">
                            {loading ? "..." : `${metrics.dso || 0} d`}
                        </div>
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
                        onClick={() => toast("Cargando reporte de aging detallado...", "success")}
                        className="h-12 bg-[#BC13FE] hover:bg-[#A311DB] text-white text-[10px] font-black uppercase italic tracking-widest px-8 rounded-xl gap-2 shadow-lg shadow-[#BC13FE]/20 hover:scale-105 transition-all"
                    >
                        <Download size={14} /> PDF Report
                    </Button>
                </div>
            }
        >
            <div className="space-y-12">
                <Shell className="p-10 space-y-10">
                    <div className="flex justify-between items-center">
                        <h4 className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase italic">
                            Cubo de Antigüedad Consolidado
                        </h4>
                        <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest italic leading-relaxed max-w-xs text-right">
                             Basado en vencimientos operativos reales registrados en Lyntra OS.
                        </p>
                    </div>
                    
                    <div className="h-[400px] w-full mt-8">
                        <ResponsiveContainer width="100%" height="100%">
                            <ReBarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" vertical={false} />
                                <XAxis 
                                    dataKey="range" 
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
                                    cursor={{fill: 'rgba(255,255,255,0.02)'}}
                                    contentStyle={{ backgroundColor: '#050505', border: '1px solid rgba(188,19,254,0.2)', borderRadius: '1rem' }}
                                    itemStyle={{ color: '#fff', fontSize: '10px', fontWeight: '900', textTransform: 'uppercase' }}
                                />
                                <ReBar dataKey="amount" radius={[8, 8, 0, 0]}>
                                    {chartData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </ReBar>
                            </ReBarChart>
                        </ResponsiveContainer>
                    </div>
                </Shell>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {[
                        { label: 'Exposición Crítica (>90d)', value: `€${((agingBuckets.over_90 || 0)/1000).toFixed(0)}K`, sub: 'Acción Requerida', color: 'rose' },
                        { label: 'Deuda Corriente', value: `€${((agingBuckets.current || 0)/1000).toFixed(0)}K`, sub: `${loading ? "..." : (((agingBuckets.current||0)/(metrics.total_ar || 1))*100).toFixed(1)}% del Total`, color: 'emerald' },
                        { label: 'Average DSO', value: `${metrics.dso || 0} d`, sub: 'Eficiencia de Cobro', color: 'indigo' },
                    ].map((card, i) => (
                        <Shell key={i} className="p-8 space-y-4">
                            <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em]">{card.label}</p>
                            <div className="space-y-1">
                                <h3 className={cn("text-3xl font-black italic tracking-tighter uppercase", card.color === 'rose' ? 'text-rose-500' : 'text-slate-800 dark:text-white')}>
                                    {loading ? "..." : card.value}
                                </h3>
                                <p className="text-[8px] font-bold text-slate-700 uppercase tracking-widest">{card.sub}</p>
                            </div>
                        </Shell>
                    ))}
                </div>
                
                <Shell className="p-10">
                     <div className="flex flex-col items-center text-center space-y-6">
                         <div className="h-16 w-16 rounded-full bg-[#BC13FE]/5 border border-[#BC13FE]/10 flex items-center justify-center text-[#BC13FE]">
                             <Clock size={28} />
                         </div>
                         <div className="space-y-2">
                            <h3 className="text-[11px] font-black uppercase tracking-widest text-slate-800 dark:text-white italic">Governance Operativo Activo</h3>
                            <p className="text-[9px] font-bold text-slate-700 uppercase tracking-widest max-w-lg mx-auto leading-relaxed italic">
                                Sincronización continua de vencimientos con el motor de tesorería y el maestro global de contrapartidas.
                            </p>
                         </div>
                     </div>
                </Shell>
            </div>
        </EnterprisePageTemplate>
    );
}

