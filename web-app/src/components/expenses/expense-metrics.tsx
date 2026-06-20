'use client'

import { ArrowDown, ArrowUp, Wallet, Receipt, Clock } from 'lucide-react'

export function ExpenseMetrics() {
    const metrics = [
        { label: "Gastos Mes Actual", value: "4,890.50 €", change: "+12%", trend: 'up', icon: Wallet },
        { label: "Facturas Pendientes", value: "3", change: "Action required", trend: 'neutral', icon: Clock },
        { label: "Categoría Top", value: "Infraestructura", change: "25% del total", trend: 'neutral', icon: Receipt },
    ]

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {metrics.map((m, i) => (
                <div key={i} className="p-6 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-[2rem] flex items-center justify-between">
                    <div>
                        <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">{m.label}</p>
                        <h4 className="text-xl font-black text-slate-800 dark:text-white italic">{m.value}</h4>
                        <span className="text-[8px] font-bold text-slate-600 uppercase mt-2 block">{m.change}</span>
                    </div>
                    <div className="h-12 w-12 rounded-2xl bg-slate-100 dark:bg-white/5 flex items-center justify-center text-slate-500 dark:text-white/70">
                        <m.icon size={20} />
                    </div>
                </div>
            ))}
        </div>
    )
}