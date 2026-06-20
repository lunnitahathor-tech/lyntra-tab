"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
    Wallet,
    ArrowLeft,
    Download,
    RefreshCw,
    TrendingUp,
    Zap,
    Globe,
    Landmark,
    Search,
    Filter,
    ArrowRight,
    PieChart,
    Activity,
    ShieldCheck,
    AlertTriangle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/contexts/ToastContext";
import { useCompany } from "@/contexts/CompanyContext";
import { ChatButton } from "@/components/chat/ChatButton";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { Shell } from "@/shared/components/v2/Shell";


export default function PosicionGlobalPage() {
    const router = useRouter();
    const { toast } = useToast();
    const { activeCompanyId, activeCompany } = useCompany();
    const [loading, setLoading] = useState(true);
    const [kpis, setKpis] = useState<any>(null);
    const [accounts, setAccounts] = useState<any[]>([]);

    useEffect(() => {
        async function fetchAccounts() {
            setLoading(true);
            try {
                const query = activeCompanyId && activeCompanyId !== 'all' ? `?company_id=${activeCompanyId}` : '';
                const res = await fetch(`/api/dashboard/global-position${query}`);
                if (res.ok) {
                    const data = await res.json();
                    setAccounts(data.accounts || []);
                    setKpis(data.kpis);
                }
            } catch (err) {
                console.error("Error fetching accounts:", err);
            } finally {
                setLoading(false);
            }
        }
        fetchAccounts();
    }, [activeCompanyId]);

    const handleBack = () => router.push('/tesoreria');

    return (
        <EnterprisePageTemplate
            title="Posición Global Detallada"
            description={`${activeCompanyId === 'all' ? 'Consolidado Global' : activeCompany?.name || '...' } · Multi-Bank Balance Consolidation & Liquidity Radar`}
            breadcrumb={["Tesorería", "Posición Global"]}
            headerMetrics={
                <div className="flex gap-12">
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-[#BC13FE]">Saldo Total Consol.</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">
                            {loading ? "..." : `€${((kpis?.totalBalance || 0) / 1000000).toFixed(2)}M`}
                        </div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-emerald-500">Cuentas Activas</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">
                            {loading ? "..." : kpis?.accountCount || 0}
                        </div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-[#BC13FE]">Última Sincro</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">
                            {loading ? "..." : kpis?.lastUpdate ? new Date(kpis.lastUpdate).toLocaleDateString() : '---'}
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
                        onClick={() => toast("Sincronizando saldos multibanco...", "success")}
                        className="h-12 px-6 rounded-xl bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-white/70 text-[10px] font-black uppercase italic tracking-widest hover:bg-slate-200 transition-all flex items-center gap-3 shadow-sm border border-slate-200 dark:border-white/10"
                    >
                        <RefreshCw size={16} /> Actualizar
                    </Button>
                    <Button 
                        onClick={() => toast("Exportando informe de posición global", "success")}
                        className="h-12 px-8 rounded-xl bg-[#BC13FE] text-white text-[10px] font-black uppercase italic tracking-widest shadow-lg shadow-[#BC13FE]/20 hover:scale-105 transition-all flex items-center gap-3"
                    >
                        <Download size={18} /> Exportar
                    </Button>
                </div>
            }
        >
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-12">
                <div className="xl:col-span-8 space-y-10">
                    <Shell className="p-10 space-y-10 border-[#BC13FE]/10">
                        <div className="flex justify-between items-center">
                            <h4 className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">Saldos por Entidad & Divisa</h4>
                            <div className="flex items-center gap-4">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                                    <Input placeholder="Filtrar por IBAN..." className="h-10 w-64 pl-10 bg-slate-100 dark:bg-white/5 border-none text-[10px] uppercase font-black tracking-widest text-[#BC13FE]" />
                                </div>
                                <Button variant="ghost" className="h-10 text-[9px] font-black uppercase text-slate-500 hover:text-slate-800 dark:text-white border border-slate-200 dark:border-white/5 rounded-xl">
                                    <Filter size={14} className="mr-2" /> More Filters
                                </Button>
                            </div>
                        </div>

                        <div className="overflow-x-auto rounded-[2.5rem] border border-slate-200 dark:border-white/5 shadow-sm">
                            <table className="w-full text-left">
                                <thead className="bg-slate-100 dark:bg-white/5 text-[10px] font-black uppercase tracking-widest text-slate-500 italic">
                                    <tr>
                                        <th className="px-8 py-6 uppercase">Banco / Cuenta</th>
                                        <th className="px-8 py-6 uppercase">Empresa</th>
                                        <th className="px-8 py-6 text-right uppercase">Saldo Local</th>
                                        <th className="px-8 py-6 text-right uppercase">Saldo (EUR)</th>
                                        <th className="px-8 py-6 text-center uppercase">Intereses</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-200 dark:divide-white/5 uppercase">
                                    {loading ? (
                                        Array(5).fill(0).map((_, i) => <tr key={i} className="h-24 animate-pulse bg-slate-50/50 dark:bg-white/5" />)
                                    ) : (
                                        accounts.map((acc, i) => (
                                            <tr key={i} className="group hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors cursor-pointer">
                                                <td className="px-8 py-7">
                                                    <div className="flex items-center justify-between">
                                                        <div>
                                                            <div className="text-[11px] font-black italic text-slate-800 dark:text-white uppercase tracking-tighter group-hover:text-[#BC13FE] transition-colors">{acc.bank_name || 'Banco Standard'}</div>
                                                            <div className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">{acc.iban || 'ES88 **** ****'}</div>
                                                        </div>
                                                        {activeCompanyId && activeCompanyId !== "all" && (
                                                            <div onClick={(e) => e.stopPropagation()} className="ml-4">
                                                                <ChatButton 
                                                                    variant="compact"
                                                                    entityType="bank_account"
                                                                    entityId={acc.id}
                                                                    entityLabel={acc.bank_name}
                                                                    companyId={acc.company_id || activeCompanyId}
                                                                />
                                                            </div>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-8 py-7">
                                                     <Badge className="bg-white dark:bg-white/5 text-[#BC13FE] font-black text-[9px] border border-slate-200 dark:border-white/10 italic rounded-lg shadow-sm">{acc.company?.name || 'Holding'}</Badge>
                                                </td>
                                                <td className="px-8 py-7 text-right font-black italic text-slate-400 dark:text-white/40 uppercase">
                                                    {Number(acc.balance || 0).toLocaleString('es-ES')} <span className="text-[8px] uppercase">{acc.currency || 'EUR'}</span>
                                                </td>
                                                <td className="px-8 py-7 text-right font-black italic text-slate-800 dark:text-white text-2xl uppercase tracking-widest">
                                                    €{Number(acc.balance || 0).toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                                                </td>
                                                <td className="px-8 py-7 text-center">
                                                     <div className="flex flex-col items-center">
                                                         <span className="text-[11px] font-black text-emerald-500 shadow-sm shadow-emerald-500/10">1.25%</span>
                                                         <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest opacity-60">Remun.</span>
                                                     </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </Shell>
                </div>

                <div className="xl:col-span-4 space-y-10">
                    <Shell className="p-10 space-y-10 border-dashed border-[#BC13FE]/20 min-h-[250px] flex flex-col justify-center items-center text-center group">
                        <div className="flex items-center gap-4">
                            <PieChart size={24} className="text-slate-400 group-hover:text-[#BC13FE] transition-colors" />
                            <h5 className="text-[11px] font-black uppercase tracking-widest text-slate-500 italic">Distribución por Banco</h5>
                        </div>
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] mt-4 opacity-40 italic font-bold">Concentración de Riesgo</p>
                        <div className="h-1 w-32 bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden mt-2">
                            <div className="h-full bg-slate-300 dark:bg-white/10 w-1/2" />
                        </div>
                    </Shell>

                    <Shell className="p-10 space-y-10 border-dashed border-amber-500/20 min-h-[250px] flex flex-col justify-center items-center text-center group">
                        <div className="flex items-center gap-4">
                            <Globe size={24} className="text-slate-400 group-hover:text-amber-500 transition-colors" />
                            <h5 className="text-[11px] font-black uppercase tracking-widest text-slate-500 italic">Exposición por Divisa</h5>
                        </div>
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] mt-4 opacity-40 italic font-bold">Radar de Divisas Activo</p>
                    </Shell>

                    <Shell className="p-10 space-y-6 border-rose-500/10 bg-gradient-to-br from-rose-500/5 to-transparent">
                         <div className="flex items-center gap-4">
                             <AlertTriangle className="text-rose-500" size={20} />
                             <h5 className="text-[11px] font-black uppercase tracking-widest text-slate-800 dark:text-white italic">Alertas de Liquidez</h5>
                         </div>
                         <div className="p-8 rounded-[2rem] border border-dashed border-rose-500/20 flex flex-col items-center justify-center bg-white/50 dark:bg-black/20">
                             <ShieldCheck size={32} className="text-emerald-500/30 mb-4" />
                             <p className="text-[9px] font-black uppercase italic tracking-widest text-slate-500 opacity-60 leading-relaxed">No active balance alerts. Liquidity levels within thresholds.</p>
                         </div>
                    </Shell>
                </div>
            </div>
        </EnterprisePageTemplate>
    );
}
