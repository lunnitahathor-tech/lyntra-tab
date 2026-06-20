import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Layers } from 'lucide-react';
import { BudgetExecutiveSummary } from '@/lib/brain/contracts';

interface BudgetCapexOpexBreakdownProps {
    summary: BudgetExecutiveSummary;
}

/**
 * Visualización comparativa de CAPEX vs OPEX.
 * Muestra la distribución del presupuesto entre inversión y gasto operativo.
 */
export function BudgetCapexOpexBreakdown({ summary }: BudgetCapexOpexBreakdownProps) {
    const total = summary.capex_total + summary.opex_total;
    const capexPct = total > 0 ? (summary.capex_total / total) * 100 : 0;
    const opexPct = total > 0 ? (summary.opex_total / total) * 100 : 0;

    return (
        <Card className="bg-white dark:bg-[#0a0a0a] border-slate-200 dark:border-white/5 rounded-[2.5rem] overflow-hidden h-full">
            <CardHeader className="flex flex-row items-center justify-between border-b border-slate-200 dark:border-white/5 pb-6 px-8">
                <div>
                    <CardTitle className="text-xl font-black italic tracking-tighter uppercase flex items-center gap-3 text-slate-800 dark:text-white">
                        <Layers className="h-5 w-5 text-indigo-500" />
                        CAPEX vs OPEX
                    </CardTitle>
                    <CardDescription className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">Distribución por Naturaleza</CardDescription>
                </div>
            </CardHeader>
            <CardContent className="p-8">
                <div className="space-y-10 py-4">
                    {/* CAPEX */}
                    <div className="space-y-4">
                        <div className="flex justify-between items-end">
                            <div>
                                <p className="text-[10px] font-black uppercase text-indigo-400 tracking-widest mb-1">Inversión (CAPEX)</p>
                                <p className="text-3xl font-black italic tracking-tighter text-slate-800 dark:text-white">
                                    {summary.capex_total.toLocaleString()} <span className="text-xs opacity-30 not-italic">€</span>
                                </p>
                            </div>
                            <p className="text-2xl font-black italic tracking-tighter text-indigo-500/20">
                                {capexPct.toFixed(0)}%
                            </p>
                        </div>
                        <div className="h-3 w-full bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden p-0.5">
                            <div 
                                className="h-full bg-indigo-500 rounded-full transition-all duration-1000" 
                                style={{ width: `${capexPct}%` }}
                            />
                        </div>
                    </div>

                    {/* OPEX */}
                    <div className="space-y-4">
                        <div className="flex justify-between items-end">
                            <div>
                                <p className="text-[10px] font-black uppercase text-emerald-400 tracking-widest mb-1">Operativo (OPEX)</p>
                                <p className="text-3xl font-black italic tracking-tighter text-slate-800 dark:text-white">
                                    {summary.opex_total.toLocaleString()} <span className="text-xs opacity-30 not-italic">€</span>
                                </p>
                            </div>
                            <p className="text-2xl font-black italic tracking-tighter text-emerald-500/20">
                                {opexPct.toFixed(0)}%
                            </p>
                        </div>
                        <div className="h-3 w-full bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden p-0.5">
                            <div 
                                className="h-full bg-emerald-500 rounded-full transition-all duration-1000" 
                                style={{ width: `${opexPct}%` }}
                            />
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
