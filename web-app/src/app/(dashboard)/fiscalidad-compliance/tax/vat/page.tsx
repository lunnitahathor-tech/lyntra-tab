
"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
    FileText, ArrowLeft, Download, Filter, 
    Search, Plus, ShieldCheck, AlertTriangle,
    CheckCircle2, TrendingUp, Info, MoreHorizontal
} from "lucide-react";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Shell } from "@/shared/components/v2/Shell";
import { useToast } from "@/contexts/ToastContext";
import { cn } from "@/lib/utils";
import { useCompany } from "@/contexts/CompanyContext";

export default function VatPage() {
    const router = useRouter();
    const { toast } = useToast();
    const { activeCompanyId, activeCompany } = useCompany();
    const [loading, setLoading] = useState(true);
    const [vatDeclarations, setVatDeclarations] = useState<any[]>([]);

    async function loadData() {
        setLoading(true);
        try {
            const query = activeCompanyId && activeCompanyId !== 'all' ? `?company_id=${activeCompanyId}` : '';
            const res = await fetch(`/api/fiscalidad-compliance/tax/vat${query}`);
            const data = await res.json();
            if (data.success) {
                setVatDeclarations(data.data || []);
            }
        } catch (err) {
            console.error("Error loading VAT stats:", err);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadData();
    }, [activeCompanyId]);

    const handleBack = () => router.push('/fiscalidad-compliance');

    const totalNet = vatDeclarations.reduce((acc, cur) => acc + cur.net, 0);
    const latest = vatDeclarations[0] || {};

    return (
        <EnterprisePageTemplate
            title="IVA / IGIC"
            description={`${activeCompany?.name || 'Lyntra OS'} · Control de autoliquidaciones y cuotas.`}
            breadcrumb={["Gestión", "Fiscalidad", "IVA / IGIC"]}
            headerMetrics={
                <div className="flex gap-12">
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-[#C448FA]">Saldo Neto Pendiente</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">
                            {loading ? "..." : `€${Math.abs(latest.net || 0).toLocaleString()}`}
                        </div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-emerald-500">Estado</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">
                            {loading ? "..." : (vatDeclarations.length > 0 ? "VERIFICADO" : "SIN DATOS")}
                        </div>
                    </div>
                </div>
            }
            actions={
                <div className="flex items-center gap-3">
                    <button
                        onClick={handleBack}
                        style={{
                            height: 40, padding: "0 16px", borderRadius: 10,
                            background: "var(--bg-surface2)", border: "0.5px solid var(--border-normal)",
                            display: "flex", alignItems: "center", gap: 8, cursor: "pointer",
                            fontFamily: "var(--font-mono)", fontSize: 9, fontWeight: 800,
                            textTransform: "uppercase", color: "var(--foreground)"
                        }}
                    >
                        <ArrowLeft size={14} /> Atrás
                    </button>
                    <Button 
                        onClick={() => toast("Exportando libro de IVA...", "success")}
                        className="h-12 px-6 rounded-xl bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-white/70 text-[10px] font-black uppercase italic tracking-widest hover:bg-slate-200 transition-all border border-slate-200 dark:border-white/5"
                    >
                        <Download size={14} className="mr-2" /> Exportar
                    </Button>
                </div>
            }
        >
            <div className="space-y-12 animate-in fade-in slide-in-from-bottom-2 duration-500">
                <main className="space-y-12">
                    {/* Active Period Highlights */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <HighlightCard 
                            title="IVA Repercutido (Output)" 
                            amount={loading ? "..." : `€${(latest.output || 0).toLocaleString()}`} 
                            desc="Ventas del periodo actual"
                            type="info"
                        />
                        <HighlightCard 
                            title="IVA Soportado (Input)" 
                            amount={loading ? "..." : `€${(latest.input || 0).toLocaleString()}`} 
                            desc="Compras vinculadas deducibles"
                            type="success"
                        />
                        <HighlightCard 
                            title="Cuota a Ingresar" 
                            amount={loading ? "..." : `€${(latest.net || 0).toLocaleString()}`} 
                            desc={`Neto provisional ${latest.period || '...'}`}
                            accent
                        />
                    </div>

                    <Shell className="p-10 lg:p-16 space-y-10">
                         <div className="flex justify-between items-center">
                            <h4 className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">Histórico de Declaraciones</h4>
                            <div className="flex items-center gap-4">
                                <Button variant="ghost" size="icon" className="h-10 w-10 bg-slate-100 dark:bg-white/5 rounded-xl"><Filter size={16} /></Button>
                                <Button variant="ghost" size="icon" className="h-10 w-10 bg-slate-100 dark:bg-white/5 rounded-xl"><Search size={16} /></Button>
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-separate border-spacing-y-4">
                                <thead>
                                    <tr className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
                                        <th className="px-6 pb-2 italic">Periodo</th>
                                        <th className="px-6 pb-2 italic">Modelo</th>
                                        <th className="px-6 pb-2 italic text-right">Devengado</th>
                                        <th className="px-6 pb-2 italic text-right">Deducible</th>
                                        <th className="px-6 pb-2 italic text-right">Neto</th>
                                        <th className="px-6 pb-2 italic">Estado</th>
                                        <th className="px-6 pb-2"></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loading ? (
                                        [1,2,3].map(i => <tr key={i} className="animate-pulse h-16 bg-slate-100 dark:bg-white/5 rounded-xl" />)
                                    ) : vatDeclarations.length > 0 ? vatDeclarations.map((dec, i) => (
                                        <tr key={i} className="group hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors">
                                            <td className="px-6 py-6 bg-slate-100 dark:bg-white/[0.03] rounded-l-[1.5rem] border-y border-l border-slate-200 dark:border-white/5 first:border-l">
                                                <div className="text-[12px] font-black text-slate-800 dark:text-white uppercase tracking-tighter italic">{dec.period}</div>
                                            </td>
                                            <td className="px-6 py-6 border-y border-slate-200 dark:border-white/5">
                                                <Badge className="bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-white/60 border-none text-[9px] px-3">M{dec.model}</Badge>
                                            </td>
                                            <td className="px-6 py-6 border-y border-slate-200 dark:border-white/5 text-right font-mono text-[11px] text-slate-500">€{(dec.output || 0).toLocaleString()}</td>
                                            <td className="px-6 py-6 border-y border-slate-200 dark:border-white/5 text-right font-mono text-[11px] text-slate-500">€{(dec.input || 0).toLocaleString()}</td>
                                            <td className="px-6 py-6 border-y border-slate-200 dark:border-white/5 text-right">
                                                <div className="text-[11px] font-black text-[#C448FA] font-mono">€{(dec.net || 0).toLocaleString()}</div>
                                            </td>
                                            <td className="px-6 py-6 border-y border-slate-200 dark:border-white/5">
                                                <Badge className={cn(
                                                    "border-none text-[9px] px-3 uppercase font-black",
                                                    dec.status === 'COMPLETED' ? "bg-emerald-500/10 text-emerald-500" : "bg-amber-500/10 text-amber-500"
                                                )}>{dec.status}</Badge>
                                            </td>
                                            <td className="px-6 py-6 bg-slate-100 dark:bg-white/[0.03] rounded-r-[1.5rem] border-y border-r border-slate-200 dark:border-white/5">
                                                <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:text-[#C448FA]"><MoreHorizontal size={18} /></Button>
                                            </td>
                                        </tr>
                                    )) : (
                                        <tr>
                                            <td colSpan={7} className="text-center py-20">
                                                <div className="flex flex-col items-center gap-4 grayscale opacity-40">
                                                    <FileText size={40} />
                                                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Sin datos operativos para el periodo</p>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </Shell>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                         <Shell className="p-10 space-y-8 border-emerald-500/10 bg-emerald-500/[0.02]">
                              <div className="flex items-center gap-4">
                                  <ShieldCheck className="text-emerald-500" size={24} />
                                  <h5 className="text-[11px] font-black uppercase tracking-widest text-slate-800 dark:text-white italic">Validación GRC - IVA</h5>
                              </div>
                              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-relaxed italic">
                                  Sincronización con el SII activa. Listos para generación de borrador oficial basado en conciliación operativa.
                              </p>
                              <div className="flex gap-4">
                                <Button className="h-12 flex-1 bg-emerald-500/10 text-emerald-500 text-[9px] font-black uppercase italic tracking-widest rounded-xl hover:bg-emerald-500 hover:text-white transition-all">Sincronizar SII</Button>
                                <Button className="h-12 flex-1 bg-slate-100 dark:bg-white/5 text-slate-500 text-[9px] font-black uppercase italic tracking-widest rounded-xl transition-all">Ver Diferencias</Button>
                              </div>
                         </Shell>

                         <Shell className="p-10 space-y-6">
                              <div className="flex items-center gap-4">
                                  <TrendingUp className="text-[#C448FA]" size={24} />
                                  <h5 className="text-[11px] font-black uppercase tracking-widest text-slate-800 dark:text-white italic">Presión por IVA</h5>
                              </div>
                              <div className="space-y-4">
                                  <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest leading-relaxed italic">
                                      Basado en el Forecast de ventas Q2, se prevé una cuota neta media estable.
                                  </p>
                                  <div className="h-2 w-full bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                                      <div className="h-full bg-[#C448FA]/40" style={{ width: '65%' }} />
                                  </div>
                              </div>
                         </Shell>
                    </div>
                </main>
            </div>
        </EnterprisePageTemplate>
    );
}


function HighlightCard({ title, amount, desc, type, accent }: any) {
    return (
        <Shell className={cn(
            "p-8 space-y-4 group transition-all duration-500 hover:translate-y-[-4px]",
            accent ? "border-[#C448FA]/20 bg-[#C448FA]/[0.02]" : "border-slate-200 dark:border-white/5"
        )}>
            <div className="flex justify-between items-start">
                <h5 className={cn(
                    "text-[9px] font-black uppercase tracking-[0.2em]",
                    accent ? "text-[#C448FA]" : "text-slate-500"
                )}>{title}</h5>
                <Info size={14} className="text-slate-300 group-hover:text-slate-500 transition-colors" />
            </div>
            <div className="space-y-1">
                <h3 className={cn(
                    "text-3xl font-black italic tracking-tighter uppercase",
                    accent ? "text-[#C448FA]" : "text-slate-800 dark:text-white"
                )}>{amount}</h3>
                <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest italic">{desc}</p>
            </div>
        </Shell>
    );
}
