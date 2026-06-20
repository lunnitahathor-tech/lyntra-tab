"use client";

import React from "react";
import { 
    TrendingUp, TrendingDown, Wallet, Target, BarChart3, PieChart, Activity, Download, ArrowUpRight, ShieldCheck, TrendingUp as UpIcon
} from "lucide-react";
import { cn, formatLiquidity } from "@/lib/utils";
import { 
    KpiCard, ChartContainer, PanoramicSection 
} from "../../components/dashboard-ui";
import { useLiquidity, useTreasuryKPIs, useCashFlow } from "@/hooks/useTreasury";
import { useCompany } from "@/contexts/CompanyContext";
import { Button } from "@/components/ui/button";

interface DashboardProps {
    dateRange?: { from: string; to: string };
    companyId?: string;
}

export function OperatingResultDashboard({ dateRange, companyId }: DashboardProps) {
    const { activeCompanyId } = useCompany();
    const { data: cfData, isLoading } = useCashFlow(activeCompanyId as string);

    // Dynamic calculations based on real data
    const totalIncome = cfData?.total_inflow || 0;
    const totalExpenses = cfData?.total_outflow || 0;
    const netResult = totalIncome - totalExpenses;
    const margin = totalIncome ? (netResult / totalIncome) * 100 : 0;

    return (
        <div className="space-y-10">
            {/* --- TOP KPIs --- */}
            <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <KpiCard 
                    title="Ingresos Entidad" 
                    value={isLoading ? "..." : formatLiquidity(totalIncome)} 
                    icon={TrendingUp} 
                    color="#2DD4BF" 
                />
                <KpiCard 
                    title="Gastos Entidad" 
                    value={isLoading ? "..." : formatLiquidity(totalExpenses)} 
                    icon={TrendingDown} 
                    color="#FB7185" 
                />
                <KpiCard 
                    title="Resultado Neto" 
                    value={isLoading ? "..." : formatLiquidity(netResult)} 
                    icon={Wallet} 
                    color="#8B5CF6" 
                />
                <KpiCard 
                    title="Margen Operativo" 
                    value={isLoading ? "..." : (totalIncome > 0 ? `${margin.toFixed(1)}%` : "---")} 
                    icon={ShieldCheck} 
                    color="#F6C177"
                />
            </section>

            {/* --- GRÁFICO PRINCIPAL --- */}
            <ChartContainer 
                title="Evolución de Rentabilidad"
                legend={[
                    { label: "Ingresos", color: "#2DD4BF" },
                    { label: "Gastos", color: "#FB7185" }
                ]}
            >
                <div className="h-full flex items-center justify-center opacity-20">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] italic text-slate-500">Histórico en proceso de consolidación</p>
                </div>
            </ChartContainer>

            {/* --- ANÁLISIS TÁCTICO: DESVIACIÓN --- */}
            <section className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                <div className="xl:col-span-2 p-8 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-[2.5rem] space-y-8">
                    <div className="flex items-center justify-between">
                        <div>
                            <h4 className="text-[11px] font-black text-slate-800 dark:text-white uppercase tracking-widest">Desviación vs Presupuesto (Neto)</h4>
                            <p className="text-[8px] font-bold text-slate-500 uppercase mt-1">Comparativa ejecutiva por periodo</p>
                        </div>
                        <Button disabled variant="ghost" className="h-10 px-4 bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-xl text-[9px] font-black uppercase tracking-widest gap-2">
                             <Download size={14} /> Informe Detallado
                        </Button>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 divide-x divide-white/5">
                        <div className="space-y-6">
                            <h5 className="text-[9px] font-black text-teal-400 uppercase tracking-widest italic">Ingresos vs Ppto.</h5>
                            <div className="flex flex-col items-center justify-center py-6 opacity-30">
                                <p className="text-[9px] font-black uppercase text-slate-500">Sin presupuesto asignado</p>
                            </div>
                        </div>

                        <div className="pl-8 space-y-6">
                            <h5 className="text-[9px] font-black text-rose-400 uppercase tracking-widest italic">Gastos vs Ppto.</h5>
                            <div className="flex flex-col items-center justify-center py-6 opacity-30">
                                <p className="text-[9px] font-black uppercase text-slate-500">Sin presupuesto asignado</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* MARGEN DE SEGURIDAD */}
                <div className="p-8 bg-white dark:bg-[#0F0E17] border border-violet-500/10 rounded-[2.5rem] space-y-6 flex flex-col justify-between">
                    <div className="space-y-4">
                        <div className="h-12 w-12 rounded-2xl bg-slate-500/10 flex items-center justify-center border border-slate-500/20">
                            <Target size={24} className="text-slate-500" />
                        </div>
                        <h3 className="text-lg font-black text-slate-800 dark:text-white uppercase italic">Análisis de Sensibilidad</h3>
                        <p className="text-[10px] font-bold text-slate-500 dark:text-white/70 uppercase leading-relaxed">
                            El cálculo del margen de seguridad requiere una base histórica mínima de 3 meses de ingresos consolidados.
                        </p>
                    </div>
                    <div className="pt-8">
                         <div className="flex items-center justify-between mb-4">
                            <span className="text-[10px] font-black text-slate-800 dark:text-white uppercase">Estado del Motor</span>
                            <span className="text-[10px] font-black text-slate-500 uppercase italic">Pendiente</span>
                         </div>
                         <Button disabled className="w-full bg-slate-800/10 text-slate-400 rounded-xl h-12 font-black uppercase text-[9px] tracking-widest">
                            Simular Escenario
                        </Button>
                    </div>
                </div>
            </section>
        </div>
    );
}
