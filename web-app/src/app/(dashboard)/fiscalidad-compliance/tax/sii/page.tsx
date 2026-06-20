"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { 
    Cpu, ArrowLeft, Download, Plus, 
    RefreshCcw, Database, ShieldCheck, Search,
    CheckCircle2, Clock
} from "lucide-react";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { Button } from "@/components/ui/button";
import { Shell } from "@/shared/components/v2/Shell";
import { useToast } from "@/contexts/ToastContext";
import { cn } from "@/lib/utils";

export default function SIIPage() {
    const router = useRouter();
    const { toast } = useToast();

    const registros = [
        { type: "Factura Emitida", model: "F1", date: "Hace 5 min", status: "Success", ref: "AEAT-2026-0042" },
        { type: "Factura Recibida", model: "F2", date: "Hace 15 min", status: "Success", ref: "AEAT-2026-0041" },
        { type: "Bienes Inversión", model: "F3", date: "Hoy, 10:20", status: "Warning", ref: "AEAT-2026-0040" },
    ];

    return (
        <EnterprisePageTemplate
            title="SII / SII-IGIC"
            description="EcoStream Energy · Suministro Inmediato de Información · Motor AEAT V3.2 Active"
            breadcrumb={["Fiscalidad", "Tax", "SII"]}
            headerMetrics={
                <div className="flex gap-12">
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-[#FFD700]">Sync Status</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">100% OK</div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-emerald-500">Uptime</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">99.9%</div>
                    </div>
                </div>
            }
            actions={
                <div className="flex items-center gap-3">
                    <Button variant="ghost" onClick={() => router.push('/fiscalidad-compliance')} className="h-10 px-4 rounded-xl flex items-center gap-2 group transition-all">
                        <ArrowLeft size={16} />
                        <span className="text-[10px] font-black uppercase tracking-widest">Atrás</span>
                    </Button>
                    <Button onClick={() => toast("Sincronizando con AEAT...", "info")} className="h-12 px-6 rounded-xl bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-white/70 text-[10px] font-black uppercase italic tracking-widest hover:bg-slate-200 transition-all border border-slate-200 dark:border-white/5">
                        <RefreshCcw size={14} className="mr-2" /> Sync Manual
                    </Button>
                    <Button onClick={() => toast("Nueva conexión SII...", "info")} className="h-12 px-8 rounded-xl bg-[#FFD700] text-black text-[10px] font-black uppercase italic tracking-[0.2em] shadow-lg shadow-[#FFD700]/20 hover:scale-105 transition-all flex items-center gap-3">
                        <Plus size={16} /> Alta Registro
                    </Button>
                </div>
            }
        >
            <Shell className="p-10 space-y-10">
                <div className="flex justify-between items-center">
                    <h4 className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">Sincronización Transaccional SII</h4>
                    <div className="flex items-center gap-4">
                        <Button variant="ghost" className="text-[9px] font-black uppercase tracking-widest text-slate-500 italic">Ver Logs Completos →</Button>
                    </div>
                </div>

                <div className="space-y-6">
                    {registros.map((reg, i) => (
                        <div key={i} className="p-8 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-[2.5rem] group hover:bg-slate-100 dark:hover:bg-white/[0.04] transition-all flex items-center justify-between">
                            <div className="flex items-center gap-8">
                                <div className={cn(
                                    "h-14 w-14 rounded-[1.2rem] flex items-center justify-center border",
                                    reg.status === 'Success' ? "bg-emerald-500/5 border-emerald-500/10 text-emerald-500" : "bg-white dark:bg-white/5 border-amber-500/10 text-amber-400 group-hover:text-[#FFD700] transition-colors"
                                )}>
                                    <Cpu size={24} />
                                </div>
                                <div>
                                    <div className="text-[11px] font-black italic text-slate-800 dark:text-white uppercase tracking-tighter group-hover:text-[#FFD700] transition-colors">{reg.type} - {reg.model}</div>
                                    <div className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">{reg.date} | {reg.status}</div>
                                </div>
                            </div>
                            <div className="flex items-center gap-12">
                                <div className="text-right">
                                    <div className="text-[11px] font-black italic text-slate-800 dark:text-white uppercase">{reg.ref}</div>
                                    <div className="text-[8px] font-black text-[#FFD700] uppercase tracking-widest italic">Hash: AEATx2026-F</div>
                                </div>
                                <Button variant="ghost" size="icon" className="h-12 w-12 bg-white dark:bg-white/5 rounded-xl border border-slate-200 dark:border-white/5 hover:text-[#FFD700]">
                                    <Search size={18} />
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            </Shell>
        </EnterprisePageTemplate>
    );
}
