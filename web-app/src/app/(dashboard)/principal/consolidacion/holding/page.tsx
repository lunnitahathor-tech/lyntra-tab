"use client";

import React, { useState, useEffect } from 'react';
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { Card } from '@/components/ui/card';
import {
    Building2,
    Globe,
    Layers,
    ArrowRightLeft,
    ShieldCheck,
    Activity,
    BarChart3,
    PieChart,
    RefreshCw,
    Download
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export default function ConsolidationHoldingPage() {
    const [loading, setLoading] = useState(false);
    const [data, setData] = useState<any>(null);

    const loadData = async () => {
        setLoading(true);
        // Simulate API call to /api/ai/intelligence but focused on consolidation
        await new Promise(r => setTimeout(r, 1500));
        setData({
            totalCash: 25150890,
            totalDebt: 4850000,
            totalInvestments: 12450800,
            netPosition: 32751690,
            entities: [
                { name: "Nexum Holding SL", cash: 12450890, debt: 2000000, color: "bg-[#BC13FE]" },
                { name: "Nexum UK Ltd", cash: 4500000, debt: 1500000, color: "bg-white dark:bg-[#00ECFF]" },
                { name: "Nexum USA Corp", cash: 8200000, debt: 1350000, color: "bg-[#4DFF00]" }
            ]
        });
        setLoading(false);
    };

    useEffect(() => {
        loadData();
    }, []);

    return (
        <EnterprisePageTemplate
            title="Consolidación de Holding"
            description="Visión agregada del patrimonio financiero del grupo, eliminaciones intercompany y control de exposición global."
            breadcrumb={["Consolidación", "Holding"]}
        >
            <div className="flex flex-col space-y-10 pb-12">

                {/* 1. Global Metrics */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <MetricCard label="Caja Agregada" value={data?.totalCash || 0} icon={Globe} color="text-[#00ECFF]" />
                    <MetricCard label="Pasivo Grupo" value={data?.totalDebt || 0} icon={Activity} color="text-red-500" />
                    <MetricCard label="Inversiones AUM" value={data?.totalInvestments || 0} icon={BarChart3} color="text-[#FACC15]" />
                    <MetricCard label="Posición Neta" value={data?.netPosition || 0} icon={ShieldCheck} color="text-[#4DFF00]" />
                </div>

                {/* 2. Visual Distribution */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* Distribution Chart (Simplified as Bars) */}
                    <Card className="lg:col-span-2 p-8 bg-white dark:bg-black/40 border-slate-200 dark:border-white/5 backdrop-blur-md space-y-8">
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-widest">Distribución por Entidad</h3>
                                <p className="text-[10px] text-slate-500 dark:text-white/30 font-bold uppercase mt-1">Saldos de caja consolidados</p>
                            </div>
                            <Button variant="ghost" size="icon" onClick={loadData} disabled={loading}>
                                <RefreshCw size={16} className={cn(loading && "animate-spin")} />
                            </Button>
                        </div>

                        <div className="space-y-10 py-4">
                            {data?.entities.map((entity: any, i: number) => (
                                <div key={i} className="space-y-3">
                                    <div className="flex justify-between items-end">
                                        <div className="flex items-center gap-3">
                                            <div className={cn("w-2 h-2 rounded-full", entity.color)} />
                                            <span className="text-xs font-black text-slate-800 dark:text-white uppercase">{entity.name}</span>
                                        </div>
                                        <span className="text-xs font-black text-slate-800 dark:text-white tabular-nums">
                                            {(entity.cash / data.totalCash * 100).toFixed(1)}%
                                            <span className="ml-2 text-[10px] text-slate-500 dark:text-white/20">({entity.cash.toLocaleString()} €)</span>
                                        </span>
                                    </div>
                                    <div className="h-2 w-full bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                                        <div
                                            className={cn("h-full transition-all duration-1000", entity.color)}
                                            style={{ width: `${entity.cash / data.totalCash * 100}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Card>

                    {/* Intercompany Snapshot */}
                    <Card className="p-8 bg-white dark:bg-black/40 border-slate-200 dark:border-white/5 backdrop-blur-md space-y-8">
                        <div className="flex items-center justify-between">
                            <h3 className="text-[10px] font-black text-slate-500 dark:text-white/30 uppercase tracking-widest">Intercompany Loans</h3>
                            <ArrowRightLeft size={16} className="text-[#BC13FE]" />
                        </div>

                        <div className="space-y-6">
                            {[
                                { from: "H", to: "UK", amount: "1.5M", desc: "Capital Funding" },
                                { from: "H", to: "USA", amount: "2.2M", desc: "Operational Bridge" }
                            ].map((loan, i) => (
                                <div key={i} className="flex items-center gap-4 p-4 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5">
                                    <div className="text-[10px] font-black text-[#BC13FE] w-6">{loan.from}</div>
                                    <div className="flex-1 h-[1px] bg-gradient-to-r from-[#BC13FE] to-transparent" />
                                    <div className="text-right">
                                        <p className="text-xs font-black text-slate-800 dark:text-white">{loan.amount} €</p>
                                        <p className="text-[8px] text-slate-500 dark:text-white/20 font-bold uppercase">{loan.desc}</p>
                                    </div>
                                    <div className="text-[10px] font-black text-slate-500 dark:text-white/40 w-6 text-right">{loan.to}</div>
                                </div>
                            ))}
                        </div>

                        <Button variant="outline" className="w-full h-11 border-slate-300 dark:border-white/10 text-[10px] font-black uppercase text-slate-800 dark:text-white hover:bg-slate-200 dark:bg-white/10">
                            Ejecutar Eliminaciones
                        </Button>
                    </Card>
                </div>
            </div>
        </EnterprisePageTemplate>
    );
}

function MetricCard({ label, value, icon: Icon, color }: any) {
    return (
        <Card className="p-6 bg-white dark:bg-black/40 border-slate-200 dark:border-white/5 backdrop-blur-md relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <Icon size={48} className={color} />
            </div>
            <div className="space-y-2 relative z-10">
                <p className="text-[9px] font-black text-slate-500 dark:text-white/30 uppercase tracking-widest">{label}</p>
                <p className="text-2xl font-black text-slate-800 dark:text-white tracking-tighter">
                    {value.toLocaleString()}
                    <span className="text-[10px] ml-1 opacity-20 font-bold">EUR</span>
                </p>
            </div>
        </Card>
    );
}
