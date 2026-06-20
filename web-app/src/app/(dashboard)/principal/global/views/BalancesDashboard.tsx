"use client";

import React from "react";
import { 
    BarChart3, Landmark, Wallet, ArrowUpRight, History, CreditCard, ChevronRight, Activity
} from "lucide-react";
import { cn, formatLiquidity } from "@/lib/utils";
import { 
    KpiCard, PanoramicSection 
} from "../../components/dashboard-ui";
import { useLiquidity } from "@/hooks/useTreasury";
import { Button } from "@/components/ui/button";

interface DashboardProps {
    dateRange?: { from: string; to: string };
    companyId?: string;
}

export function BalancesDashboard({ dateRange, companyId }: DashboardProps) {
    const { data: liquidityData } = useLiquidity();

    const accounts: any[] = [];

    return (
        <div className="space-y-10">
            {/* --- TOP KPIs --- */}
            <section style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
                <KpiCard 
                    title="Saldo Total Consolidado (EUR)" 
                    value={formatLiquidity(liquidityData?.total_liquidity || 0)} 
                    icon={Wallet} 
                    color="#00F5FF"
                    subLabel={{ prefix: "Update:", text: "Real-time" }}
                />
                <KpiCard 
                    title="Cuentas Activas" 
                    value={liquidityData?.banks?.length || 0} 
                    icon={Landmark} 
                    color="#8B5CF6"
                    subLabel={{ prefix: "Bancos:", text: "Entidades Activas" }}
                />
                <KpiCard 
                    title="Divisas Gestionadas" 
                    value="---" 
                    icon={History} 
                    color="#F6C177"
                    subLabel={{ prefix: "Base:", text: "EUR" }}
                />
            </section>

            {/* --- LISTA DETALLADA DE CUENTAS --- */}
            <PanoramicSection 
                title="Cuentas Bancarias y Saldos por Entidad"
                accent="#3B82F6"
            >
                <div className="overflow-x-auto min-h-[300px] flex flex-col">
                    {accounts.length > 0 ? (
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-slate-200 dark:border-white/5 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                    <th className="text-left pb-6 pl-4">Entidad Bancaria</th>
                                    <th className="text-left pb-6">Alias / Cuenta</th>
                                    <th className="text-right pb-6">Saldo</th>
                                    <th className="text-center pb-6">Divisa</th>
                                    <th className="text-left pb-6">Empresa Propietaria</th>
                                    <th className="text-right pb-6 pr-4">Estado</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/[0.02]">
                                {accounts.map((acc, i) => {
                                    const Icon = acc.icon;
                                    return (
                                        <tr key={i} className="group hover:bg-slate-50 dark:bg-white/[0.02] transition-colors">
                                            <td className="py-6 pl-4">
                                                <div className="flex items-center gap-4">
                                                    <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5 group-hover:border-violet-500/30 transition-all">
                                                        <Icon size={16} className="text-violet-400" />
                                                    </div>
                                                    <span className="text-[11px] font-bold text-slate-800 dark:text-white uppercase">{acc.bank}</span>
                                                </div>
                                            </td>
                                            <td className="py-6">
                                                <span className="text-[10px] font-medium text-slate-500 dark:text-white/70 uppercase tracking-tight">{acc.alias}</span>
                                            </td>
                                            <td className="py-6 text-right">
                                                <span className="text-[12px] font-black text-slate-800 dark:text-white italic">{acc.balance.toLocaleString()}</span>
                                            </td>
                                            <td className="py-6 text-center">
                                                <span className="px-2 py-1 rounded-md bg-slate-100 dark:bg-white/5 text-[8px] font-black text-slate-500 dark:text-white/70 uppercase">{acc.currency}</span>
                                            </td>
                                            <td className="py-6">
                                                <span className="text-[10px] font-bold text-violet-400 uppercase tracking-widest">{acc.company}</span>
                                            </td>
                                            <td className="py-6 text-right pr-4">
                                                <div className="flex items-center justify-end gap-2">
                                                    <span className="text-[8px] font-medium text-slate-500 uppercase">{acc.update}</span>
                                                    <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center py-20 text-center opacity-30 gap-6">
                            <Landmark size={48} strokeWidth={1} className="text-slate-400" />
                            <div className="space-y-2">
                                <h3 className="text-xl font-black uppercase tracking-[0.2em]">Consolidación en curso</h3>
                                <p className="text-[10px] font-bold uppercase tracking-widest italic max-w-xs leading-relaxed">
                                    No se han detectado cuentas bancarias vinculadas al perímetro global de tesorería.
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </PanoramicSection>

            {/* --- DISTRIBUCIÓN POR BANCO --- */}
            <section style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                <div 
                    className="transition-all duration-300 shadow-[var(--card-shadow)] min-h-[250px] flex flex-col justify-center"
                    style={{
                        background: `linear-gradient(135deg, color-mix(in srgb, #3B82F6 12%, var(--color-card-bg)) 0%, var(--color-card-bg) 100%)`,
                        backdropFilter: "blur(8px)",
                        borderTop: "0.5px solid color-mix(in srgb, var(--violet), transparent 60%)",
                        borderRight: "0.5px solid color-mix(in srgb, var(--violet), transparent 60%)",
                        borderBottom: "0.5px solid color-mix(in srgb, var(--violet), transparent 60%)",
                        borderLeft: `3px solid #3B82F6`,
                        borderRadius: 20,
                        padding: "24px 28px",
                    }}
                >
                    <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-8 italic opacity-40">Concentración por Banco</h4>
                    <div className="flex flex-col items-center justify-center flex-1 opacity-20 border border-dashed border-white/5 rounded-2xl">
                         <p className="text-[8px] font-black uppercase tracking-[0.2em]">Sin datos de exposición</p>
                    </div>
                </div>

                <div 
                    className="group cursor-pointer hover:border-slate-500/30 transition-all opacity-60 flex items-center justify-between"
                    style={{
                        background: `linear-gradient(135deg, color-mix(in srgb, var(--violet) 12%, var(--color-card-bg)) 0%, var(--color-card-bg) 100%)`,
                        backdropFilter: "blur(8px)",
                        borderTop: "0.5px solid color-mix(in srgb, var(--violet), transparent 60%)",
                        borderRight: "0.5px solid color-mix(in srgb, var(--violet), transparent 60%)",
                        borderBottom: "0.5px solid color-mix(in srgb, var(--violet), transparent 60%)",
                        borderLeft: `3px solid var(--violet)`,
                        borderRadius: 20,
                        padding: "24px 28px",
                    }}
                >
                    <div className="space-y-4">
                        <h4 className="text-[12px] font-black text-slate-800 dark:text-white uppercase italic">Configurar Alertas de Saldo</h4>
                        <p className="text-[9px] font-bold text-slate-500 uppercase leading-relaxed max-w-[250px]">
                            Establezca umbrales de liquidez mínima por empresa y reciba avisos del Brain IA.
                        </p>
                        <Button className="bg-slate-700 text-white/50 rounded-xl h-10 px-6 font-black uppercase text-[9px] tracking-widest border border-white/5">
                            Pending Control
                        </Button>
                    </div>
                    <div className="h-24 w-24 rounded-full border-4 border-slate-600/20 border-t-slate-600 flex items-center justify-center transition-transform">
                        <Activity className="text-slate-500 h-8 w-8" />
                    </div>
                </div>
            </section>

        </div>
    );
}
