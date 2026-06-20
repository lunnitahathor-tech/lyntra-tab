'use client'

import React from 'react'
import { Sparkles, TrendingDown, AlertCircle, ArrowRight, LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

// LA INTERFAZ QUE TE FALTABA
export interface AIInsight {
    id: string;
    title: string;
    desc: string;
    type: 'suggestion' | 'warning' | 'critical';
    icon: LucideIcon;
    color: string;
    bg: string;
    actionLabel?: string;
}

interface AIInsightCardsProps {
    insights?: AIInsight[]; // Opcional por si quieres pasar datos desde la página
}

export function AIInsightCards({ insights: customInsights }: AIInsightCardsProps) {
    // Datos por defecto si no se pasan por props
    const defaultInsights: AIInsight[] = [
        {
            id: '1',
            title: "Optimización de Liquidez",
            desc: "Se detecta un excedente de 50k en la cuenta operativa. Recomendación: Mover a fondo de inversión Q1.",
            type: "suggestion",
            icon: Sparkles,
            color: "text-indigo-400",
            bg: "bg-indigo-500/10",
            actionLabel: "Invertir ahora"
        },
        {
            id: '2',
            title: "Riesgo de Flujo detectado",
            desc: "Posible déficit de caja en 15 días debido al retraso histórico del cliente 'Global Tech'.",
            type: "warning",
            icon: AlertCircle,
            color: "text-rose-400",
            bg: "bg-rose-500/10",
            actionLabel: "Ver detalle"
        }
    ]

    const displayInsights = customInsights || defaultInsights

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {displayInsights.map((insight) => (
                <div key={insight.id} className="group p-6 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-[2.5rem] hover:bg-white/[0.04] transition-all relative overflow-hidden">
                    {/* Efecto de brillo al pasar el ratón */}
                    <div className={cn("absolute -right-4 -top-4 h-24 w-24 blur-3xl opacity-0 group-hover:opacity-20 transition-opacity", insight.bg)} />

                    <div className="flex items-start justify-between mb-4 relative z-10">
                        <div className={cn("p-3 rounded-2xl transition-transform group-hover:scale-110", insight.bg)}>
                            <insight.icon className={cn("h-5 w-5", insight.color)} />
                        </div>
                        <div className="h-8 w-8 rounded-full bg-slate-100 dark:bg-white/5 flex items-center justify-center group-hover:bg-indigo-600 transition-colors">
                            <ArrowRight size={14} className="text-slate-500 group-hover:text-slate-800 dark:text-white" />
                        </div>
                    </div>

                    <div className="relative z-10">
                        <h4 className="text-[11px] font-black text-slate-800 dark:text-white uppercase tracking-widest mb-2 italic">
                            {insight.title}
                        </h4>
                        <p className="text-[10px] text-slate-500 font-bold leading-relaxed mb-4">
                            {insight.desc}
                        </p>

                        {insight.actionLabel && (
                            <span className="text-[8px] font-black text-indigo-500 uppercase tracking-[0.2em] opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                                {insight.actionLabel} →
                            </span>
                        )}
                    </div>
                </div>
            ))}
        </div>
    )
}