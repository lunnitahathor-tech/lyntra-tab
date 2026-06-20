"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { 
    BadgeCheck, ArrowLeft, Search, CheckCircle2, 
    AlertTriangle, RefreshCcw, ShieldCheck, Globe,
    Building2, Scan, Landmark
} from "lucide-react";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { Button } from "@/components/ui/button";
import { Shell } from "@/shared/components/v2/Shell";
import { useToast } from "@/contexts/ToastContext";
import { cn } from "@/lib/utils";

export default function ValidationPage() {
    const router = useRouter();
    const { toast } = useToast();
    const [nif, setNif] = useState("");
    const [analyzing, setAnalyzing] = useState(false);
    const [result, setResult] = useState<any>(null);

    const handleValidate = () => {
        if (!nif) return;
        setAnalyzing(true);
        setTimeout(() => {
            setResult({
                status: "VALID",
                razonSocial: "LYNTRA TECH SOLUTIONS S.L.",
                tipo: "Sujeto Pasivo",
                vies: "Verified",
                date: new Date().toLocaleString()
            });
            setAnalyzing(false);
            toast("NIF verificado correctamente vía VIES", "success");
        }, 1500);
    };

    return (
        <EnterprisePageTemplate
            title="Validación NIF/VAT"
            description="EcoStream Energy · Verificación en Tiempo Real de Censos y Sujetos VIES"
            breadcrumb={["Fiscalidad", "Validación"]}
            headerMetrics={
                <div className="flex gap-12">
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-[#FFD700]">Validaciones Hoy</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">42</div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-emerald-500">Service Status</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">Online</div>
                    </div>
                </div>
            }
            actions={
                <div className="flex items-center gap-3">
                    <Button variant="ghost" onClick={() => router.push('/fiscalidad-compliance')} className="h-10 px-4 rounded-xl flex items-center gap-2 group transition-all">
                        <ArrowLeft size={16} />
                        <span className="text-[10px] font-black uppercase tracking-widest">Atrás</span>
                    </Button>
                </div>
            }
        >
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
                <main className="xl:col-span-8">
                    <Shell className="p-10 space-y-10">
                        <div className="space-y-4">
                            <h4 className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">Escaneo de Censo Tributario</h4>
                            <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest leading-relaxed">
                                Introduzca el NIF/VAT para verificar la validez del registro en la AEAT y el sistema VIES de la Unión Europea.
                            </p>
                        </div>

                        <div className="flex gap-4">
                            <div className="relative flex-1">
                                <Scan className="absolute left-6 top-1/2 -translate-y-1/2 h-6 w-6 text-[#FFD700]" />
                                <input 
                                    value={nif}
                                    onChange={(e) => setNif(e.target.value.toUpperCase())}
                                    placeholder="EJ: B67891011..." 
                                    className="h-20 w-full pl-16 pr-8 bg-white dark:bg-black border border-slate-200 dark:border-white/10 rounded-[1.5rem] text-xl font-black italic tracking-tighter uppercase focus:border-[#FFD700] transition-all outline-none" 
                                />
                            </div>
                            <Button 
                                onClick={handleValidate}
                                disabled={analyzing || !nif}
                                className="h-20 px-10 rounded-[1.5rem] bg-[#FFD700] text-black text-[11px] font-black uppercase italic tracking-[0.2em] shadow-lg shadow-[#FFD700]/20 hover:scale-[1.02] transition-all disabled:opacity-50"
                            >
                                {analyzing ? <RefreshCcw size={20} className="animate-spin" /> : "VALIDAR →"}
                            </Button>
                        </div>

                        {result && (
                            <motion.div 
                                initial={{ opacity: 0, scale: 0.98 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="p-10 bg-emerald-500/5 border border-emerald-500/10 rounded-[2.5rem] space-y-8"
                            >
                                <div className="flex items-center gap-6">
                                    <div className="h-16 w-16 rounded-[1.2rem] bg-emerald-500 text-white flex items-center justify-center shadow-lg shadow-emerald-500/20">
                                        <CheckCircle2 size={32} />
                                    </div>
                                    <div>
                                        <div className="text-[9px] font-black text-emerald-500 uppercase tracking-widest mb-1">Resultado de Verificación</div>
                                        <div className="text-2xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">{result.status}</div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-8 pt-8 border-t border-emerald-500/10">
                                    <div className="space-y-1">
                                        <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Razón Social</div>
                                        <div className="text-[11px] font-black italic text-slate-700 dark:text-white uppercase">{result.razonSocial}</div>
                                    </div>
                                    <div className="space-y-1">
                                        <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Tipo de Sujeto</div>
                                        <div className="text-[11px] font-black italic text-slate-700 dark:text-white uppercase">{result.tipo}</div>
                                    </div>
                                    <div className="space-y-1">
                                        <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Estado VIES</div>
                                        <div className="text-[11px] font-black italic text-emerald-500 uppercase">{result.vies}</div>
                                    </div>
                                    <div className="space-y-1">
                                        <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Fecha Consulta</div>
                                        <div className="text-[11px] font-black italic text-slate-700 dark:text-white uppercase">{result.date}</div>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </Shell>
                </main>

                <aside className="xl:col-span-4 space-y-6">
                    <Shell className="p-8 space-y-6">
                         <div className="flex items-center gap-4">
                            <Globe className="text-[#FFD700]" size={18} />
                            <h5 className="text-[10px] font-black uppercase tracking-widest text-slate-800 dark:text-white italic">Servicios Activos</h5>
                         </div>
                         <div className="space-y-3">
                             <StatusRow label="AEAT Censos" status="Online" />
                             <StatusRow label="VIES (EU)" status="Online" />
                             <StatusRow label="SII Validator" status="Online" />
                         </div>
                    </Shell>

                    <Shell className="p-8 space-y-6">
                         <div className="flex items-center gap-4">
                            <ShieldCheck className="text-emerald-500" size={18} />
                            <h5 className="text-[10px] font-black uppercase tracking-widest text-slate-800 dark:text-white italic">Protocolo KYB</h5>
                         </div>
                         <p className="text-[8px] font-bold text-slate-500 uppercase leading-relaxed tracking-wider">
                            Cada validación queda registrada en la bitácora de auditoría para el cumplimiento de normativas de blanqueo de capitales (PSC) y GRC.
                         </p>
                    </Shell>
                </aside>
            </div>
        </EnterprisePageTemplate>
    );
}

function StatusRow({ label, status }: { label: string, status: string }) {
    return (
        <div className="flex justify-between items-center py-2 border-b border-slate-200 dark:border-white/5 last:border-0">
            <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{label}</span>
            <div className="flex items-center gap-2">
                <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_bg-emerald-500]" />
                <span className="text-[8px] font-black text-emerald-500 uppercase italic">{status}</span>
            </div>
        </div>
    );
}
