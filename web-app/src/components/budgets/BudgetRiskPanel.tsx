import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { ShieldAlert, ArrowRight } from 'lucide-react';
import { BudgetRiskAlert } from '@/lib/brain/contracts';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

interface BudgetRiskPanelProps {
    alerts: BudgetRiskAlert[];
    onDrilldown?: (entityId: string) => void;
}

/**
 * Panel de Alertas de Riesgo.
 * Identifica departamentos o líneas de presupuesto que presentan desviaciones críticas.
 */
export function BudgetRiskPanel({ alerts, onDrilldown }: BudgetRiskPanelProps) {
    return (
        <Card className="bg-white dark:bg-[#0a0a0a] border-slate-200 dark:border-white/5 rounded-[2.5rem] overflow-hidden h-full">
            <CardHeader className="flex flex-row items-center justify-between border-b border-slate-200 dark:border-white/5 pb-6 px-8">
                <div>
                    <CardTitle className="text-xl font-black italic tracking-tighter uppercase flex items-center gap-3 text-slate-800 dark:text-white">
                        <ShieldAlert className="h-5 w-5 text-rose-500" />
                        Áreas de Riesgo
                    </CardTitle>
                    <CardDescription className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">Desviaciones críticas actuales</CardDescription>
                </div>
            </CardHeader>
            <CardContent className="p-0">
                <div className="divide-y divide-white/5 max-h-[400px] overflow-y-auto custom-scrollbar">
                    {alerts.map((alert, i) => (
                        <div key={i} className="p-6 hover:bg-slate-50 dark:bg-white/[0.02] transition-all group cursor-default">
                            <div className="flex items-center justify-between">
                                <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                        <p className="text-[11px] font-black uppercase text-slate-800 dark:text-white tracking-[0.1em]">{alert.entity_name}</p>
                                        <Badge className={cn(
                                            "text-[8px] font-black uppercase border-none px-2 py-0.5 rounded-md",
                                            alert.risk_level === 'CRITICAL' ? "bg-rose-500/10 text-rose-500" : "bg-amber-500/10 text-amber-500"
                                        )}>
                                            {alert.risk_level === 'CRITICAL' ? 'Crítico' : 'Aviso'}
                                        </Badge>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-white/5 px-2 py-0.5 rounded-lg border border-slate-200 dark:border-white/5">
                                            <div className={cn("w-1.5 h-1.5 rounded-full", alert.variance_pct > 0 ? "bg-rose-500" : "bg-emerald-500")} />
                                            <p className="text-[10px] font-black uppercase text-slate-500 tracking-tighter">
                                                Desvío: <span className={alert.variance_pct > 0 ? "text-rose-400" : "text-emerald-400"}>
                                                    {alert.variance_pct > 0 ? '+' : ''}{alert.variance_pct.toFixed(1)}%
                                                </span>
                                            </p>
                                        </div>
                                        <p className="text-[9px] font-bold text-slate-600 uppercase tracking-widest">{alert.entity_type}</p>
                                    </div>
                                </div>
                                <div className="text-right flex items-center gap-6">
                                    <div className="hidden sm:block">
                                        <p className="text-[16px] font-black italic tracking-tighter text-slate-800 dark:text-white">
                                            {alert.real.toLocaleString()} <span className="text-[10px] opacity-30 not-italic">€</span>
                                        </p>
                                        <p className="text-[9px] font-bold text-slate-600 uppercase tracking-widest">
                                            P: {alert.planned.toLocaleString()}
                                        </p>
                                    </div>
                                    <button 
                                        onClick={() => onDrilldown?.(alert.entity_id)}
                                        className="p-3 rounded-2xl bg-slate-100 dark:bg-white/5 hover:bg-indigo-500/20 text-slate-500 hover:text-indigo-400 transition-all transform hover:scale-105"
                                        title="Ver detalle en la matriz"
                                    >
                                        <ArrowRight className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                    {alerts.length === 0 && (
                        <div className="p-16 text-center">
                            <div className="bg-emerald-500/5 p-6 rounded-[2rem] w-fit mx-auto mb-6">
                                <ShieldAlert className="h-8 w-8 text-emerald-500/20" />
                            </div>
                            <p className="text-[11px] font-black uppercase text-slate-600 tracking-[0.2em]">No se detectan desviaciones críticas</p>
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
