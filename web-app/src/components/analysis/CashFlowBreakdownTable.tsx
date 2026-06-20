import React from 'react';
import { ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { CashFlowCategoryBreakdown } from '@/lib/treasury/contracts/analysis';

interface Props {
    title: string;
    items: CashFlowCategoryBreakdown[];
    type: 'INFLOW' | 'OUTFLOW';
}

export function CashFlowBreakdownTable({ title, items, type }: Props) {
    return (
        <div className="p-8 rounded-[3rem] bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 h-full">
            <h3 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight mb-6">{title}</h3>
            
            <div className="space-y-4">
                {items.length === 0 ? (
                    <div className="py-8 text-center text-slate-500 dark:text-white/20 text-xs uppercase font-bold tracking-widest italic">
                        No categories found
                    </div>
                ) : (
                    items.map((item) => (
                        <div key={item.category_id} className="group">
                            <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-3">
                                    <div className={cn(
                                        "w-2 h-2 rounded-full",
                                        type === 'INFLOW' ? "bg-emerald-500" : "bg-rose-500"
                                    )} />
                                    <span className="text-sm font-bold text-slate-700 dark:text-white/80 group-hover:text-white transition-colors">
                                        {item.category_name}
                                    </span>
                                </div>
                                <span className="text-sm font-black text-slate-800 dark:text-white">
                                    {new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(item.amount)}
                                </span>
                            </div>
                            
                            <div className="flex items-center gap-4">
                                <div className="flex-1 h-1.5 bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                                    <div 
                                        className={cn(
                                            "h-full transition-all duration-1000",
                                            type === 'INFLOW' ? "bg-emerald-500/50" : "bg-rose-500/50"
                                        )}
                                        style={{ width: `${item.percentage}%` }}
                                    />
                                </div>
                                <span className="text-[10px] font-black text-slate-500 dark:text-white/20 w-8 text-right">
                                    {item.percentage.toFixed(0)}%
                                </span>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
