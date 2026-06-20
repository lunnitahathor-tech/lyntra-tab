"use client";

import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
    FileText,
    Download,
    Sparkles,
    Activity,
    PieChart,
    TrendingUp,
    ShieldCheck,
    Coffee,
    ChevronRight,
    Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { useCompany } from '@/contexts/CompanyContext';

export function ExecutiveReportGenerator() {
    const { activeCompanyId } = useCompany();
    const [generating, setGenerating] = useState(false);
    const [lastReport, setLastReport] = useState<any>(null);

    const generateReport = async () => {
        if (!activeCompanyId) return toast.error("Seleccione una empresa.");
        
        setGenerating(true);
        try {
            const res = await fetch('/api/ai/reports', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    companyId: activeCompanyId,
                    type: 'DAILY_EXECUTIVE',
                    title: "Executive Treasury Snapshot"
                })
            });

            const result = await res.json();
            if (result.success) {
                setLastReport({
                    id: result.data.id.substring(0, 8).toUpperCase(),
                    date: new Date(result.data.created_at).toLocaleDateString(),
                    title: result.data.title,
                    summary: result.data.summary
                });
                toast.success("Reporte Ejecutivo generado y persistido.");
            }
        } catch (e) {
            toast.error("Error al generar reporte.");
        } finally {
            setGenerating(false);
        }
    };

    return (
        <Card className="p-8 bg-white dark:bg-black/40 border-slate-200 dark:border-white/5 backdrop-blur-md rounded-[2.5rem] relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                <FileText size={120} className="text-[#00ECFF]" />
            </div>

            <div className="relative z-10 space-y-8">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-slate-100 dark:bg-white/5 rounded-2xl border border-slate-300 dark:border-white/10">
                            <PieChart size={24} className="text-[#00ECFF]" />
                        </div>
                        <div>
                            <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-widest">Executive Report Engine</h3>
                            <p className="text-[9px] text-slate-500 dark:text-white/30 font-black uppercase mt-1">Generación de reportes PDF para el Board</p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-5 rounded-3xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 space-y-3">
                        <h4 className="text-[10px] font-black text-slate-500 dark:text-white/40 uppercase tracking-widest">Incluir en Reporte</h4>
                        <div className="space-y-2">
                            <div className="flex items-center gap-2">
                                <CheckCircle size={10} className="text-[#4DFF00]" />
                                <span className="text-[9px] font-bold text-slate-800 dark:text-white uppercase">Consolidado de Holding</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <CheckCircle size={10} className="text-[#4DFF00]" />
                                <span className="text-[9px] font-bold text-slate-800 dark:text-white uppercase">13-Week Cash Stress Test</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <CheckCircle size={10} className="text-[#4DFF00]" />
                                <span className="text-[9px] font-bold text-slate-800 dark:text-white uppercase">MtM de Derivados FX</span>
                            </div>
                        </div>
                    </div>

                    <div className="p-5 rounded-3xl bg-white dark:bg-[#00ECFF]/5 border border-[#00ECFF]/10 flex flex-col justify-center items-center text-center space-y-3">
                        <div className="p-3 bg-white dark:bg-black rounded-full">
                            <Coffee size={18} className="text-[#00ECFF]" />
                        </div>
                        <p className="text-[9px] font-black text-slate-800 dark:text-white uppercase leading-relaxed">
                            Lyntra Brain está listo para redactar el resumen ejecutivo automáticamente.
                        </p>
                    </div>
                </div>

                {lastReport && (
                    <div className="p-4 rounded-2xl bg-white/[0.04] border border-slate-300 dark:border-white/10 flex items-center justify-between animate-in fade-in zoom-in duration-300">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-red-500/10 flex items-center justify-center">
                                <FileText size={16} className="text-red-500" />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-slate-800 dark:text-white uppercase">{lastReport.id} - {lastReport.title}</p>
                                <p className="text-[8px] text-slate-500 dark:text-white/20 font-bold uppercase">{lastReport.date}</p>
                            </div>
                        </div>
                        <Button variant="ghost" size="icon" className="h-10 w-10 text-[#00ECFF] hover:bg-[#00ECFF]/10">
                            <Download size={18} />
                        </Button>
                    </div>
                )}

                <Button
                    onClick={generateReport}
                    disabled={generating}
                    className="w-full h-14 bg-white dark:bg-[#00ECFF] hover:bg-[#00ECFF]/90 text-black font-black text-[10px] uppercase rounded-2xl transition-all shadow-lg shadow-sm dark:shadow-[#00ECFF]/20"
                >
                    {generating ? (
                        <><Loader2 className="mr-3 animate-spin" size={16} /> Redactando Reporte Neuronal...</>
                    ) : (
                        <><Sparkles className="mr-3" size={16} /> Generar Snapshot Ejecutivo (PDF)</>
                    )}
                </Button>
            </div>
        </Card>
    );
}

function CheckCircle({ size, className }: any) {
    return (
        <div className={cn("rounded-full flex items-center justify-center", className)}>
            <div className="w-1 h-1 bg-current rounded-full" />
        </div>
    );
}
