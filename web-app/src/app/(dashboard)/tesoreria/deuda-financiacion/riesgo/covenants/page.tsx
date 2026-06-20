"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
    ShieldCheck,
    ArrowLeft,
    RefreshCw,
    Search,
    Filter,
    ArrowRight,
    TrendingUp,
    AlertTriangle,
    CheckCircle2,
    Clock,
    Download,
    Percent,
    ArrowUpRight,
    Zap,
    Activity,
    FileText,
    GripVertical,
    BarChart3
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/contexts/ToastContext";

const covenants = [
    { id: 'COV-001', name: 'Net Debt / EBITDA', target: '< 3.0x', current: '2.8x', status: 'Warning', criticality: 'High', source: 'Sindicado 2024' },
    { id: 'COV-002', name: 'DSCR (Debt Service Cover)', target: '> 1.2x', current: '1.45x', status: 'Compliant', criticality: 'Critical', source: 'Préstamo ICO' },
    { id: 'COV-003', name: 'Equity / Assets', target: '> 35%', current: '42%', status: 'Compliant', criticality: 'Medium', source: 'Pool Bancario' },
    { id: 'COV-004', name: 'Loan to Value (LTV)', target: '< 70%', current: '68.5x', status: 'Warning', criticality: 'High', source: 'Lease Back Real Estate' },
];

function PremiumShell({ children, className }: { children: React.ReactNode, className?: string }) {
    return (
        <div className={cn("rounded-[2.5rem] border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-white/[0.02] backdrop-blur-3xl overflow-hidden shadow-2xl", className)}>
            {children}
        </div>
    );
}

export default function CovenantsPage() {
    const router = useRouter();
    const { toast } = useToast();
    const handleBack = () => router.push('/deuda-financiacion');

    return (
        <div className="min-h-screen bg-white dark:bg-black p-12 custom-scrollbar animate-in fade-in duration-1000">
            {/* Header */}
            <div className="mb-16 flex flex-col md:flex-row items-end justify-between gap-10">
                <div className="space-y-4">
                    <Button
                        variant="ghost"
                        onClick={handleBack}
                        className="h-10 px-4 -ml-2 text-slate-500 hover:text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 rounded-xl flex items-center gap-2 group transition-all"
                    >
                        <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-[#C448FA]">Financiación Estructural</span>
                    </Button>

                    <div className="space-y-2">
                        <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.4em] text-[#C448FA]">
                            <ShieldCheck size={14} /> GRC & Covenant Monitoring Desk
                        </div>
                        <h1 className="text-6xl font-black uppercase italic leading-none tracking-tighter text-slate-800 dark:text-white">
                            Covenants & <span className="text-[#C448FA]">Ratios</span>
                        </h1>
                        <p className="px-1 text-[11px] font-black uppercase italic tracking-[0.4em] text-slate-500">
                            Contractual Clause Tracking, Threshold Analysis & Breach Prevention
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap gap-4">
                    <Button 
                        onClick={() => toast("Actualizando métricas de cumplimiento...", "success")}
                        className="h-14 px-10 rounded-[1.5rem] bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-white/70 text-[11px] font-black uppercase italic tracking-[0.2em] hover:bg-slate-200 dark:bg-white/10 transition-all flex items-center gap-3"
                    >
                        <Activity size={18} /> Validar Cumplimiento
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-12">
                {/* Main List */}
                <main className="xl:col-span-8 space-y-8">
                     <PremiumShell className="p-10 space-y-10">
                        <div className="flex justify-between items-center">
                            <h4 className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">Matriz de Cumplimiento Contractual</h4>
                            <div className="flex gap-4">
                                <Badge className="bg-amber-500/10 text-amber-500 border-none px-4 py-2 font-black text-[9px] uppercase">2 Warnings</Badge>
                                <Badge className="bg-emerald-500/10 text-emerald-500 border-none px-4 py-2 font-black text-[9px] uppercase">6 Compliant</Badge>
                            </div>
                        </div>

                        <div className="space-y-6">
                            {covenants.map((cov, i) => (
                                <motion.div 
                                    key={cov.id} 
                                    initial={{ opacity: 0, x: -10 }} 
                                    animate={{ opacity: 1, x: 0 }} 
                                    transition={{ delay: i * 0.1 }}
                                >
                                    <div className="p-8 bg-white/[0.01] border border-slate-200 dark:border-white/5 rounded-[2rem] group hover:bg-white/[0.03] transition-all">
                                        <div className="flex items-center justify-between mb-6">
                                            <div className="flex items-center gap-6">
                                                <div className={cn(
                                                    "h-12 w-12 rounded-[1rem] flex items-center justify-center border transition-colors",
                                                    cov.status === 'Warning' ? "bg-amber-500/5 border-amber-500/10 text-amber-500" : "bg-emerald-500/5 border-emerald-500/10 text-emerald-500"
                                                )}>
                                                    <ShieldCheck size={20} />
                                                </div>
                                                <div>
                                                    <div className="text-[12px] font-black italic text-slate-800 dark:text-white uppercase tracking-widest">{cov.name}</div>
                                                    <div className="text-[8px] font-bold text-slate-700 uppercase">{cov.source} | {cov.id}</div>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <div className="text-[10px] font-black text-slate-500 uppercase">Status</div>
                                                <Badge className={cn(
                                                    "mt-1 font-black text-[8px] uppercase border-none rounded-lg",
                                                    cov.status === 'Compliant' ? "bg-emerald-500/10 text-emerald-500" : "bg-rose-500/10 text-rose-500 shadow-sm dark:shadow-[0_0_15px_rgba(244,63,94,0.1)]"
                                                )}>{cov.status}</Badge>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 pt-6 border-t border-slate-200 dark:border-white/5">
                                             <div className="space-y-1">
                                                 <div className="text-[8px] font-black text-slate-700 uppercase italic">Límite Contractual</div>
                                                 <div className="text-[14px] font-black text-slate-800 dark:text-white italic">{cov.target}</div>
                                             </div>
                                             <div className="space-y-1">
                                                 <div className="text-[8px] font-black text-slate-700 uppercase italic">Valor Actual</div>
                                                 <div className={cn("text-[14px] font-black italic", cov.status === 'Warning' ? 'text-amber-500' : 'text-[#C448FA]')}>{cov.current}</div>
                                             </div>
                                             <div className="space-y-1 col-span-2">
                                                 <div className="flex justify-between items-center mb-2">
                                                     <div className="text-[8px] font-black text-slate-700 uppercase italic">Buffer de Seguridad</div>
                                                     <div className="text-[8px] font-black text-emerald-500 uppercase italic">7.2% Margin</div>
                                                 </div>
                                                 <div className="h-1 w-full bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                                                     <div className="h-full bg-emerald-500" style={{ width: '82%' }} />
                                                 </div>
                                             </div>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                     </PremiumShell>
                </main>

                {/* Sidebar Risk */}
                <aside className="xl:col-span-4 space-y-8">
                     <PremiumShell className="p-10 space-y-10 bg-gradient-to-br from-amber-500/5 to-transparent border-amber-500/10 shadow-amber-500/5">
                         <div className="flex items-center gap-4">
                             <AlertTriangle className="text-amber-500" size={24} />
                             <h4 className="text-[11px] font-black uppercase tracking-widest text-slate-800 dark:text-white italic">Riesgo de Incumplimiento</h4>
                         </div>
                         <div className="space-y-6">
                            <p className="text-[9px] font-bold text-slate-600 uppercase tracking-widest leading-relaxed italic">
                                El ratio Net Debt / EBITDA se acerca al límite de 3.0x. Existe riesgo de breach en el cierre del próximo trimestre si el EBITDA se reduce &gt; 5%.
                            </p>
                            <Button className="w-full h-12 bg-amber-500/10 border border-amber-500/20 text-amber-500 text-[10px] font-black uppercase italic tracking-widest rounded-[1.5rem] hover:bg-amber-500 hover:text-white transition-all">Generar Plan de Mitigación</Button>
                         </div>
                     </PremiumShell>

                     <PremiumShell className="p-10 space-y-8">
                         <div className="flex items-center gap-4">
                             <BarChart3 className="text-slate-500" size={20} />
                             <h4 className="text-[11px] font-black uppercase tracking-widest text-slate-800 dark:text-white italic">Sensibilidad Ratios</h4>
                         </div>
                         <div className="space-y-6">
                              <div className="p-4 bg-slate-100 dark:bg-white/5 rounded-2xl border border-slate-200 dark:border-white/5">
                                  <div className="text-[9px] font-black text-slate-500 uppercase mb-2 italic">Impacto Subida Tipos (+100bps)</div>
                                  <div className="text-[12px] font-black text-rose-500 italic">DSCR -0.15x</div>
                              </div>
                              <div className="p-4 bg-slate-100 dark:bg-white/5 rounded-2xl border border-slate-200 dark:border-white/5">
                                  <div className="text-[9px] font-black text-slate-500 uppercase mb-2 italic">Impacto Reducción Deuda (-€1M)</div>
                                  <div className="text-[12px] font-black text-emerald-500 italic">Leverage -0.22x</div>
                              </div>
                         </div>
                     </PremiumShell>
                </aside>
            </div>
        </div>
    );
}
