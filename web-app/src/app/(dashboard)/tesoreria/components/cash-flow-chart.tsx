"use client";

import React from "react";
import {
    ResponsiveContainer,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ReferenceLine
} from "recharts";
import { Card } from "@/components/ui/card";
import { TrendingUp, Info } from "lucide-react";

// Datos simulados de alta fidelidad para 2026
const data = [
    { name: "Ene", real: 720000, proyectado: 720000 },
    { name: "Feb", real: 842000, proyectado: 842000 },
    { name: "Mar", real: 810000, proyectado: 780000 }, // Caída por impuestos
    { name: "Abr", proyectado: 890000 },
    { name: "May", proyectado: 950000 },
    { name: "Jun", proyectado: 920000 },
];

export function CashFlowChart() {
    return (
        <Card className="bg-white dark:bg-[#0a0a0a]/60 backdrop-blur-3xl border border-slate-200 dark:border-white/5 rounded-[3rem] p-8 shadow-2xl flex flex-col h-[450px]">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div className="space-y-1">
                    <div className="flex items-center gap-2 text-indigo-500 font-black uppercase tracking-[0.2em] text-[10px]">
                        <TrendingUp className="h-3 w-3" />
                        <span>Tendencia de Liquidez 2026</span>
                    </div>
                    <h3 className="text-xl font-black text-slate-800 dark:text-white italic uppercase tracking-tighter">Proyección Consolidada</h3>
                </div>

                <div className="flex items-center gap-6 bg-slate-100 dark:bg-white/5 px-6 py-3 rounded-2xl border border-slate-200 dark:border-white/5">
                    <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-indigo-500" />
                        <span className="text-[9px] font-black text-slate-500 dark:text-white/70 uppercase tracking-widest">Saldo Real</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-indigo-500/30" />
                        <span className="text-[9px] font-black text-slate-500 dark:text-white/70 uppercase tracking-widest">Previsión IA</span>
                    </div>
                </div>
            </div>

            <div className="flex-1 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                        <defs>
                            <linearGradient id="colorReal" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="colorProy" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1} />
                                <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                        <XAxis
                            dataKey="name"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#475569', fontSize: 10, fontWeight: 900 }}
                            dy={10}
                        />
                        <YAxis
                            hide
                            domain={['dataMin - 100000', 'dataMax + 100000']}
                        />
                        <Tooltip
                            contentStyle={{ backgroundColor: '#0f0f0f', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)', fontSize: '10px', fontWeight: '900' }}
                            itemStyle={{ color: '#fff', textTransform: 'uppercase' }}
                        />
                        {/* Línea de Seguridad Financiera */}
                        <ReferenceLine y={500000} stroke="#ef4444" strokeDasharray="3 3" opacity={0.2} label={{ position: 'right', value: 'SEGURIDAD', fill: '#ef4444', fontSize: 8, fontWeight: 900 }} />

                        <Area
                            type="monotone"
                            dataKey="proyectado"
                            stroke="#6366f1"
                            strokeWidth={2}
                            strokeDasharray="5 5"
                            fillOpacity={1}
                            fill="url(#colorProy)"
                        />
                        <Area
                            type="monotone"
                            dataKey="real"
                            stroke="#6366f1"
                            strokeWidth={4}
                            fillOpacity={1}
                            fill="url(#colorReal)"
                            animationDuration={2000}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>

            <div className="mt-6 p-4 bg-indigo-600/5 border border-indigo-500/10 rounded-2xl flex items-center gap-3">
                <Info className="h-4 w-4 text-indigo-500" />
                <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest leading-relaxed">
                    La curva muestra una <span className="text-slate-800 dark:text-white">tensión de liquidez en Marzo</span> debido al solapamiento de impuestos trimestrales y el pago de bonos anuales.
                </p>
            </div>
        </Card>
    );
}
