
"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
    FileText, ArrowLeft, Download, Plus, 
    Calendar, Calculator, ShieldCheck, Search
} from "lucide-react";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { Button } from "@/components/ui/button";
import { Shell } from "@/shared/components/v2/Shell";
import { useToast } from "@/contexts/ToastContext";
import { cn } from "@/lib/utils";
import { useCompany } from "@/contexts/CompanyContext";

export default function WithholdingsPage() {
    const router = useRouter();
    const { toast } = useToast();
    const { activeCompanyId, activeCompany } = useCompany();
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState<any>(null);

    async function loadData() {
        setLoading(true);
        try {
            const query = activeCompanyId && activeCompanyId !== 'all' ? `?company_id=${activeCompanyId}` : '';
            const res = await fetch(`/api/fiscalidad-compliance/tax/withholdings${query}`);
            const data = await res.json();
            if (data.success) {
                setStats(data.data);
            }
        } catch (err) {
            console.error("Error loading withholdings:", err);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadData();
    }, [activeCompanyId]);

    const handleBack = () => router.push('/fiscalidad-compliance');

    const totalAmount = stats?.total || 0;

    return (
        <EnterprisePageTemplate
            title="Retenciones"
            description={`${activeCompany?.name || 'Lyntra OS'} · Modelos 111, 115 & Resúmenes Anuales GRC`}
            breadcrumb={["Fiscalidad", "Tax", "Retenciones"]}
            headerMetrics={
                <div className="flex gap-12">
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-[#FFD700]">Total Acumulado</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">
                            {loading ? "..." : `€${totalAmount.toLocaleString()}`}
                        </div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-emerald-500">Estado GRC</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">
                            {loading ? "..." : stats?.status || "VIGENTE"}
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
                    <Button onClick={() => toast("Exportando modelos de retención...", "success")} className="h-12 px-6 rounded-xl bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-white/70 text-[10px] font-black uppercase italic tracking-widest hover:bg-slate-200 transition-all border border-slate-200 dark:border-white/5">
                        <Download size={14} className="mr-2" /> PDF / XML
                    </Button>
                </div>
            }
        >
            <Shell className="p-10 space-y-10">
                <div className="flex justify-between items-center">
                    <h4 className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">Liquidaciones de Retención</h4>
                    <div className="flex items-center gap-4">
                        <div className="relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                            <input placeholder="FILTRAR MODELO..." className="h-10 pl-12 bg-white dark:bg-black border border-slate-200 dark:border-white/5 rounded-xl text-[9px] font-black uppercase tracking-widest w-64" />
                        </div>
                    </div>
                </div>

                <div className="space-y-6">
                    {loading ? (
                        [1,2].map(i => <div key={i} className="h-24 bg-slate-100 dark:bg-white/5 rounded-[2.5rem] animate-pulse" />)
                    ) : totalAmount > 0 ? (
                        <div className="p-8 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-[2.5rem] group hover:bg-slate-100 dark:hover:bg-white/[0.04] transition-all flex items-center justify-between">
                            <div className="flex items-center gap-8">
                                <div className="h-14 w-14 rounded-[1.2rem] flex items-center justify-center border bg-white dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-400 group-hover:text-[#FFD700] transition-colors">
                                    <Calculator size={24} />
                                </div>
                                <div>
                                    <div className="text-[11px] font-black italic text-slate-800 dark:text-white uppercase tracking-tighter group-hover:text-[#FFD700] transition-colors">Estimación Retenciones - Modelo 111/115</div>
                                    <div className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">{stats?.period} | Draft</div>
                                </div>
                            </div>
                            <div className="flex items-center gap-12">
                                <div className="text-right">
                                    <div className="text-[11px] font-black italic text-slate-800 dark:text-white uppercase">€{totalAmount.toLocaleString()}</div>
                                    <div className="text-[8px] font-black text-[#FFD700] uppercase tracking-widest italic">Calculado desde Operativa</div>
                                </div>
                                <Button variant="ghost" size="icon" className="h-12 w-12 bg-white dark:bg-white/5 rounded-xl border border-slate-200 dark:border-white/5 hover:text-[#FFD700]">
                                    <FileText size={18} />
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <div className="p-20 text-center grayscale opacity-40 space-y-4">
                            <Calculator size={40} className="mx-auto" />
                            <p className="text-[10px] font-black uppercase tracking-widest">Sin retenciones detectadas en el periodo</p>
                        </div>
                    )}
                </div>
            </Shell>
        </EnterprisePageTemplate>
    );
}
