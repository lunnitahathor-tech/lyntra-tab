"use client";

import React from "react";
import {
    Wallet,
    Flame,
    Timer,
    Zap,
    ArrowUpRight,
    ArrowDownRight,
    Activity,
    ShieldCheck
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/**
 * LYNTRAL OS - MÉTRICAS DE SUPERVIVENCIA Y CRECIMIENTO
 * Basado en el motor de análisis predictivo 2026.
 */
export function CashFlowMetricsGrid() {
    const metrics = [
        {
            title: "Disponibilidad Inmediata",
            value: "842.000€",
            change: "+4.2%",
            trend: "up",
            icon: Wallet,
            desc: "Saldo real en cuentas",
            color: "text-indigo-500"
        },
        {
            title: "Burn Rate Mensual",
            value: "145.200€",
            change: "+1.8%",
            trend: "down", // Aumento de gasto es tendencia negativa
            icon: Flame,
            desc: "Gasto operativo medio",
            color: "text-rose-500"
        },
        {
            title: "Runway (Resistencia)",
            value: "18.4 Meses",
            change: "estable",
            trend: "neutral",
            icon: Timer,
            desc: "Tiempo de vida sin ingresos",
            color: "text-emerald-500"
        },
        {
            title: "Net Cash Flow (30d)",
            value: "+125.400€",
            change: "+12%",
            trend: "up",
            icon: Activity,
            desc: "Flujo neto proyectado",
            color: "text-amber-500"
        }
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
            {metrics.map((m, i) => (
                <Card
                    key={i}
                    className="bg-slate-50 dark:bg-white/[0.02] border-slate-200 dark:border-white/5 rounded-[2.5rem] p-7 shadow-2xl relative overflow-hidden group transition-all hover:bg-white/[0.04] hover:border-slate-300 dark:border-white/10"
                >
                    {/* Efecto de resplandor sutil al fondo dinámico */}
                    <div className={cn(
                        "absolute -right-10 -top-10 h-32 w-32 blur-[60px] opacity-10 transition-opacity group-hover:opacity-20",
                        m.trend === 'up' && i !== 1 ? "bg-emerald-500" : (m.trend === 'neutral' ? "bg-indigo-500" : "bg-rose-500")
                    )} />

                    <div className="relative z-10 space-y-4">
                        <div className="flex justify-between items-center">
                            <div className="p-3 rounded-2xl bg-slate-100 dark:bg-white/5">
                                <m.icon className={cn("h-5 w-5", m.color)} />
                            </div>

                            {/* Badge de Cambio / Tendencia */}
                            <div className={cn(
                                "flex items-center gap-1 text-[10px] font-black uppercase tracking-tighter",
                                m.change === "estable"
                                    ? "text-slate-500 dark:text-white/70"
                                    : (m.trend === 'up' ? "text-emerald-500" : "text-rose-500")
                            )}>
                                {m.change}
                                {m.change !== "estable" ? (
                                    m.trend === 'up' ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />
                                ) : (
                                    <Activity className="h-3 w-3 opacity-40" />
                                )}
                            </div>
                        </div>

                        <div>
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-1">{m.title}</p>
                            <h3 className="text-3xl font-black text-slate-800 dark:text-white italic tracking-tighter uppercase leading-none">
                                {m.value}
                            </h3>
                        </div>

                        <div className="pt-4 border-t border-slate-200 dark:border-white/5 flex items-center justify-between">
                            <span className="text-[9px] font-bold text-slate-600 uppercase italic tracking-widest">{m.desc}</span>
                            <ShieldCheck className="h-3.5 w-3.5 text-slate-800 transition-colors group-hover:text-indigo-900/40" />
                        </div>
                    </div>
                </Card>
            ))}
        </div>
    );
}
