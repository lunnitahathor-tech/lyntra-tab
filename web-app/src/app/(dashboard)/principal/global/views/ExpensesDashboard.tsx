"use client";

import React from "react";
import { 
    PieChart, TrendingDown, Landmark, ShieldAlert, ChevronDown, ListFilter 
} from "lucide-react";
import { cn, formatLiquidity } from "@/lib/utils";
import { 
    KpiCard, ChartContainer, PanoramicSection 
} from "../../components/dashboard-ui";
import { Button } from "@/components/ui/button";

interface DashboardProps {
    dateRange?: { from: string; to: string };
    companyId?: string;
}

export function ExpensesDashboard({ dateRange, companyId }: DashboardProps) {
    return (
        <div className="space-y-10">
            {/* --- TOP KPIs --- */}
            <section style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
                <KpiCard 
                    title="Gasto Total (Global)" 
                    value="---" 
                    icon={PieChart} 
                    color="#FB7185"
                />
                <KpiCard 
                    title="Tendencia Gasto" 
                    value="---" 
                    icon={TrendingDown} 
                    color="#F6C177"
                    trend={{ value: 0, positive: true }}
                />
                <KpiCard 
                    title="Proveedores Activos" 
                    value="---" 
                    icon={Landmark} 
                    color="#8B5CF6"
                />
                <KpiCard 
                    title="Alertas de Pago" 
                    value="---" 
                    icon={ShieldAlert} 
                    color="#F43F5E"
                />
            </section>

            {/* --- GASTOS POR CATEGORÍA & EMPRESA --- */}
            <section style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 14 }}>
                <ChartContainer 
                    title="Desglose por Categoría"
                    accent="#FB7185"
                    legend={[
                        { label: "Operativo", color: "#8B5CF6" },
                        { label: "Estructural", color: "#FB7185" },
                        { label: "Impuestos", color: "#F6C177" },
                        { label: "Financiero", color: "#00F5FF" }
                    ]}
                >
                    <div className="h-full flex flex-col justify-center items-center gap-6 opacity-30">
                        <PieChart size={40} className="text-slate-400 group-hover:scale-110 transition-transform" strokeWidth={1} />
                        <p className="text-[9px] font-black uppercase tracking-[0.3em] italic">No se han categorizado facturas de gastos.</p>
                    </div>
                </ChartContainer>

                <div 
                    className="transition-all duration-300 shadow-[var(--card-shadow)] min-h-[300px] flex flex-col justify-center"
                    style={{
                        background: `linear-gradient(135deg, color-mix(in srgb, #FB7185 12%, var(--color-card-bg)) 0%, var(--color-card-bg) 100%)`,
                        backdropFilter: "blur(8px)",
                        borderTop: "0.5px solid color-mix(in srgb, var(--violet), transparent 60%)",
                        borderRight: "0.5px solid color-mix(in srgb, var(--violet), transparent 60%)",
                        borderBottom: "0.5px solid color-mix(in srgb, var(--violet), transparent 60%)",
                        borderLeft: `3px solid #FB7185`,
                        borderRadius: 20,
                        padding: "24px 28px",
                    }}
                >
                    <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-4 italic opacity-40">Top Centros de Gasto</h4>
                    <div className="flex flex-col items-center justify-center flex-1 opacity-20 border border-dashed border-white/5 rounded-2xl py-10">
                         <p className="text-[8px] font-black uppercase tracking-[0.2em]">Sigue integrando proveedores</p>
                    </div>
                </div>
            </section>

            {/* --- RANKING EMPRESAS POR GASTO --- */}
            <PanoramicSection 
                title="Gasto Consolidado por Entidad Jurídica"
                accent="#FB7185"
            >
                <div className="min-h-[300px] flex flex-col items-center justify-center border border-dashed border-slate-200 dark:border-white/5 rounded-[2.5rem] opacity-30 gap-6">
                     <TrendingDown size={48} strokeWidth={1} className="text-slate-400" />
                     <div className="space-y-2 text-center">
                         <h3 className="text-lg font-black uppercase tracking-[0.2em]">Cero gastos detectados</h3>
                         <p className="text-[10px] font-bold uppercase tracking-widest italic max-w-sm leading-relaxed">
                             No se han consolidado registros de gastos en el perímetro operativo del grupo.
                         </p>
                     </div>
                </div>
            </PanoramicSection>
        </div>
    );
}
