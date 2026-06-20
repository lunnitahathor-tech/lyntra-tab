'use client'

import React, { useState, useRef, useEffect } from 'react'
import {
    Send,
    Bot,
    User,
    Sparkles,
    Command,
    CornerDownLeft,
    Trash2
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

// INTERFAZ DE MENSAJE
export interface AIMessage {
    id: string;
    role: 'assistant' | 'user';
    content: string;
    timestamp: Date;
    tokens?: number;
}

export function AIChatInterface() {
    const [messages, setMessages] = useState<AIMessage[]>([
        {
            id: '1',
            role: 'assistant',
            content: 'Sistema Neural Lyntra v16.1 activo. ¿En qué puedo asistir a la tesorería hoy?',
            timestamp: new Date(),
        }
    ])
    const [input, setInput] = useState('')
    const scrollRef = useRef<HTMLDivElement>(null)

    // Auto-scroll al recibir nuevos mensajes
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight
        }
    }, [messages])

    const handleSend = () => {
        if (!input.trim()) return

        const userMsg: AIMessage = {
            id: Date.now().toString(),
            role: 'user',
            content: input,
            timestamp: new Date()
        }

        setMessages(prev => [...prev, userMsg])
        setInput('')

        // Simulación de respuesta IA
        setTimeout(() => {
            const aiMsg: AIMessage = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: 'Analizando flujos de caja y proyecciones... Los datos sugieren un aumento del 12% en la liquidez para el cierre de Q1.',
                timestamp: new Date(),
                tokens: 42
            }
            setMessages(prev => [...prev, aiMsg])
        }, 1000)
    }

    return (
        <div className="flex flex-col h-full bg-white/[0.01] border border-slate-200 dark:border-white/5 rounded-[3rem] overflow-hidden backdrop-blur-md">
            {/* --- HEADER DEL CHAT --- */}
            <div className="p-6 border-b border-slate-200 dark:border-white/5 flex items-center justify-between bg-slate-50 dark:bg-white/[0.02]">
                <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
                        <Bot size={18} className="text-indigo-500" />
                    </div>
                    <div>
                        <span className="text-[10px] font-black text-slate-800 dark:text-white uppercase tracking-widest block">Lyntra Co-Pilot</span>
                        <span className="text-[8px] font-bold text-emerald-500 uppercase tracking-widest flex items-center gap-1">
                            <div className="h-1 w-1 bg-emerald-500 rounded-full animate-pulse" /> Online
                        </span>
                    </div>
                </div>
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setMessages([messages[0]])}
                    className="rounded-xl h-8 w-8 text-slate-600 hover:text-rose-500"
                >
                    <Trash2 size={16} />
                </Button>
            </div>

            {/* --- AREA DE MENSAJES (Scrollbar Personalizada) --- */}
            <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar scroll-smooth"
            >
                {messages.map((msg) => (
                    <div key={msg.id} className={cn(
                        "flex gap-4 animate-in fade-in slide-in-from-bottom-2 duration-500",
                        msg.role === 'user' ? "flex-row-reverse" : "flex-row"
                    )}>
                        <div className={cn(
                            "h-8 w-8 rounded-lg flex items-center justify-center shrink-0 border",
                            msg.role === 'assistant'
                                ? "bg-indigo-600/10 border-indigo-500/20 text-indigo-500"
                                : "bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 text-slate-400"
                        )}>
                            {msg.role === 'assistant' ? <Bot size={14} /> : <User size={14} />}
                        </div>

                        <div className={cn(
                            "max-w-[80%] p-4 rounded-2xl text-[11px] font-medium leading-relaxed",
                            msg.role === 'assistant'
                                ? "bg-white/[0.03] text-slate-200 rounded-tl-none border border-slate-200 dark:border-white/5 shadow-xl shadow-black/20"
                                : "bg-indigo-600 text-white rounded-tr-none shadow-lg shadow-indigo-600/10"
                        )}>
                            {msg.content}
                            {msg.tokens && (
                                <div className="mt-2 pt-2 border-t border-slate-200 dark:border-white/5 flex items-center gap-2">
                                    <Sparkles size={10} className="text-indigo-400" />
                                    <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">
                                        Tokens: {msg.tokens} | Neural Engine
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* --- INPUT DE COMANDOS --- */}
            <div className="p-6 pt-0">
                <div className="p-4 bg-white/[0.03] border border-slate-300 dark:border-white/10 rounded-[2rem] focus-within:border-indigo-500/50 transition-all group shadow-2xl">
                    <textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault()
                                handleSend()
                            }
                        }}
                        placeholder="Consultar motor neuronal..."
                        className="w-full bg-transparent border-none outline-none text-[11px] font-bold text-slate-800 dark:text-white placeholder:text-slate-600 resize-none h-20 custom-scrollbar pr-4"
                    />
                    <div className="flex justify-between items-center mt-2 border-t border-slate-200 dark:border-white/5 pt-3">
                        <div className="flex items-center gap-2 text-[8px] font-black text-slate-700 uppercase tracking-widest">
                            <Command size={10} />
                            <span>Presiona <kbd className="text-slate-500">Enter</kbd> para ejecutar</span>
                        </div>
                        <Button
                            onClick={handleSend}
                            disabled={!input.trim()}
                            className="h-9 bg-white text-black hover:bg-indigo-600 hover:text-white rounded-xl px-4 text-[9px] font-black uppercase tracking-widest gap-2 transition-all active:scale-95 disabled:opacity-30"
                        >
                            Ejecutar <CornerDownLeft size={10} />
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    )
}