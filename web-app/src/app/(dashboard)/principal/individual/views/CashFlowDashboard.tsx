"use client";

import React from "react";
import { 
    BarChart3, TrendingUp, TrendingDown, ArrowUpRight, History, Download, Calendar, Filter, Ban, Activity
} from "lucide-react";
import { motion } from "framer-motion";
import { cn, formatLiquidity } from "@/lib/utils";
import { 
    KpiCard, ChartContainer, PanoramicSection 
} from "../../components/dashboard-ui";
import { useCashFlow } from "@/hooks/useTreasury";
import { useCompany } from "@/contexts/CompanyContext";
import { Button } from "@/components/ui/button";

interface DashboardProps {
    dateRange?: { from: string; to: string };
    companyId?: string;
}

export function CashFlowDashboard({ dateRange, companyId }: DashboardProps) {
    const { activeCompanyId } = useCompany();
    const { data: cfData, isLoading } = useCashFlow(activeCompanyId as string);

    return (
        <div className="space-y-10">
            {/* --- KPIs DE FLUJO --- */}
            <section style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
                <KpiCard 
                    title="Entradas de Fondos" 
                    value={isLoading ? "..." : formatLiquidity(cfData?.total_inflow || 0)} 
                    icon={TrendingUp} 
                    color="#2DD4BF"
                />
                <KpiCard 
                    title="Salidas de Fondos" 
                    value={isLoading ? "..." : formatLiquidity(cfData?.total_outflow || 0)} 
                    icon={TrendingDown} 
                    color="#FB7185"
                />
                <KpiCard 
                    title="Flujo Neto" 
                    value={isLoading ? "..." : formatLiquidity(cfData?.net_cashflow || 0)} 
                    icon={BarChart3} 
                    color="#8B5CF6"
                />
                <KpiCard 
                    title="Previsión Cierre" 
                    value={isLoading ? "..." : formatLiquidity(cfData?.projected_closing_balance || 0)} 
                    icon={History} 
                    color="#00F5FF"
                />
            </section>

            {/* --- EVs DE SALDO --- */}
            <ChartContainer 
                title="Evolución del Saldo de Caja"
                legend={[
                    { label: "Saldo Real", color: "#00F5FF" },
                    { label: "Previsión IA", color: "#8B5CF6" }
                ]}
            >
                <div className="h-full flex items-center justify-center opacity-20">
                    <div className="flex flex-col items-center gap-4">
                        <Activity className="h-8 w-8 text-white/50 animate-pulse" />
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] italic text-white/50">Analizando métricas de volatilidad...</p>
                    </div>
                </div>
            </ChartContainer>

            {/* --- MOVIMIENTOS DETALLADOS --- */}
            <PanoramicSection title="Registro de Movimientos Financieros">
                <div className="space-y-6">
                    <div className="flex items-center justify-between gap-4 flex-wrap">
                        <div className="flex gap-2">
                             {["Todos", "Cobros", "Pagos", "Traspasos"].map((f) => (
                                 <button key={f} disabled className={cn(
                                    "px-4 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all",
                                    f === "Todos" ? "bg-slate-800 text-white" : "bg-slate-100 dark:bg-white/5 text-slate-500"
                                 )}>
                                    {f}
                                 </button>
                             ))}
                        </div>
                        <div className="flex gap-4">
                             <Button disabled variant="outline" className="h-10 border-slate-200 dark:border-white/5 bg-slate-100 dark:bg-white/5 text-[9px] font-black uppercase tracking-widest gap-2">
                                <Download size={14} /> Exportar
                             </Button>
                        </div>
                    </div>

                    <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-slate-200 dark:border-white/5 rounded-[3rem] opacity-30 space-y-4">
                        <Ban size={40} className="text-slate-500" />
                        <p className="text-[11px] font-black uppercase tracking-widest text-slate-500">No hay movimientos registrados en el periodo</p>
                    </div>
                </div>
            </PanoramicSection>
        </div>
    );
}
