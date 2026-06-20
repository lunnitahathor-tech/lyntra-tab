'use client'

import React from 'react'
import { Sparkles, TrendingDown, AlertCircle, ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'

export function AIInsightCards() {
    const insights = [
        {
            title: "Optimización de Liquidez",
            desc: "Se detecta un excedente de 50k en la cuenta operativa. Recomendación: Mover a fondo de inversión Q1.",
            type: "suggestion",
            icon: Sparkles,
            color: "text-indigo-400",
            bg: "bg-indigo-500/10"
        },
        {
            title: "Riesgo de Flujo detectado",
            desc: "Posible déficit de caja en 15 días debido al retraso histórico del cliente 'Global Tech'.",
            type: "warning",
            icon: AlertCircle,
            color: "text-rose-400",
            bg: "bg-rose-500/10"
        }
    ]

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {insights.map((insight, i) => (
                <div key={i} className="group p-6 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-[2.5rem] hover:bg-white/[0.04] transition-all">
                    <div className="flex items-start justify-between mb-4">
                        <div className={cn("p-3 rounded-2xl", insight.bg)}>
                            <insight.icon className={cn("h-5 w-5", insight.color)} />
                        </div>
                        <div className="h-8 w-8 rounded-full bg-slate-100 dark:bg-white/5 flex items-center justify-center group-hover:bg-slate-200 dark:bg-white/10 transition-colors">
                            <ArrowRight size={14} className="text-slate-500" />
                        </div>
                    </div>
                    <h4 className="text-[11px] font-black text-slate-800 dark:text-white uppercase tracking-widest mb-2">{insight.title}</h4>
                    <p className="text-[10px] text-slate-500 font-bold leading-relaxed">{insight.desc}</p>
                </div>
            ))}
        </div>
    )
}