"use client";

import React from "react";
import { ShieldCheck, AlertTriangle, XCircle, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn } from "@/lib/utils";
import { BrainTenantHealthRank } from "@/lib/brain/contracts";
import { useIsMobile } from "@/hooks/use-mobile";

interface BrainTenantHealthTableProps {
    tenants: BrainTenantHealthRank[];
    loading?: boolean;
}

export function BrainTenantHealthTable({ tenants, loading }: BrainTenantHealthTableProps) {
    const isMobile = useIsMobile();
    if (loading) {
        return (
            <div className="w-full bg-white dark:bg-slate-900/40 border border-slate-800/50 rounded-xl p-8 text-center text-slate-500">
                Cargando ranking de salud...
            </div>
        );
    }

    return (
        <div className="bg-white dark:bg-slate-900/40 border border-slate-800/50 rounded-xl overflow-hidden">
            <div className={cn("px-6 py-4 border-b border-slate-800/50 flex items-center justify-between bg-white dark:bg-slate-800/20", isMobile && "px-4")}>
                <h3 className="text-sm font-black text-slate-200 uppercase tracking-widest leading-none">Salud por Tenant</h3>
                {!isMobile && <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Consolidado Total</span>}
            </div>

            <div className="overflow-x-auto custom-scrollbar">
                <table className={cn("w-full text-left border-collapse", isMobile && "min-w-[600px]")}>
                    <thead>
                        <tr className="text-[10px] text-slate-500 uppercase tracking-widest border-b border-slate-800/30">
                            <th className={cn("px-6 py-4 font-black", isMobile && "px-4")}>Compañía</th>
                            <th className="px-6 py-4 font-black">Status</th>
                            <th className="px-6 py-4 font-black text-center">Score</th>
                            <th className="px-6 py-4 font-black text-right">IA Runs</th>
                            <th className="px-6 py-4 font-black text-right">Errores</th>
                            <th className="px-6 py-4 font-black text-center">Tendencia</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/30">
                        {((tenants as any) || []).map((tenant: any) => (
                            <tr key={tenant.company_id} className="group hover:bg-slate-800/30 transition-colors">
                                <td className="px-6 py-4">
                                    <div className="text-sm font-bold text-slate-200 group-hover:text-purple-400 transition-colors">
                                        {tenant.company_name}
                                    </div>
                                    <div className="text-[10px] text-slate-500 truncate max-w-[150px]">
                                        {tenant.company_id}
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    {getStatusBadge(tenant.status)}
                                </td>
                                <td className="px-6 py-4 text-center">
                                    <div className={cn(
                                        "text-sm font-black",
                                        tenant.health_score > 90 ? "text-emerald-400" : tenant.health_score > 70 ? "text-orange-400" : "text-rose-400"
                                    )}>
                                        {tenant.health_score}%
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-right text-xs text-slate-500 dark:text-white/70 font-mono">
                                    {tenant.ai_runs}
                                </td>
                                <td className="px-6 py-4 text-right text-xs text-rose-400 font-bold font-mono">
                                    {tenant.error_count}
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex justify-center">
                                        {getTrendIcon(tenant.trend)}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

function getStatusBadge(status: string) {
    switch (status) {
        case 'healthy':
            return (
                <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-black uppercase">
                    <ShieldCheck className="h-3 w-3" />
                    Optimo
                </div>
            );
        case 'warning':
            return (
                <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-orange-500/10 text-orange-400 border border-orange-500/20 text-[10px] font-black uppercase">
                    <AlertTriangle className="h-3 w-3" />
                    Atención
                </div>
            );
        case 'critical':
            return (
                <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20 text-[10px] font-black uppercase">
                    <XCircle className="h-3 w-3" />
                    Riesgo
                </div>
            );
        default: return null;
    }
}

function getTrendIcon(trend: string) {
    switch (trend) {
        case 'improving': return <TrendingUp className="h-4 w-4 text-emerald-400" />;
        case 'declining': return <TrendingDown className="h-4 w-4 text-rose-400" />;
        default: return <Minus className="h-4 w-4 text-slate-500" />;
    }
}
