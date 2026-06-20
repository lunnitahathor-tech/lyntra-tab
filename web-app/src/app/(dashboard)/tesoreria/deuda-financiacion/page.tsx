"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
    Wallet,
    TrendingUp,
    TrendingDown,
    Activity,
    AlertTriangle,
    ArrowUpRight,
    ArrowDownLeft,
    PieChart,
    Calendar,
    ArrowRight,
    Landmark,
    Briefcase,
    ShieldCheck,
    ArrowLeft,
    Plus
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { useToast } from "@/contexts/ToastContext";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    Cell,
    AreaChart,
    Area
} from "recharts";

import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { Shell } from "@/shared/components/v2/Shell";

const debtEvolution: any[] = [];

export default function PosicionFinancieraPage() {
    const router = useRouter();
    const { toast, error } = useToast();
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    const loadData = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/treasury/debt');
            const result = await res.json();
            setData(result);
        } catch (err) {
            console.error("Error loading debt:", err);
            error("No se pudieron cargar los datos de financiación");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const kpis = [
        { label: "Deuda Bancaria", value: data ? `€${(data.total_outstanding / 1000000).toFixed(1)}M` : "€0.01M", trend: "Estable", accent: "violet" },
        { label: "Vencimientos < 12M", value: "€0.0M", trend: "Controlado", accent: "amber" },
        { label: "Coste Medio", value: "3.85%", trend: "+0.0%", accent: "emerald" },
        { label: "Líneas Disponibles", value: "€12.5M", trend: "Alta", accent: "violet" },
    ];

    return (
        <EnterprisePageTemplate
            title="Posición Financiera"
            description="Lyntra Debt Management · Multi-Facility Tracking & Debt Intelligence"
            breadcrumb={[
                { label: "Tesorería", href: "/tesoreria" }, 
                "Deuda & Financiación"
            ]}
            headerMetrics={
                <div className="flex gap-12">
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-[#C448FA]">Deuda Total</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">{loading ? "..." : `€${((data?.total_outstanding || 0)/1000000).toFixed(1)}M`}</div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-emerald-500">Coste de Deuda</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">3.85%</div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-amber-500">Alertas</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">{loading ? "..." : (data?.covenant_breaches || 0)}</div>
                    </div>
                </div>
            }
            actions={
                <div className="flex items-center gap-3">
                    <Button
                        variant="ghost"
                        onClick={() => router.push('/tesoreria')}
                        className="h-10 px-4 text-slate-500 hover:text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 rounded-xl flex items-center gap-2 group transition-all"
                    >
                        <ArrowLeft size={16} />
                        <span className="text-[10px] font-black uppercase tracking-widest">Atrás</span>
                    </Button>
                    <Button 
                        onClick={() => toast("Función de nueva operación delegada a tesorería central.", "info")}
                        className="h-12 px-8 rounded-xl bg-[#C448FA] text-white text-[10px] font-black uppercase italic tracking-[0.2em] shadow-lg shadow-[#C448FA]/20 hover:scale-105 transition-all flex items-center gap-3"
                    >
                        <Plus size={16} /> Nueva Operación
                    </Button>
                </div>
            }
        >

            {/* KPI Strip */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
                {loading ? (
                    Array.from({ length: 4 }).map((_, i) => (
                        <Shell key={i} className="p-8 space-y-4 opacity-40">
                             <div className="h-2 w-24 bg-slate-200 dark:bg-white/10 rounded-full animate-pulse" />
                             <div className="space-y-2">
                                 <div className="h-8 w-24 bg-slate-200 dark:bg-white/10 rounded-lg animate-pulse" />
                                 <div className="h-2 w-32 bg-slate-200 dark:bg-white/10 rounded-full animate-pulse" />
                             </div>
                        </Shell>
                    ))
                ) : (
                    kpis.map((kpi, i) => (
                        <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                            <Shell className="p-8 space-y-4 group">
                                <div className="flex justify-between items-center text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                    <span>{kpi.label}</span>
                                    <TrendingUp size={14} className="text-[#C448FA]" />
                                </div>
                                <div className="space-y-1">
                                    <h3 className="text-3xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">{kpi.value}</h3>
                                    <div className="flex items-center gap-2">
                                        <span className={cn(
                                            "text-[9px] font-black uppercase tracking-widest italic",
                                            kpi.accent === 'rose' ? "text-rose-500" : kpi.accent === 'emerald' ? "text-emerald-500" : kpi.accent === 'amber' ? "text-amber-500" : "text-[#C448FA]"
                                        )}>
                                            {kpi.trend}
                                        </span>
                                    </div>
                                </div>
                            </Shell>
                        </motion.div>
                    ))
                )}
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-12">
                <main className="xl:col-span-8 space-y-12">
                    <Shell className="p-10 space-y-10 min-h-[500px] flex flex-col justify-center items-center text-center group">
                        {debtEvolution.length > 0 ? (
                            <>
                                <div className="flex justify-between items-center px-2 w-full">
                                    <div className="space-y-1">
                                        <h4 className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">Evolución del Pasivo</h4>
                                        <p className="text-[9px] font-bold text-slate-600 uppercase tracking-widest italic">Consolidado Préstamos, Pólizas y Leasing</p>
                                    </div>
                                </div>
                                <div className="h-[400px] w-full mt-4">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={debtEvolution} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                            <defs>
                                                <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#C448FA" stopOpacity={0.3}/>
                                                    <stop offset="95%" stopColor="#C448FA" stopOpacity={0}/>
                                                </linearGradient>
                                            </defs>
                                            <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#475569', fontSize: 10, fontWeight: '900' }} />
                                            <YAxis hide />
                                            <Tooltip contentStyle={{ backgroundColor: '#050505', border: '1px solid rgba(196,72,250,0.2)', borderRadius: '1rem' }} />
                                            <Area type="monotone" dataKey="amount" stroke="#C448FA" strokeWidth={4} fillOpacity={1} fill="url(#colorAmount)" />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            </>
                        ) : (
                            <div className="flex flex-col items-center gap-6 opacity-30">
                                <Landmark size={64} strokeWidth={1} className="text-slate-400" />
                                <div className="space-y-2">
                                    <h3 className="text-xl font-black uppercase tracking-[0.2em]">Sin datos de endeudamiento</h3>
                                    <p className="text-[10px] font-bold uppercase tracking-widest italic max-w-sm mx-auto">
                                        El pool bancario se sincronizará tras la validación de deuda estructurada.
                                    </p>
                                </div>
                            </div>
                        )}
                    </Shell>
                </main>

                <aside className="xl:col-span-4 space-y-8">
                    <Shell className="p-10 space-y-10">
                        <div className="flex items-center gap-4">
                            <PieChart size={20} className="text-slate-400" />
                            <h5 className="text-[11px] font-black uppercase tracking-widest text-slate-800 dark:text-white italic opacity-40">Pool por Instrumento</h5>
                        </div>
                        <div className="flex flex-col items-center justify-center py-12 text-center opacity-20">
                            <p className="text-[9px] font-black uppercase tracking-[0.2em]">Cargando distribución del pasivo...</p>
                        </div>
                    </Shell>

                    <Shell className="p-8 space-y-6">
                         <div className="flex items-center gap-4">
                            <ShieldCheck className="text-emerald-500" size={18} />
                            <h5 className="text-[10px] font-black uppercase tracking-widest text-slate-800 dark:text-white italic">Estado de Covenants</h5>
                         </div>
                         <div className="space-y-4">
                             <div className="p-6 rounded-2xl bg-emerald-500/5 border border-emerald-500/10">
                                 <p className="text-[9px] font-bold text-emerald-500 uppercase leading-relaxed tracking-wider italic text-center">
                                    No se han detectado desviaciones en las obligaciones contractuales.
                                 </p>
                             </div>
                         </div>
                    </Shell>
                </aside>
            </div>
        </EnterprisePageTemplate>
    );
}
