'use client'

import React from 'react'
import { Receipt, Calendar, Tag, ArrowDownRight, MoreHorizontal } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

export interface Expense {
    id: string;
    description: string;
    amount: number;
    category: string;
    date: string;
    status: 'pagado' | 'pendiente' | 'programado';
    vendor: string;
}

export function ExpenseCard({ expense }: { expense: Expense }) {
    return (
        <div className="group bg-card border border-border rounded-[2.5rem] p-6 hover:bg-muted/10 transition-all duration-500 shadow-sm">
            <div className="flex justify-between items-start mb-6">
                <div className="h-12 w-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-500">
                    <Receipt size={20} />
                </div>
                <Badge variant="outline" className={cn(
                    "text-[8px] font-black uppercase tracking-widest",
                    expense.status === 'pagado' ? "border-emerald-500/30 text-emerald-500" : "border-amber-500/30 text-amber-500"
                )}>
                    {expense.status}
                </Badge>
            </div>

            <div className="space-y-1 mb-6">
                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{expense.vendor}</p>
                <h3 className="text-lg font-black text-foreground italic tracking-tight line-clamp-1">{expense.description}</h3>
            </div>

            <div className="flex items-end justify-between border-t border-border pt-6">
                <div>
                    <div className="flex items-center gap-2 text-muted-foreground mb-1">
                        <Calendar size={10} />
                        <span className="text-[9px] font-bold uppercase">{expense.date}</span>
                    </div>
                    <p className="text-2xl font-black text-foreground tracking-tighter">
                        -{expense.amount.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' })}
                    </p>
                </div>
                <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center group-hover:bg-rose-600 transition-colors">
                    <ArrowDownRight size={18} className="text-foreground group-hover:text-slate-800 dark:text-white" />
                </div>
            </div>
        </div>
    )
}
