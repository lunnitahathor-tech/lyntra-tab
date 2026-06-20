"use client";

import React, { useState, useEffect } from 'react';
import { 
    ShieldCheck, 
    ArrowDownRight, 
    History, 
    TrendingUp,
    AlertCircle,
    ArrowRightLeft
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
    BudgetLine, 
    BudgetReserveSummary, 
    BudgetReserveTransaction 
} from '@/lib/brain/contracts';
import { BudgetReserveService } from '@/lib/brain/budget-reserve.service';
import { cn } from '@/lib/utils';

interface BudgetReserveDashboardProps {
    reserveLines: BudgetLine[];
    currency?: string;
}

export function BudgetReserveDashboard({ reserveLines, currency = "€" }: BudgetReserveDashboardProps) {
    const [summaries, setSummaries] = useState<Record<string, BudgetReserveSummary>>({});
    const [transactions, setTransactions] = useState<BudgetReserveTransaction[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchData() {
            setLoading(true);
            try {
                const sums: Record<string, BudgetReserveSummary> = {};
                const allTrans: BudgetReserveTransaction[] = [];

                for (const line of reserveLines) {
                    const summary = await BudgetReserveService.getReserveSummary(line.id);
                    sums[line.id] = summary;
                    
                    const trans = await BudgetReserveService.getReserveTransactions(line.id);
                    allTrans.push(...trans);
                }

                setSummaries(sums);
                // Sort transactions by date descending
                setTransactions(allTrans.sort((a, b) => 
                    new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
                ).slice(0, 10)); // Top 10 latest

            } catch (err) {
                console.error("Error fetching reserve dashboard data:", err);
            } finally {
                setLoading(false);
            }
        }

        if (reserveLines.length > 0) {
            fetchData();
        } else {
            setLoading(false);
        }
    }, [reserveLines]);

    if (loading) {
        return <div className="animate-pulse space-y-4">
            <div className="h-40 bg-slate-100 dark:bg-white/5 rounded-3xl" />
            <div className="h-60 bg-slate-100 dark:bg-white/5 rounded-3xl" />
        </div>;
    }

    if (reserveLines.length === 0) {
        return (
            <div className="p-8 border border-dashed border-slate-300 dark:border-white/10 rounded-3xl text-center">
                <AlertCircle className="h-8 w-8 text-slate-500 mx-auto mb-3" />
                <p className="text-xs font-bold text-slate-500 dark:text-white/70 uppercase tracking-widest">No hay líneas de reserva definidas para esta versión</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {reserveLines.map(line => {
                    const summary = summaries[line.id];
                    if (!summary) return null;
                    const usagePercent = (summary.allocated_amount / summary.total_capacity) * 100;

                    return (
                        <Card key={line.id} className="bg-white dark:bg-[#0c0c0c] border-slate-200 dark:border-white/5 rounded-[2rem] overflow-hidden group hover:border-indigo-500/30 transition-all">
                            <CardHeader className="pb-2">
                                <div className="flex justify-between items-start">
                                    <Badge className="bg-indigo-600/10 text-indigo-500 border-none text-[8px] h-4 rounded-md uppercase font-black italic">Reserva</Badge>
                                    <ShieldCheck className="h-4 w-4 text-indigo-500/50 group-hover:text-indigo-500 transition-colors" />
                                </div>
                                <CardTitle className="text-xl font-black italic tracking-tighter uppercase mt-2">{line.name}</CardTitle>
                                <CardDescription className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{line.code}</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <div className="flex justify-between items-end mb-1">
                                        <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Capacidad Total</p>
                                        <p className="text-lg font-black italic tracking-tighter text-slate-800 dark:text-white">{summary.total_capacity.toLocaleString()} {currency}</p>
                                    </div>
                                    <div className="w-full h-1.5 bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                                        <div 
                                            className="h-full bg-indigo-500 transition-all duration-1000" 
                                            style={{ width: `${usagePercent}%` }} 
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4 pt-2">
                                    <div>
                                        <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest mb-1">Asignado</p>
                                        <p className="text-sm font-black italic tracking-tighter text-slate-800 dark:text-white">-{summary.allocated_amount.toLocaleString()}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest mb-1">Disponible</p>
                                        <p className="text-sm font-black italic tracking-tighter text-emerald-400">{summary.available_amount.toLocaleString()} {currency}</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>

            <Card className="bg-white dark:bg-[#0c0c0c] border-slate-200 dark:border-white/5 rounded-[2.5rem] overflow-hidden">
                <CardHeader className="flex flex-row items-center justify-between border-b border-slate-200 dark:border-white/5 pb-6">
                    <div>
                        <CardTitle className="text-2xl font-black italic tracking-tighter uppercase flex items-center gap-3">
                            <History className="h-6 w-6 text-indigo-500" />
                            Historial de Drawdowns
                        </CardTitle>
                        <CardDescription className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">Últimos movimientos de fondos desde reservas</CardDescription>
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-slate-200 dark:border-white/5 bg-white/[0.01]">
                                    <th className="p-4 text-left text-[9px] font-black text-slate-500 uppercase tracking-widest">Fecha</th>
                                    <th className="p-4 text-left text-[9px] font-black text-slate-500 uppercase tracking-widest">Tipo</th>
                                    <th className="p-4 text-left text-[9px] font-black text-slate-500 uppercase tracking-widest">Destino</th>
                                    <th className="p-4 text-left text-[9px] font-black text-slate-500 uppercase tracking-widest">Motivo</th>
                                    <th className="p-4 text-right text-[9px] font-black text-slate-500 uppercase tracking-widest">Importe</th>
                                </tr>
                            </thead>
                            <tbody>
                                {transactions.map(tx => (
                                    <tr key={tx.id} className="border-b border-slate-200 dark:border-white/5 hover:bg-slate-50 dark:bg-white/[0.02] transition-colors">
                                        <td className="p-4 text-[11px] font-bold text-slate-500 dark:text-white/70">
                                            {new Date(tx.created_at).toLocaleDateString()}
                                        </td>
                                        <td className="p-4">
                                            <Badge className={cn(
                                                "border-none text-[8px] h-5 rounded-md uppercase font-black tracking-widest",
                                                tx.transaction_type === 'ALLOCATION' ? "bg-amber-500/10 text-amber-500" : "bg-emerald-500/10 text-emerald-500"
                                            )}>
                                                {tx.transaction_type === 'ALLOCATION' ? 'Drawdown' : 'Release'}
                                            </Badge>
                                        </td>
                                        <td className="p-4 text-[11px] font-black uppercase text-slate-800 dark:text-white tracking-tighter">
                                            {reserveLines.find(l => l.id === tx.target_line_id)?.name || 'Línea Externa'}
                                        </td>
                                        <td className="p-4 text-[10px] text-slate-500 font-medium max-w-[200px] truncate">
                                            {tx.reason || 'S/M'}
                                        </td>
                                        <td className={cn(
                                            "p-4 text-right text-[12px] font-black italic tracking-tighter",
                                            tx.transaction_type === 'ALLOCATION' ? "text-amber-500" : "text-emerald-500"
                                        )}>
                                            {tx.transaction_type === 'ALLOCATION' ? '-' : '+'}{tx.amount.toLocaleString()} {currency}
                                        </td>
                                    </tr>
                                ))}
                                {transactions.length === 0 && (
                                    <tr>
                                        <td colSpan={5} className="p-12 text-center text-[10px] font-bold text-slate-600 uppercase tracking-widest italic">
                                            No hay registros de movimientos en el histórico
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
