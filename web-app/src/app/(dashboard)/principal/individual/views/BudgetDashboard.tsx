"use client";

import React from "react";
import { 
    ShieldCheck, Target, AlertTriangle, TrendingUp, BarChart, ChevronRight, Ban, Activity
} from "lucide-react";
import { cn, formatLiquidity } from "@/lib/utils";
import { 
    KpiCard, ChartContainer, PanoramicSection 
} from "../../components/dashboard-ui";
import { useBudgets } from "@/hooks/useBudgets";
import { useCompany } from "@/contexts/CompanyContext";
import { Button } from "@/components/ui/button";

interface DashboardProps {
    dateRange?: { from: string; to: string };
    companyId?: string;
}

export function BudgetDashboard({ dateRange, companyId }: DashboardProps) {
    const { activeCompanyId } = useCompany();
    const { plans, loading } = useBudgets(activeCompanyId as string);

    const hasPlans = (plans || []).length > 0;

    return (
        <div className="space-y-10">
            {/* --- TOP KPIs --- */}
            <section className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <KpiCard 
                    title="Presupuesto Asignado" 
                    value={loading ? "..." : "---"} 
                    icon={Target} 
                    color="#8B5CF6"
                />
                <KpiCard 
                    title="Real Ejecutado" 
                    value={loading ? "..." : "---"} 
                    icon={BarChart} 
                    color="#00F5FF"
                />
                <KpiCard 
                    title="Desviación" 
                    value={loading ? "..." : "---"} 
                    icon={AlertTriangle} 
                    color="#FB7185"
                />
                <KpiCard 
                    title="% Cumplimiento" 
                    value={loading ? "..." : "---"} 
                    icon={TrendingUp} 
                    color="#F6C177"
                />
            </section>

            {/* --- PRESUPUESTO VS REAL --- */}
            <ChartContainer 
                title="Seguimiento Presupuestario Mensual"
                legend={[
                    { label: "Presupuesto", color: "#8B5CF6" },
                    { label: "Ejecución Real", color: "#00F5FF" }
                ]}
            >
                <div className="h-full flex items-center justify-center opacity-20">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] italic text-slate-500">Módulo de Seguimiento en Proceso de Carga</p>
                </div>
            </ChartContainer>

            {/* --- DESGLOSE POR CENTRO DE COSTE --- */}
            <PanoramicSection title="Ejecución por Departamentos / Centros de Coste">
                 <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-slate-200 dark:border-white/5 rounded-[3rem] opacity-40 space-y-4">
                    <Activity size={40} className="text-slate-500" />
                    <p className="text-[11px] font-black uppercase tracking-widest text-slate-500">Sincronice el ERP para desglosar por centros de coste</p>
                    <Button disabled variant="outline" className="text-[9px] font-black uppercase tracking-widest">Configurar Mappings</Button>
                </div>
            </PanoramicSection>
        </div>
    );
}
