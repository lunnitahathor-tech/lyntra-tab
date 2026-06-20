"use client";

import React, { useState, useMemo } from 'react';
import { useRouter } from "next/navigation";
import { 
    Building2, 
    Search, 
    Plus, 
    TrendingUp, 
    Calendar,
    ArrowRight,
    Users,
    Download,
    FilterX,
    Layers,
    Target
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { motion, AnimatePresence } from 'framer-motion';
import { useToast } from "@/contexts/ToastContext";

import { T } from "@/shared/components/v2/tokens";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { useBudgetStats } from "@/hooks/useBudgetStats";

function PremiumShell({ children, className }: { children: React.ReactNode, className?: string }) {
    return (
        <div className={cn("rounded-2xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-white/[0.02] backdrop-blur-3xl overflow-hidden shadow-xl", className)}>
            {children}
        </div>
    );
}

export default function PresupuestosDepartamentosPage() {
    const router = useRouter();
    const { toast } = useToast();
    const [search, setSearch] = useState("");
    
    const { stats, loading } = useBudgetStats();
    
    const fmt = (num: number) => new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(num);

    const filteredDepts = useMemo(() => {
        return stats.departments.filter(d => {
            const matchesSearch = !search || 
                d.department.toLowerCase().includes(search.toLowerCase()) || 
                d.owner.toLowerCase().includes(search.toLowerCase()) ||
                d.costCenter.toLowerCase().includes(search.toLowerCase());
            return matchesSearch;
        });
    }, [search, stats.departments]);

    if (loading) {
         return (
            <EnterprisePageTemplate title="DEPARTAMENTOS" description="Auditando centros de coste..." breadcrumb={[{ label: "PRESUPUESTOS", href: "/operativa/presupuestos" }, "DEPARTAMENTOS"]} status="loading">
                 <div className="h-[60vh] flex flex-col items-center justify-center opacity-40">
                    <div className="h-12 w-12 rounded-2xl border-2 border-dashed border-violet-500 animate-spin" />
                    <p className="mt-4 text-[10px] font-black uppercase tracking-widest text-violet-400">Scan_Structure_Active</p>
                </div>
            </EnterprisePageTemplate>
        );
    }

    return (
        <EnterprisePageTemplate
            title="PRESUPUESTOS POR ÁREAS"
            description="Asignación de OPEX/CAPEX departamental y control de ejecución por centros de coste estratégicos."
            breadcrumb={[{ label: "PRESUPUESTOS", href: "/operativa/presupuestos" }, "DEPARTAMENTOS"]}
            headerActions={
                <div className="flex gap-4">
                    <Button 
                        onClick={() => toast("Exportando plan departamental...", "info")}
                        variant="ghost" 
                        className="h-11 px-6 rounded-xl border border-white/10 bg-white/5 text-white text-[10px] font-bold uppercase tracking-widest gap-2"
                    >
                        <Download size={16} /> Exportar Plan
                    </Button>
                    <Button 
                        onClick={() => toast("Funcionalidad no disponible en este nivel", "warning")}
                        className="h-11 px-8 rounded-xl bg-[#C448FA] text-white text-[10px] font-bold uppercase tracking-widest hover:scale-105 transition-all flex items-center gap-2"
                    >
                        <Plus size={18} /> Nueva Asignación
                    </Button>
                </div>
            }
            headerMetrics={
                <>
                    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Total OPEX Consolidado</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: "white", letterSpacing: "-0.01em", lineHeight: 1 }}>{fmt(stats.departments.reduce((acc, curr) => acc + curr.opex, 0))}</div>
                        </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Total CAPEX Inversión</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: T.violet, letterSpacing: "-0.01em", textTransform: "uppercase", lineHeight: 1 }}>{fmt(stats.departments.reduce((acc, curr) => acc + curr.capex, 0))}</div>
                        </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Estructura Operativa</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: T.green, letterSpacing: "-0.01em", lineHeight: 1 }}>{stats.departments.length} Áreas Activas</div>
                        </div>
                    </div>
                </>
            }
        >
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-12">
                <aside className="xl:col-span-4 space-y-8">
                    <PremiumShell className="p-10 space-y-10 border-[#C448FA]/20 bg-gradient-to-br from-[#C448FA]/5 to-transparent">
                        <div className="h-16 w-16 rounded-2xl bg-[#C448FA]/10 border border-[#C448FA]/20 flex items-center justify-center">
                            <Layers className="text-[#C448FA]" size={28} />
                        </div>
                        <div className="space-y-2">
                             <h4 className="text-3xl font-black italic tracking-tighter text-white uppercase leading-none">Visión <br/><span className="text-[#C448FA]">Consolidada</span></h4>
                             <p className="text-[9px] font-bold text-white/50 uppercase tracking-widest mt-4">Distribución global de centros de coste</p>
                        </div>
                        <Button onClick={() => router.push("/operativa/presupuestos/analitica")} className="w-full h-14 rounded-2xl bg-white text-black text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all">
                             Ir a Analítica de Ejecución
                        </Button>
                    </PremiumShell>

                    <PremiumShell className="p-8 space-y-8">
                         <div className="relative">
                             <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#C448FA]" />
                             <Input 
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="BUSCAR AREA O CC..."
                                className="h-12 w-full bg-black/40 border-white/5 pl-12 text-[9px] font-black uppercase tracking-widest text-[#C448FA] placeholder:text-muted-foreground/30 focus:border-[#C448FA]/30"
                             />
                         </div>

                         { search && (
                             <Button 
                                onClick={() => { setSearch(""); }}
                                variant="ghost" 
                                className="w-full h-11 text-[#C448FA] uppercase text-[9px] font-black tracking-widest hover:bg-[#C448FA]/10 flex items-center gap-2"
                             >
                                 <FilterX size={14} /> Limpiar Búsqueda
                             </Button>
                         )}
                    </PremiumShell>
                </aside>

                <main className="xl:col-span-8 space-y-6">
                    <div className="grid gap-6">
                        {filteredDepts.length === 0 ? (
                           <div className="h-40 flex items-center justify-center border border-dashed border-white/5 rounded-3xl opacity-30">
                               <p className="text-[10px] font-black uppercase tracking-widest">No se encontraron áreas operativas</p>
                           </div>
                        ) : (
                          <AnimatePresence mode="popLayout">
                             {filteredDepts.map((d, i) => (
                                 <motion.div
                                     layout
                                     initial={{ opacity: 0, scale: 0.98 }}
                                     animate={{ opacity: 1, scale: 1 }}
                                     transition={{ delay: i * 0.05 }}
                                     key={d.id}
                                 >
                                     <PremiumShell className="p-10 group hover:border-[#C448FA]/20 transition-all cursor-pointer">
                                         <div className="flex flex-col lg:flex-row justify-between gap-12">
                                             <div className="flex-1 space-y-8">
                                                 <div className="space-y-3">
                                                     <div className="flex items-center gap-4">
                                                          <Badge className="bg-[#C448FA]/10 border border-[#C448FA]/20 text-[#C448FA] text-[8px] font-black uppercase tracking-widest px-3">{d.id}</Badge>
                                                          <span className="text-[9px] font-black text-white/40 uppercase tracking-[0.2em]">{d.costCenter}</span>
                                                     </div>
                                                     <h4 className="text-3xl font-black italic tracking-tighter text-white uppercase">{d.department}</h4>
                                                     <div className="flex items-center gap-3 text-white/50">
                                                          <Users size={14} />
                                                          <span className="text-[10px] font-bold uppercase tracking-widest italic">{d.owner}</span>
                                                     </div>
                                                 </div>

                                                 <div className="grid grid-cols-2 gap-8">
                                                     <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 space-y-1">
                                                         <p className="text-[8px] font-black text-white/40 uppercase tracking-widest italic">Asignación OPEX</p>
                                                         <p className="text-xl font-black italic text-white">{fmt(d.opex)}</p>
                                                     </div>
                                                     <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 space-y-1">
                                                         <p className="text-[8px] font-black text-white/40 uppercase tracking-widest italic">Asignación CAPEX</p>
                                                         <p className="text-xl font-black italic text-white">{fmt(d.capex)}</p>
                                                     </div>
                                                 </div>
                                             </div>

                                             <div className="lg:w-56 space-y-8 flex flex-col justify-center border-l border-white/5 pl-12">
                                                 <div className="space-y-3">
                                                     <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                                                         <span className="text-white/40">Ejecución</span>
                                                         <span className={cn(d.execution > 90 ? "text-rose-500" : "text-[#C448FA]")}>{d.execution.toFixed(1)}%</span>
                                                     </div>
                                                     <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                                                         <div className={cn("h-full rounded-full transition-all duration-1000", d.execution > 90 ? "bg-rose-500" : "bg-[#C448FA]")} style={{ width: `${d.execution}%` }} />
                                                     </div>
                                                 </div>
                                                 <div className="text-right">
                                                     <p className="text-[8px] font-black text-white/40 uppercase tracking-widest italic mb-1 text-right">Monto Consolidado</p>
                                                     <h5 className="text-3xl font-black italic text-white tracking-tighter text-right">{fmt(d.total)}</h5>
                                                 </div>
                                                 <Button 
                                                    onClick={() => router.push(`/operativa/presupuestos/analitica`)}
                                                    className="w-full h-11 rounded-xl bg-white/5 border border-white/10 hover:bg-[#C448FA] hover:text-white text-[9px] font-black uppercase tracking-widest transition-all">
                                                      Auditar Centro de Coste
                                                 </Button>
                                             </div>
                                         </div>
                                     </PremiumShell>
                                 </motion.div>
                             ))}
                          </AnimatePresence>
                        )}
                    </div>
                </main>
            </div>
        </EnterprisePageTemplate>
    );
}
