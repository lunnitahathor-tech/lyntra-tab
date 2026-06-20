
"use client";

import React, { useState, useEffect } from 'react';
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { 
    Layers, Building2, Wallet, TrendingUp, 
    ArrowUpRight, Landmark, PieChart, Loader2 
} from "lucide-react";
import { T } from "@/shared/components/v2/tokens";
import { cn } from "@/lib/utils";

export default function ConsolidationPage() {
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState<any>(null);

    useEffect(() => {
        async function fetchConsolidation() {
            try {
                const res = await fetch('/api/principal/consolidacion');
                const result = await res.json();
                if (result.success) setData(result.data);
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        }
        fetchConsolidation();
    }, []);

    if (loading) {
        return (
            <EnterprisePageTemplate title="Consolidación" description="Calculando balances de grupo...">
                <div className="h-96 flex flex-col items-center justify-center gap-4 text-slate-400">
                    <Loader2 size={40} className="animate-spin text-[#BC13FE]" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Agregando entidades financieras...</span>
                </div>
            </EnterprisePageTemplate>
        );
    }

    return (
        <EnterprisePageTemplate
            title="Consolidación de Grupo"
            description="Agregación financiera en tiempo real y visión estructural del holding."
            breadcrumb={["Principal", "Consolidación"]}
            headerMetrics={
                <>
                    <div>
                        <div className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">Caja Total Grupo</div>
                        <div className="text-2xl font-black text-slate-800 dark:text-white">
                            {(data?.totalCash || 0).toLocaleString()} <span className="text-sm font-normal text-slate-400 ml-1">EUR</span>
                        </div>
                    </div>
                    <div>
                        <div className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">Entidades Consolidadas</div>
                        <div className="text-2xl font-black text-[#BC13FE]">
                            {data?.byEntity?.length || 0}
                        </div>
                    </div>
                    <div>
                        <div className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">Eliminaciones IC</div>
                        <div className="text-2xl font-black text-slate-400 italic">
                            PRO
                        </div>
                    </div>
                </>
            }
        >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pb-20">
                {/* Entidades Desglosadas */}
                <div className="space-y-4">
                    <div className="flex items-center gap-2 mb-2">
                        <Building2 size={16} className="text-[#BC13FE]" />
                        <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-800 dark:text-white">Entidades del Perímetro</h3>
                    </div>
                    <div className="grid grid-cols-1 gap-3">
                        {data?.byEntity?.map((entity: any) => (
                            <div key={entity.entityId} className="p-5 rounded-2xl bg-white dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 flex items-center justify-between hover:border-[#BC13FE]/30 transition-colors">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-xl bg-[#BC13FE]/10 flex items-center justify-center text-[#BC13FE]">
                                        <Landmark size={20} />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black text-slate-800 dark:text-white uppercase">{entity.entityName}</p>
                                        <p className="text-[9px] text-slate-400 font-bold uppercase">{entity.accountsCount} Cuentas Bancarias</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-xs font-black text-slate-800 dark:text-white">
                                        {entity.totalBalance.toLocaleString()} <span className="text-[8px] text-slate-400">{entity.currency}</span>
                                    </p>
                                    <div className="mt-1 w-24 h-1.5 bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                                        <div 
                                            className="h-full bg-[#BC13FE]" 
                                            style={{ width: `${(entity.totalBalance / data.totalCash) * 100}%` }}
                                        />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Resumen de Composición */}
                <div className="space-y-4">
                    <div className="flex items-center gap-2 mb-2">
                        <PieChart size={16} className="text-[#BC13FE]" />
                        <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-800 dark:text-white">Concentración de Liquidez</h3>
                    </div>
                    <div className="p-8 rounded-[2.5rem] bg-white dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 flex flex-col items-center justify-center min-h-[300px]">
                         <div className="relative w-48 h-48 mb-8 flex items-center justify-center">
                            <div className="absolute inset-0 rounded-full border-[10px] border-slate-100 dark:border-white/5" />
                            <div className="absolute inset-0 rounded-full border-[10px] border-[#BC13FE] border-t-transparent border-l-transparent rotate-45" />
                            <Wallet size={32} className="text-[#BC13FE]" />
                         </div>
                         <div className="grid grid-cols-2 gap-8 w-full">
                            <div className="text-center">
                                <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Caja Neta</p>
                                <p className="text-lg font-black text-slate-800 dark:text-white">{data?.netPosition.toLocaleString()} €</p>
                            </div>
                            <div className="text-center">
                                <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Deuda Consolidada</p>
                                <p className="text-lg font-black text-rose-500">{(data?.totalDebt || 0).toLocaleString()} €</p>
                            </div>
                         </div>
                    </div>
                </div>
            </div>
        </EnterprisePageTemplate>
    );
}
