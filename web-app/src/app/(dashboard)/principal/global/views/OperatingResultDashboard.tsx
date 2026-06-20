"use client";

import React from "react";
import { 
    TrendingUp, TrendingDown, Wallet, Target, BarChart3, PieChart, Activity, Building2, ChevronRight, ArrowUpRight
} from "lucide-react";
import { cn, formatLiquidity } from "@/lib/utils";
import { 
    KpiCard, ChartContainer, PanoramicSection 
} from "../../components/dashboard-ui";
import { useLiquidity, useTreasuryKPIs } from "@/hooks/useTreasury";
import { Button } from "@/components/ui/button";

interface DashboardProps {
    dateRange?: { from: string; to: string };
    companyId?: string;
}

export function OperatingResultDashboard({ dateRange, companyId }: DashboardProps) {
    // Data hooks
    const { data: liquidityData, isLoading: isLoadingLiq } = useLiquidity();
    const { data: kpiData, isLoading: isLoadingKPIs } = useTreasuryKPIs();

    // Calculations for visual representation (Initialized as empty/zero)
    const totalIncome = 0;
    const totalExpenses = 0;
    const netResult = 0;
    const margin = 0;

    return (
        <div className="space-y-10">
            {/* --- TOP KPIs (Ingresos vs Gastos) --- */}
            <section style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
                <KpiCard 
                    title="Ingresos Totales" 
                    value="---" 
                    icon={TrendingUp} 
                    color="#2DD4BF" // Teal Lyntra
                    trend={{ value: 0, positive: true }}
                />
                <KpiCard 
                    title="Gastos Totales" 
                    value="---" 
                    icon={TrendingDown} 
                    color="#FB7185" // Coral Lyntra
                    trend={{ value: 0, positive: true }}
                />
                <KpiCard 
                    title="Resultado Neto" 
                    value="---" 
                    icon={Wallet} 
                    color="#8B5CF6" 
                    trend={{ value: 0, positive: true }}
                />
                <KpiCard 
                    title="Margen %" 
                    value="---" 
                    icon={Target} 
                    color="#F6C177"
                    subLabel={{ prefix: "Eficiencia:", text: "Not Consolid." }}
                />
            </section>

            {/* --- GRÁFICO PRINCIPAL: INGRESOS VS GASTOS --- */}
            <ChartContainer 
                title="Ingresos vs Gastos"
                accent="#8B5CF6"
                legend={[
                    { label: "Ingresos", color: "#2DD4BF" },
                    { label: "Gastos", color: "#FB7185" },
                    { label: "Resultado Neto", color: "#8B5CF6" }
                ]}
            >
                <div className="h-full flex flex-col justify-center items-center gap-6 opacity-30">
                    <BarChart3 size={40} className="text-slate-400 group-hover:scale-110 transition-transform" strokeWidth={1} />
                    <p className="text-[9px] font-black uppercase tracking-[0.3em] italic">No se han consolidado resultados operativos.</p>
                </div>
            </ChartContainer>

            {/* --- GLOBAL: RANKING POR EMPRESA (RESULTADO NETO) --- */}
            <section style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 14 }}>
                <div 
                    className="p-8 transition-all duration-300 shadow-[var(--card-shadow)] flex flex-col items-center justify-center min-h-[300px] opacity-30"
                    style={{
                        background: `linear-gradient(135deg, color-mix(in srgb, #8B5CF6 12%, var(--color-card-bg)) 0%, var(--color-card-bg) 100%)`,
                        backdropFilter: "blur(8px)",
                        borderTop: "0.5px solid color-mix(in srgb, var(--violet), transparent 60%)",
                        borderRight: "0.5px solid color-mix(in srgb, var(--violet), transparent 60%)",
                        borderBottom: "0.5px solid color-mix(in srgb, var(--violet), transparent 60%)",
                        borderLeft: `3px solid #8B5CF6`,
                        borderRadius: 18,
                    }}
                >
                    <div className="flex flex-col items-center gap-6">
                        <Activity size={48} strokeWidth={1} className="text-slate-400" />
                        <div className="space-y-2 text-center">
                            <h3 className="text-lg font-black uppercase tracking-[0.2em] italic text-slate-800 dark:text-white">Resultado Consolidado Inactivo</h3>
                            <p className="text-[8px] font-bold uppercase tracking-widest leading-relaxed max-w-sm">
                                Se requiere la vinculación de cuentas de resultados y centros de costo para activar el ranking global de rentabilidad.
                            </p>
                        </div>
                    </div>
                </div>

                {/* BRAIN AI INSIGHTS */}
                <div 
                    className="transition-all duration-300 shadow-[var(--card-shadow)] p-6 space-y-6 flex flex-col justify-between relative overflow-hidden group opacity-60"
                    style={{
                        background: `linear-gradient(135deg, color-mix(in srgb, var(--violet) 12%, var(--color-card-bg)) 0%, var(--color-card-bg) 100%)`,
                        backdropFilter: "blur(8px)",
                        borderTop: "0.5px solid color-mix(in srgb, var(--violet), transparent 60%)",
                        borderRight: "0.5px solid color-mix(in srgb, var(--violet), transparent 60%)",
                        borderBottom: "0.5px solid color-mix(in srgb, var(--violet), transparent 60%)",
                        borderLeft: `3px solid var(--violet)`,
                        borderRadius: 18,
                    }}
                >
                    <div className="absolute -top-10 -right-10 h-40 w-40 bg-slate-600/10 blur-[80px] rounded-full transition-all" />
                    <div className="space-y-4 relative z-10">
                        <div className="h-10 w-10 rounded-xl bg-slate-600/20 flex items-center justify-center border border-slate-500/30">
                            <PieChart className="text-slate-400" size={20} />
                        </div>
                        <h3 className="text-base font-black text-slate-800 dark:text-white uppercase italic leading-tight">Brain Insights:<br/>Rentabilidad</h3>
                        <p className="text-[9px] font-bold text-slate-500 dark:text-white/70 uppercase leading-relaxed italic">
                            Motor de rentabilidad inactivo. Esperando flujo de datos maestros para generar insights.
                        </p>
                    </div>
                    <Button className="w-full bg-slate-800 dark:bg-white/10 text-slate-500 dark:text-white/40 border border-white/5 rounded-xl h-10 font-black uppercase text-[10px] tracking-widest transition-all">
                        Pending Integration
                    </Button>
                </div>
            </section>
        </div>
    );
}
