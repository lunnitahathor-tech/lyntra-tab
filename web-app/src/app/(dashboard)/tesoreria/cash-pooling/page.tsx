"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
    Layers,
    ArrowLeft,
    RefreshCw,
    Search,
    TrendingUp,
    Zap,
    Activity,
    ArrowDownLeft,
    ArrowUpRight,
    ShieldCheck,
    Globe,
    Cpu,
    ArrowRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/contexts/ToastContext";

const poolHierarchies = [
    { id: 'POOL-EUR', name: 'Pool Global de Efectivo EU', currency: 'EUR', master: 'Santander Holding', subAccounts: 12, balance: '€3.8M', status: 'Activo' },
    { id: 'POOL-USD', name: 'Hub de Liquidez AMER', currency: 'USD', master: 'Citi NY', subAccounts: 4, balance: '$1.1M', status: 'Activo' },
    { id: 'POOL-GBP', name: 'Pool de Tesorería UK', currency: 'GBP', master: 'HSBC London', subAccounts: 3, balance: '£420K', status: 'Mantenimiento' },
];

import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { Shell } from "@/shared/components/v2/Shell";

// Removed local PremiumShell

export default function CashPoolingPage() {
    const router = useRouter();
    const { toast } = useToast();
    const [pools, setPools] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const loadData = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/treasury/cash-position');
            const result = await res.json();
            const summary = result.summary || {};
            setPools([
                { id: 'POOL-EUR', name: 'Pool Global de Efectivo EU', currency: 'EUR', master: 'Santander Holding', subAccounts: result.positions?.length || 0, balance: `€${((summary.total_available || 0)/1000000).toFixed(1)}M`, status: 'Activo' },
                { id: 'POOL-USD', name: 'Hub de Liquidez AMER', currency: 'USD', master: 'Citi NY', subAccounts: 0, balance: '$0.0M', status: 'Activo' },
            ]);
        } catch (err) {
            console.error("Error loading pools:", err);
        } finally {
            setLoading(false);
        }
    };

    React.useEffect(() => {
        loadData();
    }, []);

    const handleBack = () => router.push('/tesoreria/bancos');

    return (
        <EnterprisePageTemplate
            title="Cash Pooling"
            description="Lyntra Global Liquidity Concentration · Hierarchy Real-Time Vision"
            breadcrumb={[
                { label: "Tesorería", href: "/tesoreria/bancos" }, 
                "Cash Pooling"
            ]}
            headerMetrics={
                <div className="flex gap-12">
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-slate-500">Pools Activos</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">{loading ? "..." : pools.length}</div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-[#C448FA]">Concentración</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">98.4%</div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-emerald-500">Liquidez Maestro</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">{loading ? "..." : pools[0]?.balance || "€0.0"}</div>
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
                        <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
                        <span className="text-[10px] font-black uppercase tracking-widest">Atrás</span>
                    </Button>
                    <Button 
                        onClick={() => {
                            toast("Actualizando saldos de pooling en tiempo real...", "success");
                            loadData();
                        }}
                        className="h-12 px-6 rounded-xl bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-white/70 text-[10px] font-black uppercase italic tracking-widest hover:bg-slate-200 dark:bg-white/10 transition-all"
                    >
                        <RefreshCw size={14} className="mr-2" /> Actualizar
                    </Button>
                    <Button 
                        onClick={() => toast("Iniciando barrido manual de liquidez...", "success")}
                        className="h-12 px-8 rounded-xl bg-[#C448FA] text-white text-[10px] font-black uppercase italic tracking-[0.2em] shadow-lg shadow-[#C448FA]/20 hover:scale-105 transition-all"
                    >
                        Ejecutar Barrido
                    </Button>
                </div>
            }
        >
            <div className="space-y-12">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {loading ? (
                        Array.from({ length: 3 }).map((_, i) => (
                            <Shell key={i} className="h-64 animate-pulse opacity-10">
                                <div className="h-full w-full" />
                            </Shell>
                        ))
                    ) : pools.map((pool, i) => (
                        <motion.div 
                            key={pool.id} 
                            initial={{ opacity: 0, y: 10 }} 
                            animate={{ opacity: 1, y: 0 }} 
                            transition={{ delay: i * 0.1 }}
                        >
                            <Shell className="p-8 group hover:border-[#C448FA]/30 transition-all relative overflow-hidden h-full flex flex-col justify-between border-[#C448FA]/5">
                                 <div className="relative z-10 space-y-6">
                                     <div className="flex justify-between items-start">
                                         <div className="flex items-center gap-4">
                                              <div className="h-12 w-12 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 flex items-center justify-center text-slate-800 dark:text-white">
                                                  <Globe size={20} />
                                              </div>
                                              <div>
                                                  <h4 className="text-[13px] font-black italic text-slate-800 dark:text-white uppercase tracking-tighter">{pool.name}</h4>
                                                  <p className="text-[8px] font-black uppercase text-slate-500 dark:text-white/20 tracking-widest">{pool.id}</p>
                                              </div>
                                          </div>
                                         <Badge className={cn(
                                             "bg-slate-100 dark:bg-white/5 text-[8px] font-black uppercase border-none",
                                             pool.status === 'Activo' ? "text-emerald-500" : "text-amber-500"
                                         )}>{pool.status}</Badge>
                                     </div>

                                          <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-white/5">
                                              <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-white/40 italic">
                                                  <span>Cuenta Maestra</span>
                                                  <span className="text-slate-800 dark:text-white">{pool.master}</span>
                                              </div>
                                              <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-white/40 italic">
                                                  <span>Cuentas Hijas</span>
                                                  <span className="text-slate-800 dark:text-white">{pool.subAccounts} Filiales</span>
                                              </div>
                                          <div className="pt-4">
                                              <p className="text-[9px] font-black uppercase tracking-widest text-slate-500 dark:text-white/30 italic border-b border-slate-200 dark:border-white/5 mb-2 pb-1">Saldo Maestro</p>
                                              <h3 className="text-3xl font-black italic text-slate-800 dark:text-white tracking-widest uppercase">{pool.balance} <span className="text-[10px] text-slate-500 dark:text-white/30 italic">[{pool.currency}]</span></h3>
                                          </div>
                                     </div>
                                 </div>
                                  <div className="pt-10 flex gap-4">
                                      <Button className="flex-1 bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-white/40 hover:bg-slate-200 dark:bg-white/10 hover:text-white text-[9px] font-black uppercase italic tracking-widest rounded-xl transition-all">Ver Jerarquía</Button>
                                      <Button variant="ghost" size="icon" className="h-10 w-10 border border-slate-200 dark:border-white/5 rounded-xl hover:text-slate-800 dark:text-white"><TrendingUp size={16} /></Button>
                                  </div>
                                 <div className="absolute -right-10 -bottom-10 text-white/[0.02] -rotate-12 group-hover:text-[#C448FA]/5 transition-colors">
                                     <Layers size={200} />
                                 </div>
                            </Shell>
                        </motion.div>
                    ))}
                </div>

                <Shell className="p-10 space-y-10 border-dashed">
                     <div className="flex items-center justify-between">
                         <div className="flex items-center gap-4">
                             <Cpu className="text-slate-800 dark:text-white" size={20} />
                             <h4 className="text-[11px] font-black uppercase tracking-widest text-slate-800 dark:text-white italic">Políticas de Concentración Automática</h4>
                         </div>
                         <Button variant="ghost" className="text-[9px] font-black uppercase text-slate-800 dark:text-white hover:underline" onClick={() => toast("Accediendo a configuración de GRC...", "success")}>Editar Reglas GRC <ArrowRight size={12} className="ml-2" /></Button>
                     </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
                          {[
                              { rule: 'Barrido Cierre de Día (18:00 CET)', target: 'Target Balance: 0', accounts: '8 Cuentas Santander', status: 'Enabled' },
                              { rule: 'Fondeo Automático (Threshold: <€10K)', target: 'Target Balance: 50K', accounts: '2 Cuentas Nomina', status: 'Active' },
                          ].map((rule, i) => (
                              <div key={i} className="p-6 bg-white/[0.01] border border-slate-200 dark:border-white/5 rounded-[1.5rem] flex items-center justify-between group hover:border-[#C448FA]/20 transition-all">
                                   <div className="space-y-2">
                                        <div className="flex items-center gap-3">
                                            <div className="h-2 w-2 rounded-full bg-emerald-500" />
                                            <h6 className="text-[10px] font-black italic text-slate-800 dark:text-white uppercase">{rule.rule}</h6>
                                        </div>
                                        <p className="text-[8px] font-bold text-slate-500 dark:text-white/20 uppercase tracking-widest">{rule.accounts} | {rule.target}</p>
                                    </div>
                                   <Badge className="bg-emerald-500/10 text-emerald-500 text-[8px] uppercase border-none">{rule.status}</Badge>
                              </div>
                          ))}
                     </div>
                </Shell>
            </div>
        </EnterprisePageTemplate>
    );
}
