'use client'

import React from 'react' // Importación de React añadida por seguridad
import { Sparkles, BarChart3, ShieldCheck, Zap } from 'lucide-react'
import { cn } from '@/lib/utils' // <--- ESTA ES LA IMPORTACIÓN QUE FALTABA

interface ChatWelcomeProps {
    onSelectPrompt: (prompt: string) => void;
}

export function ChatWelcome({ onSelectPrompt }: ChatWelcomeProps) {
    const suggestions = [
        {
            title: "Análisis de Liquidez",
            prompt: "¿Cuál es nuestra proyección de flujo de caja para el próximo trimestre?",
            icon: BarChart3,
            color: "text-emerald-500"
        },
        {
            title: "Riesgos Detectados",
            prompt: "Analiza los riesgos potenciales en las cuentas por cobrar actuales.",
            icon: ShieldCheck,
            color: "text-rose-500"
        },
        {
            title: "Optimización de Gasto",
            prompt: "¿Dónde podemos reducir costos operativos sin afectar el crecimiento?",
            icon: Zap,
            color: "text-amber-500"
        }
    ]

    return (
        <div className="flex flex-col items-center justify-center h-full max-w-2xl mx-auto px-6 text-center space-y-12">
            <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-600/10 border border-indigo-500/20 text-indigo-500 text-[10px] font-black uppercase tracking-[0.2em]">
                    <Sparkles size={12} />
                    Lyntra AI Neural Engine Active
                </div>
                <h2 className="text-4xl font-black text-slate-800 dark:text-white italic tracking-tighter uppercase">
                    ¿Qué analizamos <span className="text-indigo-600">hoy?</span>
                </h2>
                <p className="text-slate-500 text-sm font-medium">
                    Tu copiloto de tesorería estratégica está listo. Selecciona una sugerencia o inicia una consulta personalizada.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full">
                {suggestions.map((s, i) => (
                    <button
                        key={i}
                        onClick={() => onSelectPrompt(s.prompt)}
                        className="group p-6 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-[2rem] text-left transition-all hover:bg-white/[0.04] hover:border-indigo-500/30 hover:-translate-y-1 outline-none"
                    >
                        {/* Línea 53 corregida con cn e importación */}
                        <s.icon className={cn("h-6 w-6 mb-4 transition-transform group-hover:scale-110", s.color)} />

                        <h4 className="text-[10px] font-black text-slate-800 dark:text-white uppercase tracking-widest mb-2">{s.title}</h4>
                        <p className="text-[10px] text-slate-500 font-bold leading-relaxed line-clamp-2 italic">
                            "{s.prompt}"
                        </p>
                    </button>
                ))}
            </div>
        </div>
    )
}