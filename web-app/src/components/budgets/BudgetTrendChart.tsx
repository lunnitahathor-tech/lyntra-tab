"use client";

import React from 'react';
import { 
    AreaChart, 
    Area, 
    XAxis, 
    YAxis, 
    CartesianGrid, 
    Tooltip, 
    ResponsiveContainer,
    Legend
} from 'recharts';
import { BudgetTrendPoint } from '@/lib/brain/contracts';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { TrendingUp } from 'lucide-react';

interface BudgetTrendChartProps {
    data: BudgetTrendPoint[];
    currency?: string;
}

/**
 * Gráfico de tendencia para el Dashboard de Presupuestos.
 * Visualiza la evolución del presupuesto planificado frente al consumo real.
 */
export function BudgetTrendChart({ data, currency = '€' }: BudgetTrendChartProps) {
    return (
        <Card className="bg-white dark:bg-[#0a0a0a] border-slate-200 dark:border-white/5 rounded-[2.5rem] overflow-hidden h-full">
            <CardHeader className="flex flex-row items-center justify-between border-b border-slate-200 dark:border-white/5 pb-6 px-8">
                <div>
                    <CardTitle className="text-xl font-black italic tracking-tighter uppercase flex items-center gap-3 text-slate-800 dark:text-white">
                        <TrendingUp className="h-5 w-5 text-indigo-500" />
                        Evolución Temporal
                    </CardTitle>
                    <CardDescription className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">Ejecutado vs Planificado</CardDescription>
                </div>
            </CardHeader>
            <CardContent className="p-8">
                <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                            <defs>
                                <linearGradient id="colorPlanned" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.15}/>
                                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                                </linearGradient>
                                <linearGradient id="colorAccrued" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.15}/>
                                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff08" />
                            <XAxis 
                                dataKey="period_label" 
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: '#475569', fontSize: 9, fontWeight: '900' }}
                                dy={10}
                            />
                            <YAxis 
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: '#475569', fontSize: 9, fontWeight: '900' }}
                                tickFormatter={(val) => `${(val / 1000).toLocaleString()}k`}
                            />
                            <Tooltip 
                                contentStyle={{ 
                                    backgroundColor: '#0a0a0a', 
                                    border: '1px solid rgba(255,255,255,0.05)',
                                    borderRadius: '1.25rem',
                                    fontSize: '10px',
                                    fontWeight: '900',
                                    textTransform: 'uppercase',
                                    boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
                                }}
                                itemStyle={{ padding: '2px 0' }}
                                cursor={{ stroke: '#6366f133', strokeWidth: 2 }}
                            />
                            <Area 
                                type="monotone" 
                                dataKey="planned" 
                                stroke="#6366f1" 
                                fillOpacity={1} 
                                fill="url(#colorPlanned)" 
                                strokeWidth={4}
                                name="Planificado"
                                animationDuration={1500}
                            />
                            <Area 
                                type="monotone" 
                                dataKey="accrued" 
                                stroke="#10b981" 
                                fillOpacity={1} 
                                fill="url(#colorAccrued)" 
                                strokeWidth={4}
                                name="Real (Devengado)"
                                animationDuration={1500}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
    );
}
