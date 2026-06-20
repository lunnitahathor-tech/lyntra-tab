"use client";

import React from "react";
import { 
    TrendingUp, TrendingDown, ArrowRightLeft, List, Download 
} from "lucide-react";
import { motion } from "framer-motion";
import { cn, formatLiquidity } from "@/lib/utils";
import { 
    KpiCard, ChartContainer, PanoramicSection 
} from "../../components/dashboard-ui";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useCompany } from "@/contexts/CompanyContext";

interface DashboardProps {
    dateRange?: { from: string; to: string };
    companyId?: string;
}

export function CashFlowDashboard({ dateRange, companyId }: DashboardProps) {
    const { companies } = useCompany();

    const downloadExcel = () => {
        toast.success("Generando reporte Excel de Capital Circulante...");
        setTimeout(() => toast.success("Excel descargado."), 1500);
    };

    return (
        <div className="space-y-10">
            {/* --- TOP KPIs --- */}
            <section style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
                <KpiCard 
                    title="Cobros Totales (MTD)" 
                    value="---" 
                    icon={TrendingUp} 
                    color="#2DD4BF"
                />
                <KpiCard 
                    title="Pagos Totales (MTD)" 
                    value="---" 
                    icon={TrendingDown} 
                    color="#FB7185"
                />
                <KpiCard 
                    title="Flujo Neto" 
                    value="---" 
                    icon={ArrowRightLeft} 
                    color="#8B5CF6"
                    trend={{ value: 0, positive: true }}
                />
                <KpiCard 
                    title="Previsión Cierre" 
                    value="---" 
                    icon={TrendingUp} 
                    color="#00F5FF"
                />
            </section>

            {/* --- EVOLUCIÓN TEMPORAL DEL SALDO --- */}
            <ChartContainer 
                title={<span className="text-sm">Evolución de Capital Circulante</span>}
                accent="#2DD4BF"
                legend={[
                    { label: "Saldo Disponible", color: "#8B5CF6" },
                    { label: "Predicción IA", color: "#00F5FF" }
                ]}
            >
                <div className="h-full w-full flex flex-col justify-center items-center gap-6 opacity-30">
                    <TrendingUp size={40} className="text-slate-400" strokeWidth={1} />
                    <p className="text-[9px] font-black uppercase tracking-[0.3em] italic">Proyección de flujos no disponible.</p>
                </div>
            </ChartContainer>

            {/* --- DESGLOSE POR EMPRESA & PERIODO --- */}
            <PanoramicSection 
                title={<span className="text-sm">Detalle de Operaciones de Capital Circulante</span>}
                accent="#2DD4BF"
            >
                <div className="space-y-6">
                    <div className="flex items-center justify-between">
                        <div className="flex gap-4">
                            <Button variant="outline" className="bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 text-[9px] font-black uppercase text-slate-500 rounded-xl h-9">
                                Ver Por Semana
                            </Button>
                        </div>
                    </div>

                    <div className="overflow-x-auto min-h-[250px] flex flex-col items-center justify-center border border-dashed border-slate-200 dark:border-white/5 rounded-[2.5rem] opacity-30 gap-6">
                         <List size={48} strokeWidth={1} className="text-slate-400" />
                         <div className="space-y-2 text-center">
                             <h3 className="text-lg font-black uppercase tracking-[0.2em]">Cero operaciones consolidadas</h3>
                             <p className="text-[10px] font-bold uppercase tracking-widest italic max-w-sm leading-relaxed">
                                 No se han detectado movimientos de capital circulante en el periodo seleccionado.
                             </p>
                         </div>
                    </div>
                </div>
            </PanoramicSection>
        </div>
    );
}
