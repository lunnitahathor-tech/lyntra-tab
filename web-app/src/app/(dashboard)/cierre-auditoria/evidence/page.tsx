
"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
    FileText, ArrowLeft, Download, Plus, 
    Search, Calendar, Filter, ShieldCheck, CheckCircle2,
    Database, Activity, Lock
} from "lucide-react";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { Button } from "@/components/ui/button";
import { Shell } from "@/shared/components/v2/Shell";
import { useToast } from "@/contexts/ToastContext";
import { cn } from "@/lib/utils";
import { useCompany } from "@/contexts/CompanyContext";

export default function EvidencePage() {
    const router = useRouter();
    const { toast } = useToast();
    const { activeCompanyId, activeCompany } = useCompany();
    const [items, setItems] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const loadData = async () => {
        setLoading(true);
        try {
            const query = activeCompanyId && activeCompanyId !== 'all' ? `?company_id=${activeCompanyId}&limit=10` : '?limit=10';
            const res = await fetch(`/api/operativa/documents${query}`);
            const result = await res.json();
            if (result.success) {
                setItems(result.data || []);
            }
        } catch (err) {
            console.error("Error loading evidences:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, [activeCompanyId]);

    return (
        <EnterprisePageTemplate
            title="Evidencias GRC"
            description={`${activeCompany?.name || 'Lyntra OS'} · Repositorio de Pruebas de Auditoría`}
            breadcrumb={["Cierre & Auditoría", "Evidencias"]}
            headerMetrics={
                <div className="flex gap-12">
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-[#00FFCC]">Repositorio Inmutable</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase uppercase">
                            {loading ? "..." : "Activo"}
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
                        <Plus size={16} /> Nueva Evidencia
                    </Button>
                </div>
            }
        >
            <Shell className="p-10 space-y-10">
                <div className="flex justify-between items-center">
                    <h4 className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">Repositorio de Pruebas e Inmutabilidad GRC</h4>
                    <div className="flex items-center gap-4">
                        <div className="relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                            <input placeholder="BUSCAR EVIDENCIA..." className="h-10 pl-12 bg-white dark:bg-black border border-slate-200 dark:border-white/5 rounded-xl text-[9px] font-black uppercase tracking-widest w-64" />
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {loading ? (
                        Array.from({ length: 4 }).map((_, i) => (
                            <div key={i} className="h-48 bg-slate-100 dark:bg-white/5 rounded-[2.5rem] animate-pulse" />
                        ))
                    ) : items.length > 0 ? (
                        items.map((item, i) => (
                            <div key={i} className="p-8 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-[2.5rem] group hover:bg-slate-100 dark:hover:bg-white/[0.04] transition-all relative overflow-hidden">
                                <div className="flex justify-between items-start mb-8">
                                    <div className="h-14 w-14 rounded-[1.2rem] bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-400 group-hover:text-[#00FFCC] group-hover:border-[#00FFCC]/30 transition-all">
                                        <Database size={24} />
                                    </div>
                                    <div className={cn(
                                        "px-3 py-1 rounded-lg text-[8px] font-black uppercase tracking-widest border",
                                        "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                                    )}>
                                        {'VALIDADO'}
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <div>
                                        <h4 className="text-[12px] font-black uppercase tracking-tighter text-slate-800 dark:text-white group-hover:text-[#00FFCC] transition-colors">{item.file_name || 'Documento'}</h4>
                                        <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">{item.mime_type || 'N/A'}</p>
                                    </div>
                                    <div className="flex justify-between items-end border-t border-slate-200 dark:border-white/5 pt-4">
                                        <div className="space-y-1">
                                            <div className="text-[7px] font-black text-slate-400 uppercase tracking-widest">Tamaño | Carga</div>
                                            <div className="text-[10px] font-black italic text-slate-600 dark:text-white/60 uppercase">{(item.size / 1024).toFixed(2)} KB · {new Date(item.created_at).toLocaleDateString()}</div>
                                        </div>
                                        <Button 
                                            variant="ghost" 
                                            size="sm" 
                                            className="text-[8px] font-black uppercase tracking-widest text-[#00FFCC] hover:bg-[#00FFCC]/5 px-4 rounded-lg"
                                            onClick={() => window.open(item.storage_path, '_blank')}
                                        >
                                            VER EVIDENCIA →
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="col-span-2 p-20 text-center text-[10px] font-black uppercase tracking-[0.2em] italic text-slate-400">
                            No se han encontrado evidencias documentales en el periodo actual
                        </div>
                    )}
                </div>
            </Shell>
        </EnterprisePageTemplate>
    );
}
