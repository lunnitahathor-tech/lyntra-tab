"use client";

import React, { useState } from 'react';
import { useRouter } from "next/navigation";
import { 
    Briefcase, 
    ArrowLeft, 
    Activity, 
    Calendar,
    ArrowRight,
    PieChart,
    Layers,
    Download,
    TrendingUp,
    Zap,
    Users,
    ShoppingCart,
    Clock,
    Target,
    ShieldCheck,
    AlertTriangle,
    Sparkles
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { motion, AnimatePresence } from 'framer-motion';
import { useToast } from "@/contexts/ToastContext";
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
} from 'recharts';

import { Shell } from "@/shared/components/v2/Shell";
import { KpiCard } from "@/shared/components/v2/KpiCard";
import { EmptyBadge } from "@/shared/components/v2/EmptyBadge";
import { T } from "@/shared/components/v2/tokens";

const cccData = [
    { month: 'Ene', dso: 45, dpo: 60, ccc: 35 },
    { month: 'Feb', dso: 42, dpo: 58, ccc: 34 },
    { month: 'Mar', dso: 48, dpo: 55, ccc: 43 },
    { month: 'Abr', dso: 40, dpo: 62, ccc: 28 },
    { month: 'May', dso: 38, dpo: 65, ccc: 23 },
    { month: 'Jun', dso: 42, dpo: 60, ccc: 32 },
];

const agingData = [
    { range: '0-30', clients: 85, suppliers: 92 },
    { range: '31-60', clients: 12, suppliers: 5 },
    { range: '61-90', clients: 2, suppliers: 2 },
    { range: '90+', clients: 1, suppliers: 1 },
];

import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";

// Removed local PremiumShell

export default function CapitalCirculantePage() {
    const router = useRouter();
    const { toast } = useToast();
    const [date, setDate] = useState("");

    const handleBack = () => router.push('/principal/analisis');

    return (
        <EnterprisePageTemplate
            title="Capital Circulante"
            description="EcoStream Energy · Ciclo de Conversión de Caja & Eficiencia DSO/DPO · Abr 2026"
            breadcrumb={["Análisis", "Capital Circulante"]}
            headerMetrics={
                <div className="flex gap-12">
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-[#C448FA]">DSO (Clientes)</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white">42 Días</div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-emerald-500">CCC (Ciclo Caja)</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white">32 Días</div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-amber-500">DPO (Proveedores)</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white">60 Días</div>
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
                        onClick={() => toast("Generando matriz de aging detallada asistida por IA...", "success")}
                        className="h-12 px-8 rounded-xl bg-[#C448FA] text-white text-[10px] font-black uppercase italic tracking-[0.2em] shadow-lg shadow-[#C448FA]/20 hover:scale-105 transition-all flex items-center gap-3"
                    >
                        <Download size={16} /> Reporte de Aging
                    </Button>
                </div>
            }
        >

            {/* KPI Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                    <KpiCard label="DSO (Clientes)" value={<EmptyBadge />} sub="Days Sales Outstanding" accent={T.green} />
                </motion.div>
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                    <KpiCard label="DPO (Proveedores)" value={<EmptyBadge />} sub="Days Payable Outstanding" accent={T.amber} />
                </motion.div>
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                    <KpiCard label="CCC (Ciclo Caja)" value={<EmptyBadge />} sub="Cash Conversion Cycle" accent={T.violet} />
                </motion.div>
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                    <KpiCard label="Vencido > 90" value={<EmptyBadge />} sub="Aging en riesgo" accent={T.red} />
                </motion.div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-12">
                <main className="xl:col-span-8 space-y-12">
                    {/* Efficiency Trend */}
                    <Shell className="p-10 space-y-10">
                        <div className="flex justify-between items-center">
                            <div className="space-y-1">
                                <h4 className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">Eficiencia en el Ciclo</h4>
                                <p className="text-[9px] font-black uppercase tracking-[0.3em] text-[#C448FA]">DSO vs DPO vs CCC consolidado L6M</p>
                            </div>
                            <div className="flex items-center gap-4 text-[10px] font-black text-slate-600 uppercase tracking-widest">
                                <Activity size={14} className="text-[#C448FA]" />
                                <span>Optimization Engine v5</span>
                            </div>
                        </div>

                        <div className="h-[350px] w-full mt-4">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={cccData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="colorCCC" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#C448FA" stopOpacity={0.15}/>
                                            <stop offset="95%" stopColor="#C448FA" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                                    <XAxis 
                                        dataKey="month" 
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: '#475569', fontSize: 10, fontWeight: '900' }}
                                        dy={15}
                                    />
                                    <YAxis 
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: '#475569', fontSize: 10, fontWeight: '900' }}
                                        tickFormatter={(val) => `${val} days`}
                                    />
                                    <Tooltip 
                                        contentStyle={{ backgroundColor: '#050505', border: '1px solid rgba(196,72,250,0.2)', borderRadius: '1.5rem' }}
                                        labelStyle={{ color: '#C448FA', fontWeight: '900', textTransform: 'uppercase', fontSize: '10px' }}
                                    />
                                    <Area type="monotone" dataKey="dso" stroke="#10b981" fillOpacity={0} strokeWidth={2} name="DSO" />
                                    <Area type="monotone" dataKey="dpo" stroke="#f59e0b" fillOpacity={0} strokeWidth={2} name="DPO" />
                                    <Area type="monotone" dataKey="ccc" stroke="#C448FA" fillOpacity={1} fill="url(#colorCCC)" strokeWidth={4} name="CCC" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </Shell>

                    {/* Aging Table Summary */}
                    <Shell>
                        <div className="p-10 space-y-10">
                            <div className="flex justify-between items-end">
                                <h4 className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">Matriz de Aging (Antigüedad)</h4>
                                <Badge className="bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-white/70 font-bold text-[8px] uppercase border-slate-300 dark:border-white/10 italic">Executive Summary</Badge>
                            </div>
                            <div className="overflow-x-auto rounded-[2.5rem] border border-slate-200 dark:border-white/5">
                                <table className="w-full text-left">
                                    <thead className="bg-slate-100 dark:bg-white/5 text-[9px] font-black uppercase tracking-widest text-slate-500 italic">
                                        <tr>
                                            <th className="px-8 py-6">Rango (Días)</th>
                                            <th className="px-8 py-6">Exposición Clientes</th>
                                            <th className="px-8 py-6">Exposición Proveedores</th>
                                            <th className="px-8 py-6 text-right">Neto</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {agingData.map((row) => (
                                            <tr key={row.range} className="group hover:bg-slate-50 dark:bg-white/[0.02] transition-colors">
                                                <td className="px-8 py-6 font-black italic text-slate-800 dark:text-white uppercase tracking-tighter">{row.range}</td>
                                                <td className="px-8 py-6">
                                                     <div className="flex items-center gap-3">
                                                         <div className="h-1.5 w-24 bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                                                             <div className="h-full bg-emerald-500" style={{ width: `${row.clients}%` }} />
                                                         </div>
                                                         <span className="text-[10px] font-bold text-slate-500">{row.clients}%</span>
                                                     </div>
                                                </td>
                                                <td className="px-8 py-6">
                                                     <div className="flex items-center gap-3">
                                                         <div className="h-1.5 w-24 bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                                                             <div className="h-full bg-amber-500" style={{ width: `${row.suppliers}%` }} />
                                                         </div>
                                                         <span className="text-[10px] font-bold text-slate-500">{row.suppliers}%</span>
                                                     </div>
                                                </td>
                                                <td className="px-8 py-6 text-right font-black italic text-slate-500 dark:text-white/70">
                                                    {row.range === '90+' ? <span className="text-rose-500">Alert</span> : 'Normal'}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </Shell>
                </main>

                <aside className="xl:col-span-4 space-y-8">
                     {/* Recommendation Engine */}
                     <Shell className="p-10 space-y-10 bg-gradient-to-br from-indigo-500/5 to-transparent border-indigo-500/20 group">
                        <div className="flex items-center gap-4">
                            <Sparkles className="text-indigo-400 group-hover:scale-110 transition-transform" size={20} />
                            <h5 className="text-[11px] font-black uppercase tracking-widest text-slate-800 dark:text-white italic">AI Strategy Advisor</h5>
                        </div>
                        <div className="space-y-6">
                            <div className="p-6 rounded-[1.5rem] bg-white dark:bg-black/40 border border-slate-200 dark:border-white/5 space-y-4">
                                <p className="text-[10px] font-black text-slate-500 dark:text-white/70 uppercase leading-relaxed tracking-wider">
                                    Sugerencia: <span className="text-[#C448FA]">Aumentar DPO</span> mediante negociación de pronto pago selectivo en categorías 'Maintenance' para liberar €120K en CCC.
                                </p>
                            </div>
                            <Button className="w-full h-14 rounded-2xl bg-[#C448FA] shadow-sm dark:shadow-[0_5px_20px_rgba(196,72,250,0.2)] text-white text-[10px] font-black uppercase italic tracking-widest hover:scale-[1.02] transition-all">
                                Ver Plan de Optimización
                            </Button>
                        </div>
                    </Shell>

                    {/* Operational Alerts */}
                    <Shell className="p-8 space-y-6">
                         <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <AlertTriangle className="text-rose-500" size={18} />
                                <h5 className="text-[10px] font-black uppercase tracking-widest text-slate-800 dark:text-white italic">Fricción Operativa</h5>
                            </div>
                            <Badge className="bg-rose-500/10 text-rose-500 text-[8px] uppercase font-black border-none">High Priority</Badge>
                         </div>
                         <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-white/5">
                             {[
                                 { item: 'Delayed Customer Pymts', count: '12 Items', risk: '€42K' },
                                 { item: 'Supplier Dispute: V5.1', count: '1 Item', risk: '€18K' },
                             ].map((err, i) => (
                                 <div key={i} className="flex justify-between items-center text-[10px]">
                                     <span className="font-black text-slate-500 uppercase tracking-tighter">{err.item}</span>
                                     <div className="flex items-center gap-3">
                                         <span className="text-slate-800 dark:text-white font-black italic">{err.count}</span>
                                         <span className="text-rose-500 font-bold">{err.risk}</span>
                                     </div>
                                 </div>
                             ))}
                         </div>
                    </Shell>

                    {/* Time Scale Control */}
                    <div className="p-6 rounded-[2rem] bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 flex flex-col gap-4">
                        <p className="text-[8px] font-black text-slate-700 uppercase tracking-widest italic text-center">Aggregation Scale</p>
                        <div className="flex gap-2 p-1 bg-white dark:bg-black rounded-xl border border-slate-200 dark:border-white/5">
                            {['M', 'Q', 'Y'].map(t => (
                                <button key={t} className={cn(
                                    "flex-1 py-3 rounded-lg text-[10px] font-black transition-all",
                                    t === 'M' ? "bg-[#C448FA]/20 text-[#C448FA]" : "text-slate-600 hover:text-white"
                                )}>{t}</button>
                            ))}
                        </div>
                    </div>
                </aside>
            </div>
        </EnterprisePageTemplate>
    );
}
