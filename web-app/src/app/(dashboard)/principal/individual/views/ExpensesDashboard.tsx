"use client";

import React from "react";
import { 
    PieChart, BarChart, TrendingDown, AlertTriangle, ArrowUpRight, History, Search, ChevronRight, Ban, Activity
} from "lucide-react";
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

export function ExpensesDashboard({ dateRange, companyId }: DashboardProps) {
    const { activeCompanyId } = useCompany();
    const { data: cfData, isLoading } = useCashFlow(activeCompanyId as string);

    return (
        <div className="space-y-10">
            {/* --- TOP KPIs --- */}
            <section style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
                <KpiCard 
                    title="Gasto Total (Mes)" 
                    value={isLoading ? "..." : formatLiquidity(cfData?.total_outflow || 0)} 
                    icon={TrendingDown} 
                    color="#FB7185"
                />
                <KpiCard 
                    title="Tendencia Gasto" 
                    value="---" 
                    icon={PieChart} 
                    color="#F6C177"
                />
                <KpiCard 
                    title="Proveedores Activos" 
                    value="---" 
                    icon={BarChart} 
                    color="#8B5CF6"
                />
                <KpiCard 
                    title="Alertas de Pago" 
                    value="0" 
                    icon={AlertTriangle} 
                    color="#FB7185"
                />
            </section>

            {/* --- DESGLOSE POR CATEGORÍA & PROVEEDOR --- */}
            <section style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 14 }}>
                <div className="">
                    <ChartContainer 
                        title="Estructura de Gastos por Categoría"
                        legend={[
                            { label: "Operativo (OPEX)", color: "#FB7185" },
                            { label: "Estructural", color: "#8B5CF6" },
                            { label: "Otros", color: "#00F5FF" }
                        ]}
                    >
                         <div className="h-full flex items-center justify-center p-8 opacity-20">
                            <div className="relative h-48 w-48 rounded-full border-[15px] border-white/5 flex items-center justify-center">
                                <div className="text-center">
                                    <p className="text-[9px] font-black text-white/50 uppercase">Sin Datos</p>
                                </div>
                            </div>
                         </div>
                    </ChartContainer>
                </div>

                <div 
                    className="p-6 transition-all space-y-8 flex flex-col items-center justify-center text-center opacity-30 shadow-[var(--card-shadow)]"
                    style={{
                        background: `linear-gradient(135deg, color-mix(in srgb, #FB7185 12%, var(--color-card-bg)) 0%, var(--color-card-bg) 100%)`,
                        backdropFilter: "blur(8px)",
                        borderTop: "0.5px solid color-mix(in srgb, var(--violet), transparent 60%)",
                        borderRight: "0.5px solid color-mix(in srgb, var(--violet), transparent 60%)",
                        borderBottom: "0.5px solid color-mix(in srgb, var(--violet), transparent 60%)",
                        borderLeft: `3px solid #FB7185`,
                        borderRadius: 20,
                    }}
                >
                    <BarChart size={32} className="text-white/40" />
                    <h4 className="text-[11px] font-black text-white uppercase tracking-widest italic">Top Proveedores</h4>
                    <p className="text-[9px] font-bold text-white/50 uppercase">No se han detectado transacciones recurrentes</p>
                </div>
            </section>

            {/* --- ÚLTIMOS PAGOS & FACTURAS --- */}
             <PanoramicSection title="Últimos Pagos Ejecutados">
                <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-slate-200 dark:border-white/5 rounded-[3rem] opacity-30 space-y-4">
                    <Ban size={40} className="text-slate-500" />
                    <p className="text-[11px] font-black uppercase tracking-widest text-slate-500">No hay pagos registrados recientemente</p>
                </div>
            </PanoramicSection>
        </div>
    );
}
