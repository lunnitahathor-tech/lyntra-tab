'use client'

import { Cpu, ShieldCheck, Zap, Activity } from 'lucide-react'

export function AIHeroMetrics() {
    const metrics = [
        { label: "Nivel de Confianza", value: "98.4%", icon: ShieldCheck, color: "text-emerald-500" },
        { label: "Anomalías (24h)", value: "2", icon: Activity, color: "text-amber-500" },
        { label: "Velocidad Proceso", value: "45ms", icon: Zap, color: "text-indigo-500" },
        { label: "Modelo Activo", value: "Neural-X2", icon: Cpu, color: "text-slate-500" },
    ]

    return (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {metrics.map((m, i) => (
                <div key={i} className="p-5 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-2xl flex items-center gap-4">
                    <div className="h-10 w-10 rounded-xl bg-slate-100 dark:bg-white/5 flex items-center justify-center">
                        <m.icon size={18} className={m.color} />
                    </div>
                    <div>
                        <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest">{m.label}</p>
                        <p className="text-sm font-black text-slate-800 dark:text-white italic">{m.value}</p>
                    </div>
                </div>
            ))}
        </div>
    )
}