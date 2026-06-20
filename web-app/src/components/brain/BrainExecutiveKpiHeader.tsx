"use client";

import React from "react";
import { Users, MessageSquare, Cpu, Activity, TrendingUp, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { BrainExecutiveSummary } from "@/lib/brain/contracts";

interface BrainExecutiveKpiHeaderProps {
    summary: BrainExecutiveSummary;
    loading?: boolean;
}

export function BrainExecutiveKpiHeader({ summary, loading }: BrainExecutiveKpiHeaderProps) {
    const cards = [
        {
            label: "Tenants Activos",
            value: summary.total_tenants,
            icon: Users,
            color: "text-blue-400",
            bg: "bg-blue-500/10"
        },
        {
            label: "Usuarios Totales",
            value: summary.active_users,
            icon: Activity,
            color: "text-purple-400",
            bg: "bg-purple-500/10"
        },
        {
            label: "Mensajes Operativos",
            value: summary.total_messages,
            icon: MessageSquare,
            color: "text-emerald-400",
            bg: "bg-emerald-500/10"
        },
        {
            label: "Ejecuciones IA",
            value: summary.ai_runs_total,
            icon: Cpu,
            color: "text-orange-400",
            bg: "bg-orange-500/10"
        },
        {
            label: "Coste IA Estimado",
            value: `$${(summary.ai_estimated_cost as any).toFixed(2)}`,
            icon: TrendingUp,
            color: "text-pink-400",
            bg: "bg-pink-500/10"
        },
        {
            label: "Tasa de Éxito",
            value: `${summary.operational_success_rate}%`,
            icon: AlertCircle,
            color: "text-cyan-400",
            bg: "bg-cyan-500/10"
        }
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
            {(cards as any).map((card: any, idx: number) => (
                <div
                    key={idx}
                    className={cn(
                        "bg-white dark:bg-slate-900/40 border border-slate-800/50 rounded-xl p-4",
                        "hover:border-slate-700/50 transition-all duration-300 group",
                        loading && "animate-pulse"
                    )}
                >
                    <div className="flex items-center gap-3 mb-3">
                        <div className={cn("p-2 rounded-lg", card.bg)}>
                            <card.icon className={cn("h-4 w-4", card.color)} />
                        </div>
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                            {card.label}
                        </span>
                    </div>
                    <div className="text-2xl font-black text-slate-100 group-hover:text-slate-800 dark:text-white transition-colors">
                        {card.value}
                    </div>
                </div>
            ))}
        </div>
    );
}
