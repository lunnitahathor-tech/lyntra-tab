"use client";

import React from "react";
import { 
    Receipt, Users2, CreditCard, PieChart, TrendingUp, Search, Filter, ChevronRight, Ban, Activity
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

export function CollectionsDashboard({ dateRange, companyId }: DashboardProps) {
    const { activeCompanyId } = useCompany();
    const { data: cfData, isLoading } = useCashFlow(activeCompanyId as string);

    return (
        <div className="space-y-10">
            {/* --- TOP KPIs --- */}
            <section style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
                <KpiCard 
                    title="Ingresos Totales (Mes)" 
                    value={isLoading ? "..." : formatLiquidity(cfData?.total_inflow || 0)} 
                    icon={TrendingUp} 
                    color="#2DD4BF"
                />
                <KpiCard 
                    title="Cobros Pendientes" 
                    value="---" 
                    icon={Receipt} 
                    color="#FB7185"
                />
                <KpiCard 
                    title="Ticket Medio" 
                    value="---" 
                    icon={Users2} 
                    color="#8B5CF6"
                />
                <KpiCard 
                    title="Tasa de Éxito Cobro" 
                    value="---" 
                    icon={TrendingUp} 
                    color="#00F5FF"
                />
            </section>

            {/* --- ANÁLISIS POR CANAL & CLIENTE --- */}
            <section style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 14 }}>
                <div className="space-y-8">
                    <ChartContainer 
                        title="Canales de Entrada de Efectivo"
                        legend={[
                            { label: "Transferencia", color: "#8B5CF6" },
                            { label: "TPV / Stripe", color: "#00F5FF" },
                            { label: "Otros", color: "#2DD4BF" }
                        ]}
                    >
                         <div className="h-full flex items-center justify-center opacity-20">
                            <div className="flex flex-col items-center gap-4">
                                <PieChart className="h-8 w-8 text-slate-500" />
                                <p className="text-[10px] font-black uppercase tracking-[0.2em] italic text-slate-500">Segmentación por canal en sincronía</p>
                            </div>
                        </div>
                    </ChartContainer>
                </div>

                <div 
                    className="p-6 transition-all space-y-8 flex flex-col items-center justify-center text-center opacity-30 shadow-[var(--card-shadow)]"
                    style={{
                        background: `linear-gradient(135deg, color-mix(in srgb, #06B6D4 12%, var(--color-card-bg)) 0%, var(--color-card-bg) 100%)`,
                        backdropFilter: "blur(8px)",
                        borderTop: "0.5px solid color-mix(in srgb, var(--violet), transparent 60%)",
                        borderRight: "0.5px solid color-mix(in srgb, var(--violet), transparent 60%)",
                        borderBottom: "0.5px solid color-mix(in srgb, var(--violet), transparent 60%)",
                        borderLeft: `3px solid #06B6D4`,
                        borderRadius: 20,
                    }}
                >
                    <Users2 size={32} className="text-white/40" />
                    <h4 className="text-[11px] font-black text-white uppercase tracking-widest italic">Cartera de Clientes</h4>
                    <p className="text-[9px] font-bold text-white/50 uppercase">Sin datos de facturación consolidada</p>
                    <Button disabled variant="outline" className="w-full border-white/5 bg-white/5 text-[9px] font-black uppercase text-white/70 rounded-xl h-10 transition-all mt-4">
                        Consultar CRM
                    </Button>
                </div>
            </section>

            {/* --- AGENDA DE COBROS PRÓXIMOS --- */}
             <PanoramicSection title="Previsión de Cobros Próximos">
                <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-slate-200 dark:border-white/5 rounded-[3rem] opacity-30 space-y-4">
                    <Ban size={40} className="text-slate-500" />
                    <p className="text-[11px] font-black uppercase tracking-widest text-slate-500">No hay cobros previstos en el corto plazo</p>
                </div>
            </PanoramicSection>
        </div>
    );
}
