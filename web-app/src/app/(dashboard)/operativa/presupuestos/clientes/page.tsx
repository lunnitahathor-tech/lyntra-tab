"use client";

import React, { useState, useMemo } from 'react';
import { useRouter } from "next/navigation";
import { 
    Briefcase, 
    Search, 
    Plus, 
    TrendingUp, 
    Calendar,
    ArrowRight,
    UserCheck,
    Clock,
    Download
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { motion, AnimatePresence } from 'framer-motion';
import { useToast } from "@/contexts/ToastContext";

import { T } from "@/shared/components/v2/tokens";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";

type CommercialBudget = {
    id: string;
    client: string;
    project: string;
    amount: string;
    status: 'Borrador' | 'Enviado' | 'Negociación' | 'Aceptado' | 'Rechazado';
    date: string;
    validity: string;
    owner: string;
};

export default function PresupuestosClientesPage() {
    const router = useRouter();
    const { toast } = useToast();
    const [search, setSearch] = useState("");
    const [date, setDate] = useState("");

    // Real Mode: If there's no commercial module connected yet, show 0 as per user policy.
    const realBudgets: CommercialBudget[] = [];

    const filteredBudgets = useMemo(() => {
        return realBudgets.filter(b => {
            const matchesSearch = !search || 
                b.client.toLowerCase().includes(search.toLowerCase()) || 
                b.project.toLowerCase().includes(search.toLowerCase()) ||
                b.id.toLowerCase().includes(search.toLowerCase());
            const matchesDate = !date || b.date === date;
            return matchesSearch && matchesDate;
        });
    }, [search, date]);

    return (
        <EnterprisePageTemplate
            title="PRESUPUESTOS DE CLIENTES"
            description="Gestión de propuestas comerciales e inteligencia de pipeline para clientes estratégicos."
            breadcrumb={[{ label: "PRESUPUESTOS", href: "/operativa/presupuestos" }, "CLIENTES"]}
            headerActions={
                <div className="flex gap-4">
                    <Button 
                        onClick={() => toast("Exportando listado comercial...", "info")}
                        variant="ghost" 
                        className="h-11 px-6 rounded-xl border border-white/10 bg-white/5 text-white text-[10px] font-bold uppercase tracking-widest gap-2"
                    >
                        <Download size={16} /> Exportar
                    </Button>
                    <Button 
                        onClick={() => toast("Funcionalidad comercial pendiente de activación", "warning")}
                        className="h-11 px-8 rounded-xl bg-[#C448FA] text-white text-[10px] font-bold uppercase tracking-widest hover:scale-105 transition-all flex items-center gap-2"
                    >
                        <Plus size={18} /> Nueva Propuesta
                    </Button>
                </div>
            }
            headerMetrics={
                <>
                    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Tasa de Conversión</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: T.green, letterSpacing: "-0.01em", lineHeight: 1 }}>0.0% (N/A)</div>
                        </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Pipeline Comercial</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: T.violet, letterSpacing: "-0.01em", textTransform: "uppercase", lineHeight: 1 }}>€0.00</div>
                        </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Cierres Est. (30d)</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: "white", letterSpacing: "-0.01em", lineHeight: 1 }}>0 Proyectos</div>
                        </div>
                    </div>
                </>
            }
        >
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-12">
                <aside className="xl:col-span-3 space-y-8">
                     <PremiumShell className="p-8 space-y-8">
                         <div className="space-y-1">
                             <h5 className="text-[10px] font-black uppercase tracking-widest text-[#C448FA] italic">Filtros de Pipeline</h5>
                             <p className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">Búsqueda de propuestas activas</p>
                         </div>

                         <div className="space-y-5">
                             <div className="space-y-2">
                                 <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest px-1">Cliente / Proyecto</label>
                                 <div className="relative">
                                     <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-600" />
                                     <Input 
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder="FILTRAR..."
                                        className="h-11 w-full bg-black border-white/5 pl-10 text-[9px] font-black uppercase tracking-widest text-[#C448FA]"
                                     />
                                 </div>
                             </div>

                             <div className="space-y-2">
                                 <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest px-1">Fecha Creación</label>
                                 <div className="relative">
                                     <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#C448FA]" />
                                     <input 
                                        type="date"
                                        value={date}
                                        onChange={(e) => setDate(e.target.value)}
                                        className="h-11 w-full bg-black border border-white/5 pl-10 rounded-xl text-[9px] font-black uppercase text-white outline-none focus:border-[#C448FA]/50"
                                     />
                                 </div>
                             </div>
                         </div>

                         <Button 
                            onClick={() => { setSearch(""); setDate(""); }}
                            className="w-full h-10 rounded-xl bg-white/5 border border-white/10 text-[8px] font-black uppercase tracking-widest text-slate-500 hover:text-white"
                         >
                             Resetear Filtros
                         </Button>
                     </PremiumShell>
                </aside>

                <main className="xl:col-span-9 space-y-6">
                    <div className="flex items-center justify-between px-4">
                        <h3 className="text-xl font-black uppercase italic tracking-tighter text-white">Propuestas Activas</h3>
                        <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest italic">0 RESULTADOS</div>
                    </div>

                    <div className="h-[400px] flex flex-col items-center justify-center border border-dashed border-white/5 rounded-[2.5rem] opacity-30 gap-6">
                        <div className="h-20 w-20 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center">
                            <Briefcase size={32} className="text-white opacity-20" />
                        </div>
                        <div className="text-center space-y-2">
                            <h4 className="text-[12px] font-black uppercase tracking-[0.3em] text-white">Pipeline Vacío</h4>
                            <p className="text-[8px] font-bold uppercase tracking-widest text-white/50">No hay propuestas comerciales activas en el sistema real</p>
                        </div>
                    </div>
                </main>
            </div>
        </EnterprisePageTemplate>
    );
}

function PremiumShell({ children, className }: { children: React.ReactNode, className?: string }) {
    return (
        <div className={cn("rounded-2xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-white/[0.02] backdrop-blur-3xl overflow-hidden shadow-xl", className)}>
            {children}
        </div>
    );
}
