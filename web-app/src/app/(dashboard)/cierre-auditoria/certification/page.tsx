"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
    ShieldCheck, ArrowLeft, Download, Plus, 
    Landmark, CheckCircle2, AlertTriangle,
    RefreshCcw, FileText, Send
} from "lucide-react";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { Button } from "@/components/ui/button";
import { Shell } from "@/shared/components/v2/Shell";
import { useToast } from "@/contexts/ToastContext";
import { cn } from "@/lib/utils";
import { useCompany } from "@/contexts/CompanyContext";

export default function CertificationPage() {
    const router = useRouter();
    const { toast } = useToast();
    const { activeCompanyId, activeCompany } = useCompany();
    const [items, setItems] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const loadData = async () => {
        setLoading(true);
        try {
            const query = activeCompanyId && activeCompanyId !== 'all' ? `?company_id=${activeCompanyId}` : '';
            const res = await fetch(`/api/cierre-auditoria/certification${query}`);
            const result = await res.json();
            if (result.success) {
                setItems(result.data || []);
            }
        } catch (err) {
            console.error("Error loading certifications:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, [activeCompanyId]);

    const confirmedCount = items.filter(i => i.status === 'Confirmado' || i.status === 'VALIDATED').length;
    const confirmedPct = items.length > 0 ? Math.round((confirmedCount / items.length) * 100) : 100;

    return (
        <EnterprisePageTemplate
            title="Certificación de Saldos"
            description={`${activeCompany?.name || 'Lyntra OS'} · Confirmación de Posiciones Bancarias`}
            breadcrumb={["Cierre & Auditoría", "Certificación"]}
            headerMetrics={
                <div className="flex gap-12">
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-[#00FFCC]">Saldos Certificados</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">
                            {loading ? "..." : `${confirmedPct}%`}
                        </div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-emerald-500">Confirmaciones</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">
                            {loading ? "..." : `${confirmedCount} / ${items.length}`}
                        </div>
                    </div>
                </div>
            }
            actions={
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => router.push('/cierre-auditoria')}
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
                    <Button onClick={() => toast("Enviando solicitudes de confirmación...", "info")} className="h-12 px-8 rounded-xl bg-[#00FFCC] text-black text-[10px] font-black uppercase italic tracking-[0.2em] shadow-lg shadow-[#00FFCC]/20 hover:scale-105 transition-all flex items-center gap-3">
                        <Send size={16} /> Enviar Solicitudes
                    </Button>
                </div>
            }
        >
            <Shell className="p-10 space-y-10">
                <div className="flex justify-between items-center">
                    <h4 className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">Circulización de Bancos & Posiciones de Efectivo</h4>
                    <div className="flex items-center gap-4">
                         <Button variant="ghost" className="text-[9px] font-black uppercase tracking-widest text-slate-500 italic">Ver Plantilla de Auditoría →</Button>
                    </div>
                </div>

                <div className="space-y-6">
                    {loading ? (
                        Array.from({ length: 2 }).map((_, i) => (
                            <div key={i} className="h-24 bg-slate-100 dark:bg-white/5 rounded-[2.5rem] animate-pulse" />
                        ))
                    ) : items.length > 0 ? (
                        items.map((item, i) => (
                            <div key={i} className="p-8 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-[2.5rem] group hover:bg-slate-100 dark:hover:bg-white/[0.04] transition-all flex items-center justify-between">
                                <div className="flex items-center gap-8">
                                    <div className={cn(
                                        "h-14 w-14 rounded-[1.2rem] flex items-center justify-center border",
                                        item.status === 'Confirmado' ? "bg-emerald-500/5 border-emerald-500/10 text-emerald-500" : "bg-white dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-400 group-hover:text-[#00FFCC] transition-colors"
                                    )}>
                                        <Landmark size={24} />
                                    </div>
                                    <div>
                                        <div className="text-[11px] font-black italic text-slate-800 dark:text-white uppercase tracking-tighter group-hover:text-[#00FFCC] transition-colors">{item.bank} - {item.account}</div>
                                        <div className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">{item.ref} | {item.status}</div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-12">
                                    <div className="text-right">
                                        <div className="text-[11px] font-black italic text-slate-800 dark:text-white uppercase">{item.amount || '€0.00'}</div>
                                        <div className={`text-[8px] font-black uppercase tracking-widest italic ${item.status === 'Confirmado' ? 'text-emerald-500' : 'text-amber-500'}`}>{item.status === 'Confirmado' ? 'Validado contra Extracto' : 'Esperando Respuesta'}</div>
                                    </div>
                                    <Button variant="ghost" size="icon" className="h-12 w-12 bg-white dark:bg-white/5 rounded-xl border border-slate-200 dark:border-white/5 hover:text-[#00FFCC]">
                                        <FileText size={18} />
                                    </Button>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="p-20 text-center text-[10px] font-black uppercase tracking-[0.2em] italic text-slate-400">
                            No hay saldos pendientes de certificación para este periodo
                        </div>
                    )}
                </div>
            </Shell>
        </EnterprisePageTemplate>
    );
}
