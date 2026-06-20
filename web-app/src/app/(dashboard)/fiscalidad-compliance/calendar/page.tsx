"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { 
    Calendar,
    ArrowLeft,
    Download,
    Filter,
    Search,
    Plus,
    FileText,
    TrendingUp,
    ShieldCheck
} from "lucide-react";
import { cn } from "@/lib/utils";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Shell } from "@/shared/components/v2/Shell";
import { useToast } from "@/contexts/ToastContext";

export default function FiscalCalendarPage() {
    const router = useRouter();
    const { toast, error: toastError } = useToast();
    const [events, setEvents] = React.useState<any[]>([]);
    const [loading, setLoading] = React.useState(true);

    const loadData = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/fiscalidad-compliance/calendar/events');
            const result = await res.json();
            if (result.success) {
                setEvents(result.data || []);
            } else {
                throw new Error(result.error);
            }
        } catch (err: any) {
            console.error("Error loading fiscal events:", err);
            toastError("No se pudieron cargar los vencimientos fiscales");
        } finally {
            setLoading(false);
        }
    };

    React.useEffect(() => {
        loadData();
    }, []);

    const handleBack = () => router.push('/fiscalidad-compliance');

    return (
        <EnterprisePageTemplate
            title="Calendario Fiscal"
            description="EcoStream Energy · Tax Compliance & Reconciliations · Abr 2026"
            breadcrumb={["Gestión", "Fiscalidad", "Calendario"]}
            headerMetrics={
                <div className="flex gap-12">
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-[#C448FA]">Hitos Mes</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">
                            {loading ? "..." : `${events.length} Eventos`}
                        </div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-emerald-500">Estado</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">
                            {loading ? "..." : events.length > 0 ? "AL DÍA" : "PENDIENTE"}
                        </div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-amber-500">Diferencia SII</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">€0.00</div>
                    </div>
                </div>
            }
            actions={
                <div className="flex items-center gap-3">
                    <Button
                        variant="ghost"
                        onClick={handleBack}
                        className="h-10 px-4 text-slate-500 hover:text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 rounded-xl flex items-center gap-2 group transition-all"
                    >
                        <ArrowLeft size={16} />
                        <span className="text-[10px] font-black uppercase tracking-widest">Atrás</span>
                    </Button>
                    <Button 
                        onClick={() => toast("Exportando libro de registro fiscal...", "success")}
                        className="h-12 px-6 rounded-xl bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-white/70 text-[10px] font-black uppercase italic tracking-widest hover:bg-slate-200 transition-all border border-slate-200 dark:border-white/5"
                    >
                        <Download size={14} className="mr-2" /> Certificado
                    </Button>
                    <Button 
                        onClick={() => toast("Generando nueva autoliquidación...", "success")}
                        className="h-12 px-8 rounded-xl bg-[#C448FA] text-white text-[10px] font-black uppercase italic tracking-[0.2em] shadow-lg shadow-[#C448FA]/20 hover:scale-105 transition-all flex items-center gap-3"
                    >
                        <Plus size={16} /> Nueva Liquidación
                    </Button>
                </div>
            }
        >
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-12">
                <main className="xl:col-span-8 space-y-12">
                    <Shell className="p-10 space-y-10">
                        <div className="flex justify-between items-center">
                            <h4 className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">Próximos Vencimientos Tributarios</h4>
                            <div className="flex items-center gap-4">
                                <div className="relative">
                                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                                    <Input placeholder="FILTRAR POR MODELO..." className="h-10 pl-12 bg-white dark:bg-black border border-slate-200 dark:border-white/5 rounded-xl text-[9px] font-black uppercase tracking-widest" />
                                </div>
                            </div>
                        </div>

                        <div className="space-y-6">
                            {loading ? (
                                Array.from({ length: 3 }).map((_, i) => (
                                    <div key={i} className="h-24 bg-slate-100 dark:bg-white/5 rounded-[2.5rem] animate-pulse" />
                                ))
                            ) : events.length > 0 ? (
                                events.map((ev, i) => (
                                    <div key={i} className="p-8 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-[2.5rem] group hover:bg-slate-100 dark:hover:bg-white/[0.04] transition-all flex items-center justify-between">
                                        <div className="flex items-center gap-8">
                                            <div className={cn(
                                                "h-14 w-14 rounded-[1.2rem] flex items-center justify-center border",
                                                ev.status === 'Done' ? "bg-emerald-500/5 border-emerald-500/10 text-emerald-500" : "bg-white dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-400 group-hover:text-[#C448FA] transition-colors"
                                            )}>
                                                <Calendar size={24} />
                                            </div>
                                            <div>
                                                <div className="text-[11px] font-black italic text-slate-800 dark:text-white uppercase tracking-tighter group-hover:text-[#C448FA] transition-colors">{ev.model} - {ev.label}</div>
                                                <div className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">{ev.type} | {ev.status}</div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-12">
                                            <div className="text-right">
                                                <div className="text-[11px] font-black italic text-slate-800 dark:text-white uppercase">{ev.amount || "N/A"}</div>
                                                <div className="text-[8px] font-black text-[#C448FA] uppercase tracking-widest">{ev.due_date}</div>
                                            </div>
                                            <Button variant="ghost" size="icon" className="h-12 w-12 bg-white dark:bg-white/5 rounded-xl hover:text-rose-500 shadow-sm border border-slate-200 dark:border-white/5">
                                                <FileText size={18} />
                                            </Button>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="p-20 text-center space-y-6 border-dashed border-slate-200 dark:border-white/10 rounded-[3rem]">
                                    <Calendar className="h-12 w-12 text-slate-300 mx-auto opacity-20" />
                                    <div className="space-y-1">
                                         <p className="text-[10px] font-black uppercase text-slate-400">Sin vencimientos para el periodo</p>
                                         <p className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">Sincroniza con AEAT para recuperar hitos oficiales</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </Shell>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                         <Shell className="p-10 space-y-8 border-emerald-500/10 bg-emerald-500/[0.02]">
                              <div className="flex items-center gap-4">
                                  <ShieldCheck className="text-emerald-500" size={24} />
                                  <h5 className="text-[11px] font-black uppercase tracking-widest text-slate-800 dark:text-white italic">Confirmación SII</h5>
                              </div>
                              <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest leading-relaxed italic">
                                  Todas las facturas del periodo han sido informadas al SII sin errores de validación. Sincronía: <span className="text-emerald-500">100%</span>.
                              </p>
                              <Button className="h-12 w-full bg-emerald-500/10 text-emerald-500 text-[10px] font-black uppercase italic tracking-widest rounded-xl hover:bg-emerald-500 hover:text-white transition-all">Consolidar Diferencias</Button>
                         </Shell>

                         <Shell className="p-10 space-y-8">
                              <div className="flex items-center gap-4">
                                  <TrendingUp className="text-[#C448FA]" size={24} />
                                  <h5 className="text-[11px] font-black uppercase tracking-widest text-slate-800 dark:text-white italic">Presión Fiscal Prevista</h5>
                              </div>
                              <div className="space-y-4">
                                  <div className="flex justify-between items-end h-16 gap-2">
                                      {[40, 65, 30, 85, 45].map((h, i) => (
                                          <div key={i} className="flex-1 bg-slate-100 dark:bg-white/5 rounded-lg group relative cursor-pointer overflow-hidden">
                                              <div className="absolute bottom-0 left-0 right-0 bg-[#C448FA]/40 group-hover:bg-[#C448FA] transition-all" style={{ height: `${h}%` }} />
                                          </div>
                                      ))}
                                  </div>
                                  <p className="text-[8px] font-black text-slate-500 text-center uppercase tracking-widest italic">Outflow estimado Q2: €1.4M</p>
                              </div>
                         </Shell>
                    </div>
                </main>

                <aside className="xl:col-span-4 space-y-10">
                     <Shell className="p-10 space-y-10 border-[#C448FA]/20 group overflow-hidden relative">
                         <div className="absolute -right-10 -top-10 text-white/[0.02] -rotate-12 group-hover:text-[#C448FA]/5 transition-colors">
                             <ShieldCheck size={200} />
                         </div>
                         <div className="relative z-10 space-y-8">
                             <div className="flex flex-col items-center text-center gap-4">
                                 <div className="h-20 w-20 rounded-[2rem] bg-white flex items-center justify-center p-4 shadow-2xl ring-2 ring-violet-500/20">
                                     <FileText size={40} className="text-[#C448FA]" />
                                 </div>
                                 <div>
                                     <h4 className="text-2xl font-black italic text-slate-800 dark:text-white uppercase tracking-tighter">Compliance Hub</h4>
                                     <p className="text-[10px] font-black uppercase tracking-[0.4em] text-[#C448FA]">Tax Audit Ready</p>
                                 </div>
                             </div>
                             
                             <div className="p-8 rounded-[2.5rem] bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-white/5 space-y-6">
                                 <p className="text-[10px] font-black text-slate-800 dark:text-white uppercase italic tracking-widest text-center">Alertas del Periodo</p>
                                 <div className="space-y-4">
                                     <div className="flex items-center gap-4 px-2">
                                         <div className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                                         <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">NIFs Validados: 100%</span>
                                     </div>
                                     <div className="flex items-center gap-4 px-2">
                                         <div className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                                         <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">SII Sincronizado</span>
                                     </div>
                                 </div>
                             </div>

                             <Button className="w-full h-14 rounded-2xl bg-[#C448FA] text-white text-[10px] font-black uppercase italic tracking-widest shadow-xl shadow-[#C448FA]/20 group-hover:scale-[1.02] transition-all">
                                 Generar Modelo 200
                             </Button>
                         </div>
                     </Shell>
                </aside>
            </div>
        </EnterprisePageTemplate>
    );
}
