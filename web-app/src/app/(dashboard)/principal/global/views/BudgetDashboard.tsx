"use client";

import React from "react";
import { 
    ShieldCheck, Target, AlertTriangle, TrendingUp, BarChart, ChevronRight 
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

export function BudgetDashboard({ dateRange, companyId }: DashboardProps) {
    return (
        <div className="space-y-10">
            {/* --- TOP KPIs --- */}
            <section style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
                <KpiCard 
                    title="Presupuesto Global (Cons.)" 
                    value="---" 
                    icon={Target} 
                    color="#8B5CF6"
                />
                <KpiCard 
                    title="Real Consumido (Cons.)" 
                    value="---" 
                    icon={BarChart} 
                    color="#00F5FF"
                />
                <KpiCard 
                    title="Desviación Absoluta" 
                    value="---" 
                    icon={AlertTriangle} 
                    color="#FB7185"
                />
                <KpiCard 
                    title="% Ejecución Global" 
                    value="---" 
                    icon={TrendingUp} 
                    color="#F6C177"
                />
            </section>

            {/* --- PRESUPUESTO VS REAL CONSOLIDADO --- */}
            <ChartContainer 
                title="Presupuesto vs Real (Consolidado)"
                accent="#F59E0B"
                legend={[
                    { label: "Presupuesto (P)", color: "#8B5CF6" },
                    { label: "Real (R)", color: "#00F5FF" }
                ]}
            >
                 <div className="h-full flex flex-col justify-center items-center gap-6 opacity-30">
                        <BarChart size={40} className="text-slate-400" strokeWidth={1} />
                        <p className="text-[9px] font-black uppercase tracking-[0.3em] italic">No se han cargado presupuestos operativos para este periodo.</p>
                    </div>
            </ChartContainer>

            {/* --- RANKING DESVIACIONES POR EMPRESA --- */}
            <PanoramicSection 
                title="Desviación Presupuestaria por Entidad"
                accent="#F59E0B"
            >
                <div className="min-h-[250px] flex flex-col items-center justify-center border border-dashed border-slate-200 dark:border-white/5 rounded-[2.5rem] opacity-30 gap-4">
                     <ShieldCheck size={32} strokeWidth={1} className="text-slate-400" />
                     <p className="text-[10px] font-black uppercase tracking-[0.2em] italic">Consolidación de desviaciones no disponible.</p>
                </div>
            </PanoramicSection>

            {/* --- ALERTAS DE PRESUPUESTO --- */}
            <div className="p-8 bg-slate-500/5 border border-slate-500/10 rounded-[2.5rem] flex items-center justify-center text-center opacity-30 min-h-[120px]">
                <div className="flex-1">
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] italic">
                        Motor de alertas presupuestarias en espera de integración de datos maestros.
                    </p>
                </div>
            </div>
        </div>
    );
}
