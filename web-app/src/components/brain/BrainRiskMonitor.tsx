"use client";

import React from "react";
import { AlertCircle, ShieldAlert, Cpu, Share2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { BrainRiskSignal } from "@/lib/brain/contracts";
import { useIsMobile } from "@/hooks/use-mobile";

interface BrainRiskMonitorProps {
    signals: BrainRiskSignal[];
    loading?: boolean;
}

export function BrainRiskMonitor({ signals, loading }: BrainRiskMonitorProps) {
    const isMobile = useIsMobile();
    return (
        <div className="bg-white dark:bg-slate-900/40 border border-slate-800/50 rounded-xl overflow-hidden h-full">
            <div className="px-6 py-4 border-b border-slate-800/50 flex items-center justify-between bg-white dark:bg-slate-800/20">
                <h3 className="text-sm font-black text-rose-400 uppercase tracking-widest flex items-center gap-2">
                    <ShieldAlert className="h-4 w-4" />
                    Monitor de Riesgos
                </h3>
            </div>

            <div className="divide-y divide-slate-800/30 max-h-[400px] overflow-y-auto custom-scrollbar">
                {((signals as any) || []).map((signal: any) => (
                    <div key={signal.id} className={cn(
                        "hover:bg-slate-800/20 transition-colors flex gap-4",
                        isMobile ? "p-4 py-5" : "p-4"
                    )}>
                        <div className={cn(
                            "mt-1 p-2 rounded-lg shrink-0",
                            signal.level === 'critical' ? "bg-rose-500/10 text-rose-400" : "bg-orange-500/10 text-orange-400"
                        )}>
                            {signal.category === 'IA' ? <Cpu className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-1">
                                <span className={cn(
                                    "text-[10px] font-black uppercase tracking-widest",
                                    signal.level === 'critical' ? "text-rose-500" : "text-orange-500"
                                )}>
                                    {signal.level}
                                </span>
                                <span className="text-[10px] text-slate-500 font-mono">
                                    {((signal.occurred_at as any) || "").includes('T') ? signal.occurred_at.split('T')[1].substring(0, 5) : '--:--'}
                                </span>
                            </div>
                            <p className="text-xs text-slate-200 font-bold mb-1">
                                {signal.message}
                            </p>
                            {signal.tenant_name && (
                                <p className="text-[10px] text-slate-500 truncate uppercase">
                                    Impacto: {signal.tenant_name}
                                </p>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
