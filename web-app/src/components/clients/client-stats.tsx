'use client'

import React from 'react'
import { Users, AlertTriangle, TrendingUp, ShieldCheck } from 'lucide-react'
import { cn } from '@/lib/utils'

export function ClientStats() {
    const stats = [
        { label: "Clientes Activos", value: "1,284", icon: Users, color: "text-indigo-500", bg: "bg-indigo-500/10" },
        { label: "Exposición Total", value: "2.4M €", icon: TrendingUp, color: "text-emerald-500", bg: "bg-emerald-500/10" },
        { label: "En Riesgo Alto", value: "12", icon: AlertTriangle, color: "text-rose-500", bg: "bg-rose-500/10" },
        { label: "Score Salud", value: "94/100", icon: ShieldCheck, color: "text-amber-500", bg: "bg-amber-500/10" },
    ]

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((s, i) => (
                <div key={i} className="p-5 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-[1.8rem] flex items-center gap-4">
                    <div className={cn("p-3 rounded-2xl", s.bg)}>
                        <s.icon className={cn("h-5 w-5", s.color)} />
                    </div>
                    <div>
                        <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{s.label}</p>
                        <p className="text-xl font-black text-slate-800 dark:text-white italic">{s.value}</p>
                    </div>
                </div>
            ))}
        </div>
    )
}