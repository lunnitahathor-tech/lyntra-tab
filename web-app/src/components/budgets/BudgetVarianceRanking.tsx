"use client";

import React, { useMemo } from 'react';
import { 
    AlertTriangle, 
    ArrowDownRight, 
    ArrowUpRight, 
    TrendingDown, 
    TrendingUp,
    ChevronRight
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BudgetLine, BudgetLineConsumptionSummary, BudgetControlPolicy } from '@/lib/brain/contracts';
import { BudgetVarianceService } from '@/lib/brain/budget-variance.service';
import { cn } from '@/lib/utils';

interface BudgetVarianceRankingProps {
    lines: BudgetLine[];
    consumption: BudgetLineConsumptionSummary[];
    policy?: BudgetControlPolicy;
    currency?: string;
}

export function BudgetVarianceRanking({ 
    lines, 
    consumption, 
    policy,
    currency = "€" 
}: BudgetVarianceRankingProps) {
    
    // Calcular agregados por línea
    const rankings = useMemo(() => {
        const lineData = lines.map(line => {
            const lineConsumption = consumption.filter(c => c.line_id === line.id);
            const totalActual = lineConsumption.reduce((acc, curr) => acc + curr.accrued, 0);
            
            // Aquí idealmente necesitaríamos el total planificado acumulado hasta la fecha.
            // Para este componente, compararemos el TOTAL REAL vs el TOTAL PLANIFICADO (simplificado)
            // En una versión real, usaríamos una ventana temporal exacta.
            
            // Mock de planned total (sumamos lo que haya en la matriz si tuviéramos acceso, 
            // pero aquí recibimos las líneas. Vamos a asumir que el consumo se compara contra el presupuesto anual)
            // NOTA: En producción esto vendría pre-calculado del servicio.
            
            return {
                line,
                actual: totalActual,
                // Asumimos un planned base or buscamos en metadatos si existiera
                planned: (line as any).planned_total || 0 
            };
        });

        // Filtrar solo las que tienen desviación negativa (sobrecoste)
        return lineData
            .map(d => ({
                ...d,
                variance: BudgetVarianceService.calculateVariance(d.actual, d.planned, policy)
            }))
            .filter(d => d.variance.status === 'CRITICAL')
            .sort((a, b) => b.variance.absolute_delta - a.variance.absolute_delta)
            .slice(0, 5);

    }, [lines, consumption, policy]);

    if (rankings.length === 0) return null;

    return (
        <Card className="bg-slate-50 dark:bg-white/[0.02] border-slate-200 dark:border-white/5 rounded-[2.5rem] overflow-hidden shadow-2xl">
            <CardHeader className="p-8 pb-4 border-b border-slate-200 dark:border-white/5 bg-white/[0.01]">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-rose-500/10 rounded-xl">
                        <AlertTriangle className="h-5 w-5 text-rose-500" />
                    </div>
                    <div>
                        <CardTitle className="text-xl font-black text-slate-800 dark:text-white italic tracking-tighter uppercase">Ranking de Excepciones</CardTitle>
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">Líneas con mayor sobreejecución</p>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="p-4">
                <div className="space-y-2">
                    {rankings.map((item, idx) => (
                        <div 
                            key={item.line.id}
                            className="group flex items-center justify-between p-4 bg-slate-50 dark:bg-white/[0.02] hover:bg-white/[0.05] border border-slate-200 dark:border-white/5 rounded-2xl transition-all cursor-pointer"
                        >
                            <div className="flex items-center gap-4">
                                <div className="h-8 w-8 rounded-full bg-rose-500/10 flex items-center justify-center text-[10px] font-black text-rose-500">
                                    #{idx + 1}
                                </div>
                                <div>
                                    <p className="text-[11px] font-black text-slate-800 dark:text-white uppercase tracking-tight group-hover:text-rose-400 transition-colors">
                                        {item.line.name}
                                    </p>
                                    <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">
                                        {item.line.category || 'OPEX'} • {item.line.code}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-6">
                                <div className="text-right">
                                    <p className="text-sm font-black text-rose-500 italic tracking-tighter">
                                        {BudgetVarianceService.formatPercentage(item.variance.percentage_delta)}
                                    </p>
                                    <p className="text-[9px] font-bold text-slate-600 uppercase">
                                        +{item.variance.absolute_delta.toLocaleString()} {currency}
                                    </p>
                                </div>
                                <ChevronRight className="h-4 w-4 text-slate-700 group-hover:text-slate-800 dark:text-white transition-colors" />
                            </div>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}
