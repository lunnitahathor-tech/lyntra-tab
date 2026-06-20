"use client";

import React from "react";
import { 
    Calendar, 
    ChevronLeft, 
    ChevronRight, 
    Plus,
    Clock,
    AlertCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { Shell } from "@/shared/components/v2/Shell";
import { useRouter } from "next/navigation";

export default function CalendarioDeudaPage() {
    const router = useRouter();

    return (
        <EnterprisePageTemplate
            title="Calendario de Vencimientos"
            description="EcoStream Energy · Debt Maturity Timeline & Payment Hitos · Abr 2026"
            breadcrumb={["Tesorería", "Deuda & Financiación", "Calendario"]}
            headerMetrics={
                <div className="flex gap-12">
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-[#C448FA]">Próximo Pago</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white">15 Mayo</div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-emerald-500">Cuotas Mes</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white">12 Items</div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-amber-500">Total Mes</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white">€642K</div>
                    </div>
                </div>
            }
            actions={
                <div className="flex items-center gap-3">
                    <Button
                        variant="ghost"
                        onClick={() => router.push('/deuda-financiacion')}
                        className="h-10 px-4 text-slate-500 hover:text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 rounded-xl flex items-center gap-2 group transition-all"
                    >
                        <ChevronLeft size={16} />
                        <span className="text-[10px] font-black uppercase tracking-widest">Atrás</span>
                    </Button>
                    <Button 
                        className="h-12 px-8 rounded-xl bg-[#C448FA] text-white text-[10px] font-black uppercase italic tracking-[0.2em] shadow-lg shadow-[#C448FA]/20 hover:scale-105 transition-all flex items-center gap-3"
                    >
                        <Plus size={16} /> Nueva Alerta
                    </Button>
                </div>
            }
        >

            <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
                <div className="xl:col-span-3">
                    <Shell className="p-10 h-[600px] flex items-center justify-center border-dashed border-slate-300 dark:border-white/10">
                        <div className="text-center space-y-6">
                            <Calendar size={48} className="text-slate-900 mx-auto" />
                            <h3 className="text-xl font-black italic text-slate-700 uppercase tracking-tighter">Vista Temporal de Cuotas & Hitos</h3>
                            <p className="text-[10px] font-bold text-slate-800 uppercase tracking-[0.3em]">Cargando línea de tiempo de amortizaciones y revisiones de tipo...</p>
                        </div>
                    </Shell>
                </div>

                <aside className="space-y-6">
                    <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mb-4 px-2 italic">Próximos Hitos</h4>
                    {[
                        { date: '15 Mayo', label: 'Cuota Préstamo ICO', amount: '€12.5K', type: 'Payment' },
                        { date: '22 Mayo', label: 'Vencimiento Póliza BBVA', amount: '€500K', type: 'Renewal' },
                        { date: '01 Jun', label: 'Revisión Euríbor +1.2%', amount: 'Var.', type: 'Revision' },
                    ].map((hito, i) => (
                        <Shell key={i} className="p-6 space-y-3 group hover:border-[#C448FA]/20">
                            <div className="flex justify-between items-start">
                                <Badge className="bg-[#C448FA]/10 text-[#C448FA] border-none font-black text-[8px] uppercase">{hito.type}</Badge>
                                <span className="text-[10px] font-black italic text-slate-800 dark:text-white uppercase">{hito.date}</span>
                            </div>
                            <div>
                                <h5 className="text-[11px] font-black uppercase tracking-tight text-slate-800 dark:text-white italic">{hito.label}</h5>
                                <p className="text-[9px] font-bold text-slate-600 uppercase tracking-widest">{hito.amount}</p>
                            </div>
                        </Shell>
                    ))}
                </aside>
            </div>
        </EnterprisePageTemplate>
    );
}
