'use client'

import React from 'react'
import { ExpenseCard, type Expense } from './expense-card'
import { Receipt } from 'lucide-react'

interface ExpenseListProps {
    expenses: Expense[];
    loading?: boolean;
}

export function ExpenseList({ expenses, loading }: ExpenseListProps) {
    if (loading) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-6 animate-pulse">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                    <div key={i} className="h-64 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-[2rem]" />
                ))}
            </div>
        )
    }

    if (expenses.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-[50vh] border-2 border-dashed border-slate-200 dark:border-white/5 rounded-[3rem] opacity-30">
                <Receipt size={48} className="text-slate-600 mb-4" />
                <p className="text-[10px] font-black uppercase tracking-[0.3em]">No se detectan salidas de caja</p>
            </div>
        )
    }

    return (
        <div className="relative">
            {/* Contenedor con Scrollbar Personalizada */}
            <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-6 pr-2 max-h-[70vh] overflow-y-auto custom-scrollbar">
                {expenses.map((expense) => (
                    <ExpenseCard key={expense.id} expense={expense} />
                ))}
            </div>
        </div>
    )
}