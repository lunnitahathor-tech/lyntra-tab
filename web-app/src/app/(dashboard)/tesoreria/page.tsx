"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
    Landmark,
    RefreshCw,
    CreditCard,
    Search,
    Plus,
    Wallet,
    CheckSquare,
    TrendingUp,
    ArrowRight,
    Zap,
    Globe,
    Filter,
    Download,
    PieChart,
    AlertTriangle,
    ArrowUpRight,
    ArrowDownLeft,
    ChevronRight,
    LayoutDashboard,
    History,
    Settings
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
    Cell
} from "recharts";
import { Shell } from "@/shared/components/v2/Shell";
import { KpiCard } from "@/shared/components/v2/KpiCard";
import { EmptyBadge } from "@/shared/components/v2/EmptyBadge";
import { T } from "@/shared/components/v2/tokens";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { useCompany } from "@/contexts/CompanyContext";


export default function PosicionGlobalEmpresa() {
    const router = useRouter();
    const { toast } = useToast();
    const { activeCompanyId, activeCompany } = useCompany();
    const [loading, setLoading] = useState(true);
    const [kpis, setKpis] = useState<any>(null);
    const [forecast, setForecast] = useState<any[]>([]);
    const [accounts, setAccounts] = useState<any[]>([]);

    useEffect(() => {
        async function fetchData() {
            setLoading(true);
            try {
                const query = activeCompanyId && activeCompanyId !== 'all' ? `?company_id=${activeCompanyId}` : '';
                const posRes = await fetch(`/api/dashboard/global-position${query}`);
                const posData = await posRes.json();
                
                if (posRes.ok) {
                    setKpis(posData.kpis);
                    setAccounts(posData.accounts || []);
                }

                const forRes = await fetch(`/api/treasury/forecast${query}`);
                const forData = await forRes.json();
                if (forRes.ok && forData.success) {
                    setForecast(forData.data.weeks || []);
                }

            } catch (err) {
                console.error("Error fetching treasury data:", err);
            } finally {
                setLoading(false);
            }
        }
        fetchData();
    }, [activeCompanyId]);

    // Simple aggregation for bank mix
    const bankMix = accounts.reduce((acc: any, curr: any) => {
        const bank = curr.bank_name || 'Otros';
        acc[bank] = (acc[bank] || 0) + Number(curr.balance || 0);
        return acc;
    }, {});

    const sortedBanks = Object.entries(bankMix)
        .sort(([, a]: any, [, b]: any) => b - a)
        .slice(0, 3);

    return (
        <EnterprisePageTemplate
            title="Tesorería Global"
            description={`${activeCompanyId === 'all' ? 'Consolidado Multicompañía' : activeCompany?.name || 'Cargando...'} · Executive Cash Vision · ${new Date().toLocaleDateString('es-ES', { month: 'short', year: 'numeric' })}`}
            breadcrumb={["Tesorería"]}
            headerMetrics={
                <div className="flex gap-12">
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-primary">Saldo Total Consol.</div>
                        <div className="text-xl font-black italic tracking-tighter text-prim uppercase">
                            {loading ? "..." : `€${((kpis?.totalBalance || 0) / 1000000).toFixed(2)}M`}
                        </div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-emerald-500">Disponible Real</div>
                        <div className="text-xl font-black italic tracking-tighter text-prim uppercase">
                            {loading ? "..." : `€${((kpis?.totalBalance || 0) / 1000000).toFixed(2)}M`}
                        </div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-rose-500">Saldo Objetivo</div>
                        <div className="text-xl font-black italic tracking-tighter text-prim uppercase">
                            {loading ? "..." : "---"}
                        </div>
                    </div>
                </div>
            }
            actions={
                <div className="flex items-center gap-3">
                    <Button 
                        onClick={() => router.push('/tesoreria/bancos')}
                        className="h-12 px-6 rounded-xl bg-white dark:bg-white/5 text-black dark:text-white text-[10px] font-black uppercase italic tracking-widest hover:bg-slate-100 transition-all flex items-center gap-2 shadow-sm border border-slate-200 dark:border-white/10"
                    >
                        <Landmark size={16} /> Gestionar Bancos
                    </Button>
                    <Button 
                        onClick={() => {
                            toast("Sincronizando posiciones bancarias...", "success");
                            // Logic here
                        }}
                        className="h-12 px-6 rounded-xl bg-[#BC13FE] text-white text-[10px] font-black uppercase italic tracking-widest shadow-lg shadow-[#BC13FE]/20 hover:scale-105 transition-all flex items-center gap-2"
                    >
                        <RefreshCw size={16} /> Sincronizar
                    </Button>
                </div>
            }
        >
            <div className="space-y-12">
                {/* Secondary KPIs / Quick Highlights */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                        <KpiCard 
                            label="Saldo Total Consol." 
                            value={loading ? "..." : `€${((kpis?.totalBalance || 0) / 1000).toFixed(0)}K`} 
                            sub={`${kpis?.accountCount || 0} Cuentas Activas`} 
                            accent={T.violet} 
                        />
                    </motion.div>
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                        <KpiCard 
                            label="Previsión 7d" 
                            value={loading ? "..." : "€---"} 
                            sub="Net Cash Flow" 
                            accent={T.green} 
                        />
                    </motion.div>
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                        <KpiCard 
                            label="Alerta Liquidez" 
                            value={loading ? "..." : "Ninguna"} 
                            sub="Umbrales de Riesgo" 
                            accent={T.red} 
                        />
                    </motion.div>
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                        <KpiCard 
                            label="Fiabilidad" 
                            value={loading ? "..." : "---"} 
                            sub="Forecast Engine" 
                            accent={T.amber} 
                        />
                    </motion.div>
                </div>

                {/* Tier 2: Aggregated Vision & Charts */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-12">
                    <div className="xl:col-span-8">
                        <Shell className="p-10 space-y-10 border-primary/10 bg-surf shadow-xl shadow-primary/5">
                            <div className="flex justify-between items-center px-2">
                                <div className="space-y-1">
                                    <h4 className="text-xl font-black italic tracking-tighter text-prim uppercase">Evolución de Liquidez</h4>
                                    <p className="text-[9px] font-bold text-mut uppercase tracking-widest italic opacity-60">Forecast a 13 Semanas</p>
                                </div>
                            </div>
                            <div className="h-[350px] w-full mt-4">
                                {loading ? (
                                    <div className="h-full w-full flex items-center justify-center opacity-20"><RefreshCw className="animate-spin" /></div>
                                ) : forecast.length > 0 ? (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={forecast}>
                                            <XAxis 
                                                dataKey="week" 
                                                axisLine={false} 
                                                tickLine={false} 
                                                tick={{ fill: '#475569', fontSize: 9, fontWeight: '900' }} 
                                            />
                                            <YAxis 
                                                axisLine={false} 
                                                tickLine={false} 
                                                tick={{ fill: '#475569', fontSize: 9, fontWeight: '900' }}
                                                tickFormatter={(v) => `${(v/1000).toFixed(0)}k`}
                                            />
                                            <Tooltip 
                                                contentStyle={{ backgroundColor: '#000', border: 'none', borderRadius: '12px' }}
                                                itemStyle={{ color: '#fff', fontSize: '10px', fontWeight: '900' }}
                                            />
                                            <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                                                {forecast.map((entry, index) => (
                                                    <Cell key={index} fill={entry.value < 0 ? '#f43f5e' : '#BC13FE'} fillOpacity={0.8} />
                                                ))}
                                            </Bar>
                                        </BarChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <div className="h-full w-full bg-surf-2 rounded-[2.5rem] border border-border-subtle flex flex-col items-center justify-center opacity-40 gap-6">
                                         <TrendingUp size={48} className="text-mut" strokeWidth={1} />
                                         <p className="text-[10px] font-black uppercase text-mut tracking-[0.5em] italic">Sin datos de previsión suficientes</p>
                                    </div>
                                )}
                            </div>
                        </Shell>
                    </div>

                    <div className="xl:col-span-4 space-y-8">
                        <Shell className="p-10 space-y-8 min-h-[250px] border-[#BC13FE]/10">
                             <div className="flex items-center gap-4 mb-4">
                                <PieChart size={24} className="text-primary" />
                                <h5 className="text-[11px] font-black uppercase tracking-widest text-slate-500 italic">Mix por Entidad (Top 3)</h5>
                            </div>
                            <div className="space-y-6">
                                {sortedBanks.map(([bank, balance]: any, i) => (
                                    <div key={i} className="space-y-2">
                                        <div className="flex justify-between items-end">
                                            <span className="text-[10px] font-black uppercase italic text-slate-800 dark:text-white">{bank}</span>
                                            <span className="text-[10px] font-black text-primary">€{(balance/1000).toFixed(0)}K</span>
                                        </div>
                                        <div className="h-1 w-full bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                                            <div 
                                                className="h-full bg-primary" 
                                                style={{ width: `${(balance / (kpis?.totalBalance || 1)) * 100}%` }} 
                                            />
                                        </div>
                                    </div>
                                ))}
                                {sortedBanks.length === 0 && (
                                    <p className="text-[9px] font-black uppercase tracking-[0.2em] text-center opacity-30 mt-10">Sin desglose disponible</p>
                                )}
                            </div>
                        </Shell>

                        <Shell className="p-8 space-y-6 border-rose-500/10 bg-gradient-to-br from-rose-500/5 to-transparent">
                             <div className="flex items-center justify-between">
                                 <div className="flex items-center gap-3">
                                    <AlertTriangle className="text-rose-500" size={18} />
                                    <h5 className="text-[10px] font-black uppercase tracking-widest text-rose-500 italic">Alertas Críticas</h5>
                                 </div>
                             </div>
                             <div className="space-y-4">
                                 {kpis?.totalBalance < 0 ? (
                                     <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 text-[9px] font-black uppercase italic">
                                         Saldo consolidado negativo
                                     </div>
                                 ) : (
                                     <div className="p-6 rounded-2xl border border-dashed border-emerald-500/20 flex flex-col items-center justify-center">
                                         <CheckSquare className="text-emerald-500/30 mb-2" />
                                         <p className="text-[8px] font-black uppercase italic tracking-widest text-emerald-500/60">Posición Estable</p>
                                     </div>
                                 )}
                             </div>
                        </Shell>
                    </div>
                </div>

                {/* Tier 3: Quick Actions Grid */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
                    {[
                        { label: 'Bancos', icon: Landmark, href: '/tesoreria/bancos', color: 'violet' },
                        { label: 'Transacciones', icon: History, href: '/tesoreria/movimientos', color: 'emerald' },
                        { label: 'Transferencias', icon: Zap, href: '/tesoreria/transferencias', color: 'amber' },
                        { label: 'Pagos', icon: CreditCard, href: '/tesoreria/pagos-remesas', color: 'rose' },
                        { label: 'Conciliación', icon: CheckSquare, href: '/tesoreria/conciliacion', color: 'indigo' },
                        { label: 'Ajustes', icon: Settings, href: '/tesoreria/configuracion', color: 'slate' },
                    ].map((action, i) => (
                        <motion.div 
                            key={i} 
                            whileHover={{ scale: 1.02, y: -5 }} 
                            whileTap={{ scale: 0.98 }}
                            onClick={() => router.push(action.href)}
                            className="cursor-pointer"
                        >
                            <Shell className="p-8 flex flex-col items-center justify-center gap-4 group bg-surf hover:bg-surf-2 border-border-subtle transition-all shadow-lg shadow-black/5">
                                <div className={cn(
                                    "h-14 w-14 rounded-2xl flex items-center justify-center transition-all shadow-xl group-hover:rotate-6",
                                    action.color === 'violet' ? "bg-primary/10 text-primary" : 
                                    action.color === 'emerald' ? "bg-emerald-500/10 text-emerald-500" :
                                    action.color === 'amber' ? "bg-amber-500/10 text-amber-500" :
                                    action.color === 'rose' ? "bg-rose-500/10 text-rose-500" :
                                    "bg-muted text-mut"
                                )}>
                                    <action.icon size={24} />
                                </div>
                                <span className="text-[10px] font-black uppercase text-mut group-hover:text-primary tracking-widest italic transition-colors text-center">{action.label}</span>
                                <ArrowRight size={14} className="text-primary opacity-0 group-hover:opacity-100 transition-all -mt-1" />
                            </Shell>
                        </motion.div>
                    ))}
                </div>
            </div>
        </EnterprisePageTemplate>
    );
}
