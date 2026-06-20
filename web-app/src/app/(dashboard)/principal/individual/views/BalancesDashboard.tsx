"use client";

import React from "react";
import { 
    BarChart3, Landmark, Wallet, ArrowUpRight, History, CreditCard, ChevronRight, Activity, Ban 
} from "lucide-react";
import { cn, formatLiquidity } from "@/lib/utils";
import { 
    KpiCard, PanoramicSection 
} from "../../components/dashboard-ui";
import { useLiquidity } from "@/hooks/useTreasury";
import { useCompany } from "@/contexts/CompanyContext";
import { Button } from "@/components/ui/button";

interface DashboardProps {
    dateRange?: { from: string; to: string };
    companyId?: string;
}

export function BalancesDashboard({ dateRange, companyId }: DashboardProps) {
    const { activeCompanyId } = useCompany();
    const { data: liquidityData, isLoading } = useLiquidity(activeCompanyId as string);

    const hasBanks = (liquidityData?.banks || []).length > 0;

    return (
        <div className="space-y-10">
            {/* --- TOP KPIs --- */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <KpiCard 
                    title="Saldo Disponible" 
                    value={isLoading ? "..." : formatLiquidity(liquidityData?.total_liquidity || 0)} 
                    icon={Wallet} 
                    color="#00F5FF"
                />
                <KpiCard 
                    title="Cuentas Activas" 
                    value={isLoading ? "..." : `${liquidityData?.banks?.length || 0}`} 
                    icon={Landmark} 
                    color="#8B5CF6"
                />
                <KpiCard 
                    title="Sincronización" 
                    value={isLoading ? "..." : (hasBanks ? "En línea" : "---")} 
                    icon={History} 
                    color="#2DD4BF"
                />
            </section>

            {/* --- DETALLE DE CUENTAS BANCARIAS --- */}
            <PanoramicSection title="Posición Bancaria Detallada">
                <div className="space-y-8">
                    <div className="flex items-center justify-between">
                         <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest pl-2">Listado de Cuentas de la Entidad</h4>
                         <div className="flex gap-4">
                            <Button disabled variant="ghost" className="h-10 px-4 bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-xl text-[9px] font-black uppercase tracking-widest gap-2">
                                <Activity size={14} className="text-violet-400" /> Salubridad de Conexión
                            </Button>
                         </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                        {isLoading ? (
                            <div className="space-y-4">
                                {[1, 2, 3].map(i => <div key={i} className="h-24 bg-white/5 animate-pulse rounded-[2rem]" />)}
                            </div>
                        ) : hasBanks ? (
                            (liquidityData?.banks || []).map((account, i) => (
                                <div 
                                    key={i} 
                                    className="group p-6 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-[2rem] hover:bg-white/[0.04] transition-all flex flex-col md:flex-row md:items-center justify-between gap-6"
                                >
                                    <div className="flex items-center gap-6">
                                        <div className="h-14 w-14 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 flex items-center justify-center group-hover:border-violet-500/30 transition-colors">
                                            <Landmark size={24} className="text-violet-400" />
                                        </div>
                                        <div>
                                            <h4 className="text-[13px] font-black text-slate-800 dark:text-white uppercase tracking-tight mb-1">{account.bank_name}</h4>
                                            <p className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-2">
                                                Cuenta Corporativa <span className="text-slate-700">|</span> {account.currency}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-12">
                                        <div className="text-right">
                                            <p className="text-[10px] font-black text-slate-500 uppercase mb-1">Saldo Actual</p>
                                            <p className="text-xl font-black text-slate-800 dark:text-white tracking-tighter">{formatLiquidity(account.balance)}</p>
                                        </div>
                                        <button className="h-12 w-12 rounded-xl bg-violet-600/10 border border-violet-500/20 flex items-center justify-center text-violet-400 hover:bg-violet-600 hover:text-white transition-all shadow-lg group-hover:scale-110">
                                            <ChevronRight size={20} />
                                        </button>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-slate-200 dark:border-white/5 rounded-[3rem] opacity-40 space-y-4">
                                <Ban size={40} className="text-slate-500" />
                                <p className="text-[11px] font-black uppercase tracking-widest text-slate-500">Sin cuentas bancarias vinculadas</p>
                            </div>
                        )}
                    </div>
                </div>
            </PanoramicSection>

            {/* --- CONCENTRACIÓN BANCARIA --- */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 <div className="p-8 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-[2.5rem] space-y-8">
                    <h4 className="text-[11px] font-black text-slate-800 dark:text-white uppercase tracking-widest">Distribución por Banco</h4>
                     <div className="space-y-6">
                          {hasBanks ? (
                              (liquidityData?.banks || []).slice(0, 4).map((b, i) => (
                                <div key={i} className="space-y-2">
                                    <div className="flex justify-between text-[10px] font-bold">
                                        <span className="text-slate-500 dark:text-white/70 uppercase">{b.bank_name}</span>
                                        <span className="text-slate-800 dark:text-white">{formatLiquidity(b.balance)} ({Math.round((b.balance / (liquidityData?.total_liquidity || 1)) * 100)}%)</span>
                                    </div>
                                    <div className="h-2 bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                                         <div 
                                            className={cn("h-full rounded-full transition-all duration-1000", ["bg-blue-500", "bg-rose-500", "bg-cyan-500", "bg-violet-500"][i % 4])} 
                                            style={{ width: `${Math.round((b.balance / (liquidityData?.total_liquidity || 1)) * 100)}%` }} 
                                        />
                                    </div>
                                </div>
                              ))
                          ) : (
                            <div className="flex items-center justify-center py-10 opacity-20">
                                <p className="text-[9px] font-black uppercase tracking-widest text-slate-500 italic">No hay datos de distribución</p>
                            </div>
                          )}
                     </div>
                 </div>

                 <div className="p-8 bg-white dark:bg-[#0A0A0B]/60 border border-slate-200 dark:border-white/5 rounded-[2.5rem] flex flex-col justify-between">
                    <div className="space-y-4">
                         <div className="h-12 w-12 rounded-2xl bg-slate-500/10 flex items-center justify-center border border-slate-500/20">
                            <CreditCard size={24} className="text-slate-500" />
                         </div>
                         <h3 className="text-lg font-black text-slate-800 dark:text-white uppercase italic">Gestión de Medios de Pago</h3>
                         <p className="text-[10px] font-bold text-slate-500 dark:text-white/70 uppercase leading-relaxed">
                             Vincule nuevas cuentas corporativas o pasarelas de pago directamente a {activeCompanyId ? "esta entidad" : "la entidad seleccionada"}.
                         </p>
                    </div>
                    <div className="space-y-3 pt-8">
                        <Button className="w-full bg-slate-800 dark:bg-white text-white dark:text-black hover:bg-slate-700 dark:hover:bg-slate-200 rounded-xl h-12 font-black uppercase text-[10px] tracking-widest shadow-lg">
                            Vincular Nueva Cuenta
                        </Button>
                    </div>
                 </div>
            </section>
        </div>
    );
}
