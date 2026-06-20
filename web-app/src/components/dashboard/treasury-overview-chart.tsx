"use client";

import { useMemo } from "react";
import {
    Area,
    AreaChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
    CartesianGrid,
} from "recharts";
import { TrendingUp, ArrowUpRight, ArrowDownRight, Activity } from "lucide-react";
import { cn } from "@/lib/utils";

// Simulación de datos de proyección financiera (Lyntra Chronos Engine)
const mockData = [
    { date: "01 Feb", balance: 45000, projected: 45000 },
    { date: "05 Feb", balance: 42000, projected: 42000 },
    { date: "10 Feb", balance: 48500, projected: 48500 },
    { date: "15 Feb", balance: 51000, projected: 51000 },
    { date: "20 Feb", balance: null, projected: 54000 },
    { date: "25 Feb", balance: null, projected: 59000 },
    { date: "01 Mar", balance: null, projected: 62000 },
];

export function TreasuryOverviewChart({ companyId }: { companyId: string }) {

    // Configuración visual del gráfico
    const chartConfig = {
        balanceColor: "#6366f1", // Indigo
        projectedColor: "rgba(99, 102, 241, 0.2)",
    };

    return (
        <div className="p-8 bg-card/40 border border-border rounded-[3.5rem] backdrop-blur-md shadow-2xl relative overflow-hidden group">
            {/* Iluminación de fondo sutil */}
            <div className="absolute -top-24 -right-24 w-64 h-64 bg-indigo-600/10 blur-[80px] rounded-full pointer-events-none transition-opacity group-hover:opacity-20" />

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
                <div className="space-y-1">
                    <h3 className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.4em] flex items-center gap-3 mb-2">
                        <Activity size={14} />
                        Treasury Analytics
                    </h3>
                    <h2 className="text-2xl font-black text-slate-800 dark:text-white italic tracking-tighter uppercase">
                        Proyección de Liquidez
                    </h2>
                </div>

                <div className="flex items-center gap-8 p-4 bg-muted/40 rounded-3xl border border-border">
                    <div className="flex flex-col">
                        <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">Crecimiento Q1</span>
                        <div className="flex items-center gap-2 text-emerald-500 font-black italic">
                            <ArrowUpRight size={14} />
                            <span>+12.4%</span>
                        </div>
                    </div>
                    <div className="h-8 w-[1px] bg-slate-200 dark:bg-white/10" />
                    <div className="flex flex-col">
                        <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">Riesgo Operativo</span>
                        <div className="flex items-center gap-2 text-rose-500 font-black italic">
                            <ArrowDownRight size={14} />
                            <span>-2.1%</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="h-[350px] w-full">

                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={mockData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                            <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor={chartConfig.balanceColor} stopOpacity={0.3} />
                                <stop offset="95%" stopColor={chartConfig.balanceColor} stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.03)" strokeDasharray="3 3" />
                        <XAxis
                            dataKey="date"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#475569', fontSize: 10, fontWeight: 800 }}
                            dy={10}
                        />
                        <YAxis
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#475569', fontSize: 10, fontWeight: 800 }}
                        />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: '#0a0a0a',
                                border: '1px solid rgba(255,255,255,0.1)',
                                borderRadius: '16px',
                                fontSize: '10px',
                                fontWeight: '900',
                                textTransform: 'uppercase'
                            }}
                            itemStyle={{ color: '#fff' }}
                        />
                        {/* Línea Proyectada (Transparente) */}
                        <Area
                            type="monotone"
                            dataKey="projected"
                            stroke="rgba(99, 102, 241, 0.4)"
                            strokeWidth={2}
                            strokeDasharray="5 5"
                            fill="transparent"
                        />
                        {/* Línea de Saldo Real */}
                        <Area
                            type="monotone"
                            dataKey="balance"
                            stroke={chartConfig.balanceColor}
                            strokeWidth={4}
                            fillOpacity={1}
                            fill="url(#colorBalance)"
                            dot={{ r: 4, fill: chartConfig.balanceColor, strokeWidth: 2, stroke: '#000' }}
                            activeDot={{ r: 8, strokeWidth: 0 }}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>

            <div className="mt-8 flex items-center justify-between border-t border-border pt-6">
                <div className="flex gap-6">
                    <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-indigo-500" />
                        <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Saldo Real</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full border border-indigo-500/50 border-dashed" />
                        <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Predicción IA</span>
                    </div>
                </div>
                <div className="text-[8px] font-black text-slate-700 uppercase tracking-[0.3em]">
                    Source: Lyntra Neural Oracle
                </div>
            </div>
        </div>
    );
}