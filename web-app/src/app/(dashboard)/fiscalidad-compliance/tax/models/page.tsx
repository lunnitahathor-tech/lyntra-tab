"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { 
    FileSpreadsheet, ArrowLeft, Download, Plus, 
    Search, Calendar, Filter, FileText, CheckCircle2
} from "lucide-react";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { Button } from "@/components/ui/button";
import { Shell } from "@/shared/components/v2/Shell";
import { useToast } from "@/contexts/ToastContext";
import { cn } from "@/lib/utils";

export default function FiscalModelsPage() {
    const router = useRouter();
    const { toast } = useToast();

    const modelos = [
        { model: "Modelo 303", label: "IVA Autoliquidación", period: "Feb 2026", status: "Presentado", date: "20 Mar 2026", hash: "AEAT-303-X82" },
        { model: "Modelo 111", label: "Retenciones IRPF", period: "Feb 2026", status: "Presentado", date: "20 Mar 2026", hash: "AEAT-111-Z12" },
        { model: "Modelo 349", label: "Op. Intracomunitarias", period: "Feb 2026", status: "Presentado", date: "20 Mar 2026", hash: "AEAT-349-Y44" },
        { model: "Modelo 200", label: "Impuesto Sociedades", period: "Anual 2025", status: "Borrador", date: "---", hash: "PENDING" },
    ];

    return (
        <EnterprisePageTemplate
            title="Modelos & Declaraciones"
            description="EcoStream Energy · Archivo Histórico de Obligaciones Tributarias GRC"
            breadcrumb={["Fiscalidad", "Tax", "Modelos"]}
            headerMetrics={
                <div className="flex gap-12">
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-[#FFD700]">Modelos Presentados</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">12 / 12</div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-emerald-500">Estado Audit</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">Ready</div>
                    </div>
                </div>
            }
            actions={
                <div className="flex items-center gap-3">
                    <Button variant="ghost" onClick={() => router.push('/fiscalidad-compliance')} className="h-10 px-4 rounded-xl flex items-center gap-2 group transition-all">
                        <ArrowLeft size={16} />
                        <span className="text-[10px] font-black uppercase tracking-widest">Atrás</span>
                    </Button>
                    <Button onClick={() => toast("Exportando repositorio de modelos...", "success")} className="h-12 px-6 rounded-xl bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-white/70 text-[10px] font-black uppercase italic tracking-widest hover:bg-slate-200 transition-all border border-slate-200 dark:border-white/5">
                        <Download size={14} className="mr-2" /> ZIP Archivo
                    </Button>
                </div>
            }
        >
            <Shell className="p-10 space-y-10">
                <div className="flex justify-between items-center">
                    <h4 className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">Historial de Declaraciones AEAT</h4>
                    <div className="flex items-center gap-4">
                        <div className="relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                            <input placeholder="BUSCAR MODELO..." className="h-10 pl-12 bg-white dark:bg-black border border-slate-200 dark:border-white/5 rounded-xl text-[9px] font-black uppercase tracking-widest w-64" />
                        </div>
                        <Button variant="ghost" size="icon" className="h-10 w-10 border border-slate-200 dark:border-white/5 rounded-xl"><Filter size={16} /></Button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {modelos.map((item, i) => (
                        <div key={i} className="p-8 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-[2.5rem] group hover:bg-slate-100 dark:hover:bg-white/[0.04] transition-all relative overflow-hidden">
                            <div className="flex justify-between items-start mb-8">
                                <div className="h-14 w-14 rounded-[1.2rem] bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-400 group-hover:text-[#FFD700] group-hover:border-[#FFD700]/30 transition-all">
                                    <FileSpreadsheet size={24} />
                                </div>
                                <div className={cn(
                                    "px-3 py-1 rounded-lg text-[8px] font-black uppercase tracking-widest border",
                                    item.status === 'Presentado' ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" : "bg-amber-500/10 text-amber-500 border-amber-500/20"
                                )}>
                                    {item.status}
                                </div>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <h4 className="text-[12px] font-black uppercase tracking-tighter text-slate-800 dark:text-white group-hover:text-[#FFD700] transition-colors">{item.model}</h4>
                                    <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">{item.label}</p>
                                </div>
                                <div className="flex justify-between items-end border-t border-slate-200 dark:border-white/5 pt-4">
                                    <div className="space-y-1">
                                        <div className="text-[7px] font-black text-slate-400 uppercase tracking-widest">Periodo | Presentación</div>
                                        <div className="text-[10px] font-black italic text-slate-600 dark:text-white/60 uppercase">{item.period} · {item.date}</div>
                                    </div>
                                    <Button variant="ghost" size="sm" className="text-[8px] font-black uppercase tracking-widest text-[#FFD700] hover:bg-[#FFD700]/5 px-4 rounded-lg">
                                        DESCARGAR JUSTIFICANTE →
                                    </Button>
                                </div>
                            </div>
                            <div className="absolute top-0 right-0 p-1 opacity-0 group-hover:opacity-100 transition-opacity">
                               <div className="text-[6px] font-mono text-slate-400 bg-white/10 px-2 py-1 rounded border border-white/5">HASH: {item.hash}</div>
                            </div>
                        </div>
                    ))}
                </div>
            </Shell>
        </EnterprisePageTemplate>
    );
}
