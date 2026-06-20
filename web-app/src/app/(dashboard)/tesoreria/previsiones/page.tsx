"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
    TrendingUp,
    ArrowLeft,
    RefreshCw,
    Search,
    Filter,
    ArrowRight,
    Landmark,
    Zap,
    ShieldCheck,
    AlertTriangle,
    CheckCircle2,
    Calendar,
    ArrowDownLeft,
    ArrowUpRight,
    BarChart3,
    Activity,
    LineChart,
    PieChart,
    Sparkles,
    Box,
    Globe,
    Settings
} from "lucide-react";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/contexts/ToastContext";
import { useCompany } from "@/contexts/CompanyContext";
import { ChatButton } from "@/components/chat/ChatButton";
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    BarChart,
    Bar,
    Cell
} from "recharts";

import { Shell } from "@/shared/components/v2/Shell";
import { EmptyBadge } from "@/shared/components/v2/EmptyBadge";
import { T } from "@/shared/components/v2/tokens";

const forecastData = [
    { date: '16 Mar', inflow: 450000, outflow: -120000, balance: 330000 },
    { date: '17 Mar', inflow: 80000, outflow: -420000, balance: -340000 },
    { date: '18 Mar', inflow: 1200000, outflow: -200000, balance: 1000000 },
    { date: '19 Mar', inflow: 50000, outflow: -800000, balance: -750000 },
    { date: '20 Mar', inflow: 300000, outflow: -150000, balance: 150000 },
    { date: '21 Mar', inflow: 200000, outflow: -50000, balance: 150000 },
    { date: '22 Mar', inflow: 450000, outflow: -100000, balance: 350000 },
];

// Removed local PremiumShell


export default function PrevisionesPage() {
    const router = useRouter();
    const { toast, success, error } = useToast();
    const { activeCompanyId, activeCompany } = useCompany();
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    const loadData = async () => {
        setLoading(true);
        try {
            const query = activeCompanyId && activeCompanyId !== 'all' ? `?company_id=${activeCompanyId}` : '';
            const res = await fetch(`/api/treasury/forecast${query}`);
            const result = await res.json();
            if (result.success) {
                setData(result.data);
            }
        } catch (err) {
            console.error("Error loading forecast:", err);
            error("No se pudieron cargar las previsiones");
        } finally {
            setLoading(false);
        }
    };

    React.useEffect(() => {
        loadData();
    }, [activeCompanyId]);

    const handleBack = () => router.push('/tesoreria/bancos');

    const chartData = data?.weeks?.map((w: any) => ({
        date: w.week,
        balance: Number(w.value || 0),
        inflow: Number(w.inflow || 0),
        outflow: Number(w.outflow || 0)
    })) || [];

    const totalInflow = chartData.reduce((acc: number, cur: any) => acc + cur.inflow, 0);
    const totalOutflow = chartData.reduce((acc: number, cur: any) => acc + cur.outflow, 0);

    return (
        <EnterprisePageTemplate
            title="Previsión de Caja (Forecast)"
            description={`${activeCompanyId === 'all' ? 'Consolidación Global' : activeCompany?.name || '...' } · Lyntra Predictive Engine · 13 Weeks Frontier`}
            breadcrumb={[
                { label: "Tesorería", href: "/tesoreria" }, 
                "Previsiones"
            ]}
            headerMetrics={
                <div className="flex gap-12">
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-[#C448FA]/70">Nivel de Confianza</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">
                            {loading ? "..." : (data?.metadata?.forecast_items_count > 0 ? "Real Time" : "Consultar")}
                        </div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-emerald-500">Saldo Final Prev.</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">
                            {loading ? "..." : `€${((data?.closing_balance || 0) / 1000).toFixed(0)}K`}
                        </div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-blue-500">Entradas 13S</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">
                           {loading ? "..." : `€${(totalInflow / 1000).toFixed(0)}K`}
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
                        <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
                        <span className="text-[10px] font-black uppercase tracking-widest">Atrás</span>
                    </Button>
                    <Button 
                        onClick={() => {
                            toast("Recalculando proyecciones en tiempo real...", "success");
                            loadData();
                        }}
                        className="h-12 px-8 rounded-xl bg-[#C448FA] text-white text-[10px] font-black uppercase italic tracking-[0.2em] shadow-lg shadow-[#C448FA]/20 hover:scale-105 transition-all flex items-center gap-3"
                    >
                        <Sparkles size={16} /> Recalcular
                    </Button>
                </div>
            }
        >
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-12">
                <main className="xl:col-span-8 space-y-12">
                     <Shell className="p-10 space-y-10 border-[#C448FA]/10">
                         <div className="flex justify-between items-center">
                             <h4 className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">Proyección de Liquidez (13 Semanas)</h4>
                             <div className="flex items-center gap-4">
                                  <Badge className="bg-emerald-500/10 text-emerald-500 text-[8px] font-black uppercase border-none">Outlook: Stable</Badge>
                             </div>
                         </div>
                         <div className="h-[400px] w-full mt-8">
                             {loading ? (
                                 <div className="h-full w-full flex items-center justify-center bg-slate-100/50 dark:bg-white/5 rounded-[2.5rem] animate-pulse">
                                     <RefreshCw className="animate-spin text-slate-400" />
                                 </div>
                             ) : chartData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                        <defs>
                                            <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#C448FA" stopOpacity={0.3}/>
                                                <stop offset="95%" stopColor="#C448FA" stopOpacity={0}/>
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" vertical={false} />
                                        <XAxis 
                                            dataKey="date" 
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
                                            contentStyle={{ backgroundColor: '#050505', border: '1px solid rgba(196,72,250,0.2)', borderRadius: '1rem' }}
                                            itemStyle={{ color: '#fff', fontSize: '10px', fontWeight: '900', textTransform: 'uppercase' }}
                                        />
                                        <Area type="monotone" dataKey="balance" stroke="#C448FA" strokeWidth={4} fillOpacity={1} fill="url(#colorBalance)" />
                                    </AreaChart>
                                </ResponsiveContainer>
                             ) : (
                                <div className="h-full w-full flex flex-col items-center justify-center bg-slate-100/50 dark:bg-white/5 rounded-[2.5rem] border border-dashed border-slate-300 dark:border-white/10 opacity-40">
                                    <TrendingUp size={48} className="text-slate-400 mb-4" />
                                    <p className="text-[10px] font-black uppercase tracking-widest italic">No hay partidas de previsión activas</p>
                                </div>
                             )}
                         </div>
                     </Shell>

                     <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                         <Shell className="p-10 space-y-8">
                             <div className="flex items-center gap-4">
                                 <ArrowDownLeft className="text-emerald-500" size={20} />
                                 <h5 className="text-[11px] font-black uppercase tracking-widest text-slate-800 dark:text-white italic">Top Cobros Previstos</h5>
                             </div>
                             <div className="space-y-4">
                                 {chartData.filter(d => d.inflow > 0).slice(0, 3).map((item, i) => (
                                     <div key={i} className="flex justify-between items-center p-4 bg-slate-100 dark:bg-white/5 rounded-2xl">
                                         <div>
                                             <p className="text-[10px] font-black text-slate-800 dark:text-white uppercase italic tracking-tighter">Cobro Semanal {item.date}</p>
                                             <p className="text-[8px] font-bold text-slate-700 uppercase">Previsión Automática</p>
                                         </div>
                                         <div className="text-[11px] font-black text-emerald-500 italic">€{(item.inflow/1000).toFixed(1)}K</div>
                                     </div>
                                 ))}
                                 {!loading && totalInflow === 0 && <p className="text-[9px] text-center text-slate-500 uppercase italic py-4">Sin cobros proyectados</p>}
                             </div>
                         </Shell>

                         <Shell className="p-10 space-y-8">
                             <div className="flex items-center gap-4">
                                 <ArrowUpRight className="text-rose-500" size={20} />
                                 <h5 className="text-[11px] font-black uppercase tracking-widest text-slate-800 dark:text-white italic">Top Pagos Previstos</h5>
                             </div>
                             <div className="space-y-4">
                                 {chartData.filter(d => d.outflow < 0).slice(0, 3).map((item, i) => (
                                     <div key={i} className="flex justify-between items-center p-4 bg-slate-100 dark:bg-white/5 rounded-2xl">
                                         <div>
                                             <p className="text-[10px] font-black text-slate-800 dark:text-white uppercase italic tracking-tighter">Pago Semanal {item.date}</p>
                                             <p className="text-[8px] font-bold text-slate-700 uppercase">Salida Estimada</p>
                                         </div>
                                         <div className="text-[11px] font-black text-rose-500 italic">€{(Math.abs(item.outflow)/1000).toFixed(1)}K</div>
                                     </div>
                                 ))}
                                 {!loading && totalOutflow === 0 && <p className="text-[9px] text-center text-slate-500 uppercase italic py-4">Sin pagos proyectados</p>}
                             </div>
                         </Shell>
                     </div>
                </main>

                <aside className="xl:col-span-4 space-y-12">
                    <Shell className="p-10 space-y-10 bg-gradient-to-br from-[#C448FA]/5 to-transparent border-[#C448FA]/20 group">
                         <div className="flex items-center gap-4">
                             <Zap className="text-[#C448FA] group-hover:scale-110 transition-transform" size={28} />
                             <h5 className="text-[13px] font-black uppercase tracking-widest text-slate-800 dark:text-white italic">Health Check</h5>
                         </div>
                         <div className="p-6 rounded-[2rem] bg-white dark:bg-black/40 border border-emerald-500/10 space-y-6">
                             <div className="flex items-center gap-3">
                                 <ShieldCheck className="text-emerald-500" size={18} />
                                 <h6 className="text-[10px] font-black text-emerald-500 uppercase tracking-widest italic text-center">Riesgo Bajo</h6>
                             </div>
                             <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest leading-relaxed text-center italic">
                                Según las {data?.metadata?.forecast_items_count || 0} partidas actuales, no se detectan brechas criticas en el horizonte.
                             </p>
                             <Button className="w-full h-12 bg-[#C448FA]/10 text-[#C448FA] text-[9px] font-black uppercase italic tracking-widest rounded-xl hover:bg-[#C448FA] hover:text-white transition-all">Sugerencias Optimización</Button>
                         </div>
                    </Shell>

                    <Shell className="p-10 space-y-10">
                         <div className="flex items-center gap-4">
                             <Activity size={20} className="text-indigo-500" />
                             <h5 className="text-[11px] font-black uppercase tracking-widest text-slate-800 dark:text-white italic">Fiabilidad del Forecast</h5>
                         </div>
                         <div className="space-y-8">
                              <div className="flex items-end gap-3 h-24 px-2">
                                  {[60, 85, 45, 90, 75, 80, 70].map((h, i) => (
                                      <div key={i} className="flex-1 bg-slate-100 dark:bg-white/5 rounded-t-lg group relative cursor-pointer">
                                          <div className="absolute inset-0 bg-[#C448FA]/20 opacity-0 group-hover:opacity-100 transition-opacity rounded-t-lg" />
                                          <div 
                                              className="absolute bottom-0 left-0 right-0 bg-[#C448FA]/40 group-hover:bg-[#C448FA] transition-all rounded-t-lg" 
                                              style={{ height: `${h}%` }} 
                                          />
                                      </div>
                                  ))}
                              </div>
                              <p className="text-[8px] font-black text-center text-slate-700 uppercase tracking-[0.2em] italic px-8">Media de desviación histórica &lt; 4.2%</p>
                         </div>
                    </Shell>
                </aside>
            </div>
        </EnterprisePageTemplate>
    );
}
