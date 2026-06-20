
"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
    Combine, ArrowLeft, Download, Plus, 
    Search, Landmark, CheckCircle2, AlertTriangle,
    RefreshCcw, FileText, Send, Scaling, ArrowRight
} from "lucide-react";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { Button } from "@/components/ui/button";
import { Shell } from "@/shared/components/v2/Shell";
import { useToast } from "@/contexts/ToastContext";
import { cn } from "@/lib/utils";
import { useCompany } from "@/contexts/CompanyContext";

export default function ReconciliationPage() {
    const router = useRouter();
    const { toast } = useToast();
    const { activeCompanyId, activeCompany } = useCompany();
    const [items, setItems] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const loadData = async () => {
        setLoading(true);
        try {
            const query = activeCompanyId && activeCompanyId !== 'all' ? `?company_id=${activeCompanyId}` : '';
            const res = await fetch(`/api/cierre-auditoria/reconciliations${query}`);
            const result = await res.json();
            if (result.success) {
                setItems(result.data || []);
            }
        } catch (err) {
            console.error("Error loading reconciliations:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, [activeCompanyId]);

    const totalDiff = items.reduce((acc, cur) => acc + Math.abs(cur.bank_balance - cur.erp_balance), 0);
    const matchedCount = items.filter(i => i.status === 'MATCH').length;
    const matchedPct = items.length > 0 ? Math.round((matchedCount / items.length) * 100) : 100;

    return (
        <EnterprisePageTemplate
            title="Reconciliaciones"
            description={`Cruce de Datos Bancarios vs ERP · ${activeCompany?.name || 'Lyntra OS'}`}
            breadcrumb={["Cierre & Auditoría", "Reconciliaciones"]}
            headerMetrics={
                <div className="flex gap-12">
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-[#00FFCC]">Partidas Conciliadas</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">
                            {loading ? "..." : `${matchedPct}%`}
                        </div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-red-500">Diferencias</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase uppercase">
                            {loading ? "..." : `€${totalDiff.toLocaleString()}`}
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
                    <Button onClick={() => loadData()} className="h-12 px-8 rounded-xl bg-[#00FFCC] text-black text-[10px] font-black uppercase italic tracking-[0.2em] shadow-lg shadow-[#00FFCC]/20 hover:scale-105 transition-all flex items-center gap-3">
                        <RefreshCcw size={16} /> Forzar Reconciliación
                    </Button>
                </div>
            }
        >
            <Shell className="p-10 space-y-8">
                <div className="flex justify-between items-center">
                    <h4 className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">Cruce Operativo de Tesorería</h4>
                    <div className="flex items-center gap-4">
                        <Button variant="ghost" className="text-[9px] font-black uppercase tracking-widest text-slate-500 italic">Ver Lógica de Matching →</Button>
                    </div>
                </div>

                <div className="space-y-4">
                    {loading ? (
                        Array.from({ length: 3 }).map((_, i) => (
                            <div key={i} className="h-20 bg-slate-100 dark:bg-white/5 rounded-3xl animate-pulse" />
                        ))
                    ) : items.length > 0 ? (
                        items.map((item, i) => (
                            <div key={i} className="p-6 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-3xl group hover:bg-slate-100 dark:hover:bg-white/[0.04] transition-all grid grid-cols-[1.5fr_1.2fr_1.2fr_1fr_1fr] items-center gap-6">
                                <div className="flex items-center gap-4">
                                    <div className={cn(
                                        "h-12 w-12 rounded-2xl flex items-center justify-center border",
                                        item.status === 'MATCH' ? "bg-emerald-500/5 border-emerald-500/10 text-emerald-500" : 
                                        item.status === 'MISMATCH' ? "bg-red-500/5 border-red-500/10 text-red-500" :
                                        "bg-white dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-400"
                                    )}>
                                        <Landmark size={20} />
                                    </div>
                                    <div className="space-y-0.5">
                                        <div className="text-[11px] font-black italic text-slate-800 dark:text-white uppercase tracking-tighter">{item.bank}</div>
                                        <div className="text-[8px] font-bold text-slate-500 uppercase tracking-widest leading-none">{item.account}</div>
                                    </div>
                                </div>

                                <div className="space-y-1">
                                    <div className="text-[8px] font-black uppercase tracking-widest text-[#BC13FE]">Extracto Bancario</div>
                                    <div className="text-[11px] font-black italic text-slate-800 dark:text-white uppercase">€{item.bank_balance.toLocaleString()}</div>
                                </div>

                                <div className="space-y-1">
                                    <div className="text-[8px] font-black uppercase tracking-widest text-blue-500">Saldo ERP SAP</div>
                                    <div className="text-[11px] font-black italic text-slate-800 dark:text-white uppercase">€{item.erp_balance.toLocaleString()}</div>
                                </div>

                                <div className="text-[8px] font-black italic text-slate-500 dark:text-white uppercase tracking-tighter">
                                    REF: {item.ref}
                                </div>

                                <div className="flex justify-end">
                                    <span className={cn(
                                        "text-[8px] font-black uppercase tracking-[0.1em] px-4 py-1.5 rounded-full border",
                                        item.status === 'MATCH' ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500" : 
                                        item.status === 'MISMATCH' ? "bg-red-500/10 border-red-500/20 text-red-500" :
                                        "bg-slate-500/10 border-slate-500/20 text-slate-500"
                                    )}>
                                        {item.status}
                                    </span>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="p-20 text-center text-[10px] font-black uppercase tracking-[0.2em] italic text-slate-400">
                            No hay partidas pendientes de reconciliación
                        </div>
                    )}
                </div>
            </Shell>
        </EnterprisePageTemplate>
    );
}
