import { 
    Receipt, Users2, CreditCard, PieChart, TrendingUp, Search, Filter, ChevronRight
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

export function CollectionsDashboard({ dateRange, companyId }: DashboardProps) {
    return (
        <div className="space-y-10">
            {/* --- TOP KPIs --- */}
            <section style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
                <KpiCard 
                    title="Ingresos Totales (Global)" 
                    value="---" 
                    icon={Receipt} 
                    color="#2DD4BF"
                />
                <KpiCard 
                    title="Nº Transacciones" 
                    value="---" 
                    icon={Users2} 
                    color="#8B5CF6"
                />
                <KpiCard 
                    title="Ticket Medio" 
                    value="---" 
                    icon={CreditCard} 
                    color="#00F5FF"
                />
                <KpiCard 
                    title="Tasa Cobro / Facturado" 
                    value="---" 
                    icon={TrendingUp} 
                    color="#F6C177"
                />
            </section>

            {/* --- INGRESOS POR CANAL --- */}
            <section className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                <div className="xl:col-span-2">
                    <ChartContainer 
                        title="Canales de Cobro Consolidados"
                        accent="#06B6D4"
                        legend={[
                            { label: "Transferencia", color: "#8B5CF6" },
                            { label: "TPV / Stripe", color: "#00F5FF" },
                            { label: "Efectivo / Otros", color: "#F6C177" }
                        ]}
                    >
                        <div className="h-full flex flex-col justify-center items-center gap-6 opacity-30">
                            <PieChart size={40} className="text-slate-400 group-hover:scale-110 transition-transform" strokeWidth={1} />
                            <p className="text-[9px] font-black uppercase tracking-[0.3em] italic">No se han consolidado canales de cobro operativos.</p>
                        </div>
                    </ChartContainer>
                </div>

                <div 
                    className="transition-all duration-300 shadow-[var(--card-shadow)] space-y-6 min-h-[300px] flex flex-col justify-center"
                    style={{
                        background: `linear-gradient(135deg, color-mix(in srgb, #06B6D4 12%, var(--color-card-bg)) 0%, var(--color-card-bg) 100%)`,
                        backdropFilter: "blur(8px)",
                        borderTop: "0.5px solid color-mix(in srgb, var(--violet), transparent 60%)",
                        borderRight: "0.5px solid color-mix(in srgb, var(--violet), transparent 60%)",
                        borderBottom: "0.5px solid color-mix(in srgb, var(--violet), transparent 60%)",
                        borderLeft: `3px solid #06B6D4`,
                        borderRadius: 20,
                        padding: "24px 28px",
                    }}
                >
                    <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-4 italic opacity-40">Top Canales por Rendimiento</h4>
                    <div className="flex flex-col items-center justify-center flex-1 opacity-20 border border-dashed border-white/5 rounded-xl py-10">
                         <p className="text-[8px] font-black uppercase tracking-[0.2em]">Cero métricas de canal</p>
                    </div>
                </div>
            </section>

            {/* --- RANKING EMPRESAS POR INGRESOS --- */}
            <PanoramicSection 
                title="Distribución de Ingresos por Entidad"
                accent="#06B6D4"
            >
                <div className="min-h-[250px] flex flex-col items-center justify-center border border-dashed border-slate-200 dark:border-white/5 rounded-[2.5rem] opacity-30 gap-6">
                     <Receipt size={48} strokeWidth={1} className="text-slate-400" />
                     <div className="space-y-2 text-center">
                         <h3 className="text-lg font-black uppercase tracking-[0.2em]">Cero ingresos detectados</h3>
                         <p className="text-[10px] font-bold uppercase tracking-widest italic max-w-sm leading-relaxed">
                             No se han registrado entradas de capital en las entidades del grupo comercial.
                         </p>
                     </div>
                </div>
            </PanoramicSection>
        </div>
    );
}
