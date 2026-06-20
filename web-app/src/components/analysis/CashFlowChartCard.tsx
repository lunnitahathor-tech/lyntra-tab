import React from 'react';
import { 
    BarChart, 
    Bar, 
    XAxis, 
    YAxis, 
    CartesianGrid, 
    Tooltip, 
    ResponsiveContainer, 
    AreaChart, 
    Area,
    ComposedChart,
    Legend
} from 'recharts';
import { CashFlowSeriesPoint } from '@/lib/treasury/contracts/analysis';

interface Props {
    series: CashFlowSeriesPoint[];
    isLoading?: boolean;
}

export function CashFlowChartCard({ series, isLoading }: Props) {
    if (isLoading) {
        return <div className="h-[400px] rounded-[3rem] bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 animate-pulse" />;
    }

    if (!series?.length) {
        return (
            <div className="h-[400px] rounded-[3rem] bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 flex items-center justify-center text-slate-500 dark:text-white/20 uppercase font-black tracking-widest italic">
                No data available for the selected period
            </div>
        );
    }

    return (
        <div className="p-8 rounded-[3rem] bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 hover:border-slate-300 dark:border-white/10 transition-all duration-500">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h3 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight">Evolución de Flujos y Saldo</h3>
                    <p className="text-sm text-slate-500 dark:text-white/40">Inflows vs Outflows con tendencia de balance final</p>
                </div>
                <div className="flex gap-4">
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-emerald-500" />
                        <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500 dark:text-white/40">Inflows</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-rose-500" />
                        <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500 dark:text-white/40">Outflows</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-indigo-500" />
                        <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500 dark:text-white/40">Balance</span>
                    </div>
                </div>
            </div>

            <div className="h-[350px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={series} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                        <defs>
                            <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1}/>
                                <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                        <XAxis 
                            dataKey="label" 
                            axisLine={false} 
                            tickLine={false} 
                            tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10, fontWeight: 700 }} 
                            dy={10}
                        />
                        <YAxis 
                            axisLine={false} 
                            tickLine={false} 
                            tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10, fontWeight: 700 }}
                            tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
                        />
                        <Tooltip 
                            contentStyle={{ 
                                backgroundColor: '#121212', 
                                border: '1px solid rgba(255,255,255,0.1)',
                                borderRadius: '1rem',
                                fontSize: '12px',
                                color: '#fff'
                            }}
                            itemStyle={{ color: '#fff' }}
                            cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                        />
                        <Bar dataKey="inflow" fill="#10b981" radius={[4, 4, 0, 0]} barSize={20} />
                        <Bar dataKey="outflow" fill="#f43f5e" radius={[4, 4, 0, 0]} barSize={20} />
                        <Area 
                            type="monotone" 
                            dataKey="balance" 
                            stroke="#6366f1" 
                            strokeWidth={3}
                            fillOpacity={1} 
                            fill="url(#colorBalance)" 
                        />
                    </ComposedChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
