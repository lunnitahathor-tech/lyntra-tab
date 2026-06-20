"use client";

import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
    Cpu,
    Sparkles,
    Terminal,
    Activity,
    ShieldCheck,
    ChevronRight,
    RefreshCw,
    Download
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

export function IntelligenceTerminal() {
    const [analyzing, setAnalyzing] = useState(false);
    const [intelligence, setIntelligence] = useState<any>(null);

    const runFullAudit = async () => {
        setAnalyzing(true);
        try {
            const res = await fetch('/api/ai/intelligence');
            const data = await res.json();

            // Simulate neural processing delay
            await new Promise(r => setTimeout(r, 2000));

            setIntelligence(data);
            toast.success("Intelligence Snapshot Generado con éxito.");
        } catch (e) {
            toast.error("Error al conectar con Lyntra Brain.");
        } finally {
            setAnalyzing(false);
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            {/* 1. Hero Action */}
            <div className="p-10 rounded-[3rem] bg-gradient-to-br from-[#FF00FF]/10 via-transparent to-black border border-slate-200 dark:border-white/5 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-80 h-80 bg-[#FF00FF]/5 rounded-full blur-[120px] -mr-40 -mt-40 group-hover:bg-[#FF00FF]/10 transition-colors" />

                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 relative z-10">
                    <div className="space-y-4 max-w-xl">
                        <div className="flex items-center gap-3">
                            <div className="p-3 bg-white dark:bg-black rounded-2xl border border-[#FF00FF]/30 shadow-sm dark:shadow-[0_0_20px_rgba(255,0,255,0.2)]">
                                <Cpu size={28} className="text-[#FF00FF]" />
                            </div>
                            <h2 className="text-3xl font-black text-slate-800 dark:text-white uppercase tracking-tighter">Lyntra Brain v6</h2>
                        </div>
                        <p className="text-sm font-bold text-slate-500 dark:text-white/40 leading-relaxed uppercase">
                            Orquestación neuronal sobre motores de Conciliación, Forecast e Inversión.
                            Solicite un reporte ejecutivo consolidado para el comité de dirección.
                        </p>
                    </div>

                    <Button
                        onClick={runFullAudit}
                        disabled={analyzing}
                        className="h-16 px-10 bg-[#FF00FF] hover:bg-[#FF00FF]/90 text-white font-black uppercase text-xs tracking-widest rounded-3xl shadow-2xl shadow-sm dark:shadow-[#FF00FF]/20"
                    >
                        {analyzing ? (
                            <><RefreshCw className="mr-3 animate-spin" size={18} /> Procesando Modelos... </>
                        ) : (
                            <><Sparkles className="mr-3" size={18} /> Generar Reporte Inteligente</>
                        )}
                    </Button>
                </div>

                {/* Savings / Business Case Info */}
                <div className="mt-8 pt-8 border-t border-slate-200 dark:border-white/5 flex flex-wrap gap-8 items-center">
                    <div className="flex items-center gap-3">
                        <div className="w-1.5 h-1.5 rounded-full bg-[#4DFF00] animate-pulse" />
                        <span className="text-[10px] font-black text-slate-500 dark:text-white/40 uppercase tracking-widest">Lyntra Edge Brain: Autogestionado (Coste $0)</span>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="text-[10px] font-black text-[#4DFF00] uppercase tracking-widest">Ahorro Consultoría Est.: +14.200 € / mes</span>
                    </div>
                </div>
            </div>

            {/* 2. Results Section */}
            {intelligence && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in slide-in-from-bottom-4 duration-1000">

                    {/* Console View */}
                    <Card className="bg-white dark:bg-black/80 border-slate-200 dark:border-white/5 p-8 font-mono overflow-hidden">
                        <div className="flex items-center gap-2 text-[10px] text-slate-500 dark:text-white/20 uppercase tracking-widest mb-6 border-b border-slate-200 dark:border-white/5 pb-4">
                            <Terminal size={12} />
                            <span>System Logs: Neural Extraction</span>
                        </div>
                        <div className="space-y-2 text-[11px]">
                            <p className="text-[#FF00FF]">$ lyntra-brain --mode audit --consolidated</p>
                            <p className="text-slate-500 dark:text-white/40 mt-4">Connecting to MatchingEngine... <span className="text-[#4DFF00]">DONE</span></p>
                            <p className="text-slate-500 dark:text-white/40">Aggregating Entity Balances... <span className="text-[#4DFF00]">OK</span></p>
                            <p className="text-slate-500 dark:text-white/40">Fetching Scenario Multipliers... <span className="text-[#4DFF00]">READY</span></p>
                            <p className="text-slate-700 dark:text-white/80 mt-6 pt-6 border-t border-slate-200 dark:border-white/5 font-bold">Resumen Consolidado:</p>
                            <p className="text-[#00ECFF]">Caja Total: {intelligence.snapshot.totalCash.toLocaleString()} EUR</p>
                            <p className="text-red-400">Deuda Viva: {intelligence.snapshot.totalDebt.toLocaleString()} EUR</p>
                            <p className="text-[#FACC15]">Neto: {intelligence.snapshot.netPosition.toLocaleString()} EUR</p>
                        </div>
                    </Card>

                    {/* AI Insights Card */}
                    <div className="space-y-6">
                        <h3 className="text-[10px] font-black uppercase text-slate-500 dark:text-white/20 tracking-[0.3em] pl-4">Insights de IA Generativa</h3>
                        {intelligence.insights.map((insight: any, i: number) => (
                            <div key={i} className="p-6 rounded-3xl bg-white/[0.03] border border-slate-200 dark:border-white/5 flex gap-5 group hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 transition-colors">
                                <div className={cn(
                                    "p-3 rounded-2xl h-fit",
                                    insight.severity === 'WARNING' ? "bg-red-500/10 text-red-500" : "bg-white dark:bg-[#00ECFF]/10 text-[#00ECFF]"
                                )}>
                                    <Activity size={18} />
                                </div>
                                <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                        <Badge variant="outline" className="text-[8px] font-black opacity-30 border-slate-300 dark:border-white/10 uppercase">
                                            {insight.engine}
                                        </Badge>
                                        <span className="text-[8px] font-black text-slate-500 dark:text-white/20 uppercase tracking-widest">{insight.type}</span>
                                    </div>
                                    <p className="text-xs font-bold text-slate-800 dark:text-white leading-relaxed uppercase tracking-tight">
                                        {insight.message}
                                    </p>
                                    <Button variant="link" className="p-0 h-auto text-[9px] font-black text-[#FF00FF] uppercase group-hover:translate-x-1 transition-transform">
                                        Ejecutar Acción Sugerida <ChevronRight size={10} className="ml-1" />
                                    </Button>
                                </div>
                            </div>
                        ))}

                        <Button variant="outline" className="w-full h-12 border-[#FF00FF]/20 text-[#FF00FF] font-black text-[10px] uppercase rounded-2xl hover:bg-[#FF00FF]/5">
                            <Download size={14} className="mr-2" /> Descargar PDF Ejecutivo para CFO
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}
