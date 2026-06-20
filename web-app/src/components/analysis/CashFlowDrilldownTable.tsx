import React from 'react';
import { cn } from '@/lib/utils';
import { CashFlowDrilldownRow } from '@/lib/treasury/contracts/analysis';

interface Props {
    rows: CashFlowDrilldownRow[];
}

export function CashFlowDrilldownTable({ rows }: Props) {
    return (
        <div className="rounded-[3rem] bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 overflow-hidden">
            <div className="p-8 border-b border-slate-200 dark:border-white/5">
                <h3 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight">Detalle de Operaciones</h3>
                <p className="text-sm text-slate-500 dark:text-white/40">Exploración granular de los movimientos que componen el flujo de caja</p>
            </div>
            
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-white/[0.01]">
                            <th className="px-8 py-4 text-[10px] uppercase font-black tracking-widest text-slate-500 dark:text-white/20">Fecha</th>
                            <th className="px-8 py-4 text-[10px] uppercase font-black tracking-widest text-slate-500 dark:text-white/20">Concepto</th>
                            <th className="px-8 py-4 text-[10px] uppercase font-black tracking-widest text-slate-500 dark:text-white/20">Categoría</th>
                            <th className="px-8 py-4 text-[10px] uppercase font-black tracking-widest text-slate-500 dark:text-white/20">Cuenta</th>
                            <th className="px-8 py-4 text-[10px] uppercase font-black tracking-widest text-slate-500 dark:text-white/20 text-right">Importe</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {rows.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-8 py-12 text-center text-slate-500 dark:text-white/20 uppercase font-black tracking-widest italic">
                                    No records found for this period
                                </td>
                            </tr>
                        ) : (
                            rows.map((row) => (
                                <tr key={row.id} className="hover:bg-slate-50 dark:bg-white/[0.02] transition-colors group">
                                    <td className="px-8 py-4">
                                        <div className="text-xs font-bold text-slate-700 dark:text-white/60 group-hover:text-white">
                                            {new Date(row.date).toLocaleDateString('es-ES')}
                                        </div>
                                    </td>
                                    <td className="px-8 py-4">
                                        <div className="text-sm font-medium text-slate-700 dark:text-white/80 line-clamp-1">
                                            {row.description}
                                        </div>
                                        {row.counterparty && (
                                            <div className="text-[10px] text-slate-500 dark:text-white/20 font-bold uppercase tracking-tighter">
                                                {row.counterparty}
                                            </div>
                                        )}
                                    </td>
                                    <td className="px-8 py-4">
                                        <div className="inline-flex px-3 py-1 rounded-full bg-slate-100 dark:bg-white/5 text-[10px] font-black text-slate-500 dark:text-white/40 uppercase tracking-widest">
                                            {row.category_name}
                                        </div>
                                    </td>
                                    <td className="px-8 py-4 text-xs font-medium text-slate-500 dark:text-white/40 italic">
                                        {row.account_name}
                                    </td>
                                    <td className="px-8 py-4 text-right">
                                        <span className={cn(
                                            "text-sm font-black",
                                            row.amount > 0 ? "text-emerald-400" : "text-rose-400"
                                        )}>
                                            {new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(row.amount)}
                                        </span>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
