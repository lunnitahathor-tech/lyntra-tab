"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
    RefreshCw,
    ArrowLeft,
    Plus,
    Search,
    Filter,
    ArrowRight,
    Landmark,
    ArrowLeftRight,
    Zap,
    ShieldCheck,
    AlertTriangle,
    CheckCircle2,
    Clock,
    Layers,
    MoveRight,
    Activity,
    Globe,
    Lock
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/contexts/ToastContext";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { Shell } from "@/shared/components/v2/Shell";

const internalTransfers = [
    { id: 'TX-001', from: 'Santander España', to: 'BBVA Global', amount: 500000.00, currency: 'EUR', status: 'Completed', date: 'Today, 10:20' },
    { id: 'TX-002', from: 'Citi New York', to: 'Santander España', amount: 120000.00, currency: 'USD', status: 'Processing', date: 'Today, 09:12' },
    { id: 'TX-003', from: 'HSBC London', to: 'BBVA Global', amount: 45000.00, currency: 'GBP', status: 'Pending Approval', date: 'Yesterday' },
];

export default function TransferenciasPage() {
    const router = useRouter();
    const { toast } = useToast();
    const handleBack = () => router.push('/tesoreria');

    return (
        <EnterprisePageTemplate
            title="Transferencias Internas"
            description="EcoStream Energy · Intercompany Loans & Cash Concentration · Abr 2026"
            breadcrumb={["Tesorería", "Transferencias"]}
            headerMetrics={
                <div className="flex gap-12">
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-[#BC13FE]">Volumen Diario</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">€665K</div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-emerald-500">Ahorro Interés</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">€1.2K</div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-rose-500">Pendientes</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">2</div>
                    </div>
                </div>
            }
            actions={
                <div className="flex items-center gap-3">
                    <Button
                        variant="ghost"
                        onClick={handleBack}
                        className="h-10 px-4 text-slate-500 hover:text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 rounded-xl flex items-center gap-2 group transition-all"
                    >
                        <ArrowLeft size={16} />
                        <span className="text-[10px] font-black uppercase tracking-widest">Atrás</span>
                    </Button>
                    <Button 
                        onClick={() => toast("Iniciando flujo de traspaso entre cuentas...", "success")}
                        className="h-12 px-8 rounded-xl bg-[#BC13FE] text-white text-[10px] font-black uppercase italic tracking-widest shadow-lg shadow-[#BC13FE]/20 hover:scale-105 transition-all"
                    >
                        <Plus size={16} className="mr-2" /> Nueva Transferencia
                    </Button>
                </div>
            }
        >
            <div className="space-y-12">
                <Shell className="p-10 space-y-10 border-[#BC13FE]/10">
                    <div className="flex justify-between items-center">
                        <h4 className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">Histórico de Traspasos</h4>
                        <div className="flex items-center gap-4">
                             <div className="relative">
                                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                                 <Input placeholder="FILTRAR..." className="h-10 pl-10 bg-slate-100 dark:bg-white/5 border-none text-[9px] font-black uppercase tracking-widest text-[#BC13FE]" />
                             </div>
                        </div>
                    </div>

                    <div className="space-y-6">
                        {internalTransfers.map((tx, i) => (
                            <motion.div 
                                key={tx.id} 
                                initial={{ opacity: 0, x: -10 }} 
                                animate={{ opacity: 1, x: 0 }} 
                                transition={{ delay: i * 0.1 }}
                            >
                                <div className="p-8 bg-slate-100 dark:bg-white/[0.01] border border-slate-200 dark:border-white/5 rounded-[2.5rem] group hover:bg-slate-200 dark:hover:bg-white/[0.03] transition-all flex items-center justify-between">
                                    <div className="flex items-center gap-10">
                                        <div className="flex items-center gap-6">
                                            <div className="text-right">
                                                <div className="text-[11px] font-black italic text-slate-800 dark:text-white uppercase group-hover:text-[#BC13FE] transition-colors">{tx.from}</div>
                                                <div className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">ORIGEN</div>
                                            </div>
                                            <div className="h-12 w-12 rounded-2xl bg-white dark:bg-white/5 shadow-sm border border-slate-200 dark:border-white/5 flex items-center justify-center text-[#BC13FE] group-hover:scale-110 transition-transform">
                                                <MoveRight size={20} />
                                            </div>
                                            <div>
                                                <div className="text-[11px] font-black italic text-slate-800 dark:text-white uppercase group-hover:text-[#BC13FE] transition-colors">{tx.to}</div>
                                                <div className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">DESTINO</div>
                                            </div>
                                        </div>
                                        <div className="h-12 w-[1px] bg-slate-200 dark:bg-white/5 mx-4" />
                                        <div>
                                             <div className="text-2xl font-black italic text-slate-800 dark:text-white tracking-widest uppercase">
                                                 {Number(tx.amount).toLocaleString('es-ES')} <span className="text-[10px] text-slate-500 italic">{tx.currency}</span>
                                             </div>
                                             <div className="text-[8px] font-bold text-slate-400 uppercase">{tx.date}</div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-8">
                                         <Badge className={cn(
                                             "px-4 py-1.5 font-black text-[9px] uppercase border-none rounded-xl shadow-sm italic tracking-widest",
                                             tx.status === 'Completed' ? "bg-emerald-500/10 text-emerald-500" : "bg-amber-500/10 text-amber-500"
                                         )}>{tx.status}</Badge>
                                         <Button variant="ghost" size="icon" className="h-12 w-12 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/5 rounded-2xl hover:text-slate-800 dark:text-white transition-all shadow-sm">
                                             <ArrowRight size={18} />
                                         </Button>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </Shell>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 text-slate-500 dark:text-white/70">
                    <Shell className="p-10 space-y-8 border-dashed border-[#BC13FE]/20">
                        <div className="flex items-center gap-4">
                            <Layers className="text-[#BC13FE]" size={24} />
                            <h3 className="text-[11px] font-black uppercase tracking-widest text-slate-800 dark:text-white italic">Motor de Barridos (Sweeps)</h3>
                        </div>
                        <p className="text-[10px] font-bold uppercase leading-relaxed italic opacity-60 tracking-wider">
                            Configure zero-balance accounting (ZBA) rules for automatic target-balance maintenance across entity hierarchies.
                        </p>
                        <Button variant="ghost" className="w-full h-14 border border-slate-200 dark:border-white/5 bg-white/50 dark:bg-white/5 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-slate-800 dark:text-white transition-all">Configurar Barrido Automático</Button>
                    </Shell>
                    <Shell className="p-10 space-y-8 border-dashed border-amber-500/20">
                        <div className="flex items-center gap-4">
                            <Zap className="text-amber-500" size={24} />
                            <h3 className="text-[11px] font-black uppercase tracking-widest text-slate-800 dark:text-white italic">Simulador de Interliquidación</h3>
                        </div>
                        <p className="text-[10px] font-bold uppercase leading-relaxed italic opacity-60 tracking-wider">
                            Predict interest savings and liquidity impact of internal fund movements before execution.
                        </p>
                        <Button variant="ghost" className="w-full h-14 border border-slate-200 dark:border-white/5 bg-white/50 dark:bg-white/5 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-slate-800 dark:text-white transition-all">Simular Movimiento</Button>
                    </Shell>
                </div>
            </div>
        </EnterprisePageTemplate>
    );
}
