"use client";

import React from "react";
import { 
    Landmark, 
    CreditCard, 
    Banknote, 
    RefreshCw, 
    FileText, 
    CheckSquare 
} from "lucide-react";
import { T } from "@/shared/components/v2/tokens";

interface KpiCardProps {
    icon: React.ElementType;
    label: string;
    value: string;
    sub: string;
    accent: string;
}

function KpiCard({ icon: Icon, label, value, sub, accent }: KpiCardProps) {
    return (
        <div className="flex-1 min-w-[200px] p-6 bg-slate-100 dark:bg-white/[0.03] border border-slate-200 dark:border-white/5 rounded-[2rem] hover:bg-[#C448FA]/5 transition-all group">
            <div className="flex items-center justify-between mb-4">
                <div className="h-10 w-10 rounded-2xl bg-white/[0.05] flex items-center justify-center text-slate-400 group-hover:text-[#C448FA] shadow-xl group-hover:rotate-12 transition-all">
                    <Icon size={16} />
                </div>
                <div className="text-[10px] font-black uppercase tracking-widest text-[#C448FA]">Status OK</div>
            </div>
            <div className="space-y-1">
                <p className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-500 italic">{label}</p>
                <h3 className="text-2xl font-black italic text-slate-800 dark:text-white uppercase tracking-tighter tabular-nums">{value}</h3>
                <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">{sub}</p>
            </div>
        </div>
    );
}

interface BanksKpiRowProps {
    kpis?: {
        totalBalance: number;
        accountCount: number;
        bankCount: number;
        lastSync: string;
    };
}

export function BanksKpiRow({ kpis }: BanksKpiRowProps) {
    const formatCurrency = (val: number) => {
        if (val >= 1000000) return `€${(val / 1000000).toFixed(1)}M`;
        if (val >= 1000) return `€${(val / 1000).toFixed(1)}K`;
        return `€${val.toFixed(2)}`;
    };

    return (
        <div className="flex flex-wrap gap-6 animate-in fade-in slide-in-from-top-6 duration-1000 delay-200">
            <KpiCard icon={Landmark} label="Bancos Conectados" value={kpis?.bankCount.toString().padStart(2, '0') || "00"} sub="Entidades Activas" accent={T.violet} />
            <KpiCard icon={CreditCard} label="Cuentas Activas" value={kpis?.accountCount.toString().padStart(2, '0') || "00"} sub="IBANs Verificados" accent={T.emerald} />
            <KpiCard icon={Banknote} label="Saldo Agregado" value={kpis ? formatCurrency(kpis.totalBalance) : "€0.0"} sub="Liquidez Total" accent={T.amber} />
            <KpiCard icon={RefreshCw} label="Última Sincro" value="Real" sub="API Connect Multi" accent={T.violet} />
            <KpiCard icon={FileText} label="Extra. Pendientes" value="00" sub="Por procesar" accent={T.rose} />
            <KpiCard icon={CheckSquare} label="Conciliaciones" value="00" sub="Tareas Abiertas" accent={T.indigo} />
        </div>
    );
}
