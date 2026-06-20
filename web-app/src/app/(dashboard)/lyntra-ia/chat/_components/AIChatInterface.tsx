"use client";

import React, { useState, useRef, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
    Send,
    Bot,
    User,
    Sparkles,
    Paperclip,
    Mic,
    Maximize2,
    RefreshCw,
    BrainCircuit,
    Terminal as TerminalIcon,
    ChevronRight,
    Search,
    Database,
    Zap
} from 'lucide-react';
import { cn } from '@/lib/utils';

import { useCompany } from '@/contexts/CompanyContext';

interface Message {
    role: 'assistant' | 'user';
    content: string;
    timestamp: string;
    type?: 'data' | 'text' | 'action';
    sources?: string[];
}

export function AIChatInterface() {
    const { activeCompanyId } = useCompany();
    const [messages, setMessages] = useState<Message[]>([
        {
            role: 'assistant',
            content: "Copiloto Lyntra IA Listo. He sincronizado tu posición de tesorería y flujos de ERP. ¿Deseas analizar la liquidez consolidada o realizar alguna acción sobre tus maestros?",
            timestamp: new Date().toLocaleTimeString(),
            sources: ["Tesorería", "Saldos Reales"]
        }
    ]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [currentThreadId, setCurrentThreadId] = useState<string | null>(null);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSendMessage = async () => {
        if (!input.trim()) return;

        const userMsg: Message = {
            role: 'user',
            content: input,
            timestamp: new Date().toLocaleTimeString(),
        };

        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsTyping(true);

        try {
            const res = await fetch('/api/ai/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    prompt: input,
                    threadId: currentThreadId,
                    companyId: activeCompanyId
                })
            });

            const data = await res.json();
            if (data.success) {
                if (!currentThreadId) setCurrentThreadId(data.threadId);
                
                const assistantMsg: Message = {
                    role: 'assistant',
                    content: data.aiMessage.body,
                    timestamp: new Date(data.aiMessage.created_at).toLocaleTimeString(),
                    sources: data.aiMessage.metadata?.sources || []
                };
                setMessages(prev => [...prev, assistantMsg]);
            }
        } catch (e) {
            console.error("AI Chat Error:", e);
        } finally {
            setIsTyping(false);
        }
    };

    return (
        <Card className="h-[750px] flex flex-col bg-white dark:bg-[#0B0F1A]/80 border-slate-200 dark:border-white/5 backdrop-blur-3xl rounded-[3rem] overflow-hidden relative group shadow-2xl">
            {/* Header */}
            <div className="px-8 py-6 border-b border-slate-200 dark:border-white/10 flex items-center justify-between bg-slate-50/50 dark:bg-white/[0.02]">
                <div className="flex items-center gap-5">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#1E40AF] to-[#3B82F6] p-[1px] shadow-lg shadow-[#3B82F6]/20">
                        <div className="w-full h-full rounded-2xl bg-white dark:bg-[#0B0F1A] flex items-center justify-center">
                            <BrainCircuit size={24} className="text-[#3B82F6]" />
                        </div>
                    </div>
                    <div>
                        <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-[0.15em]">Lyntra Copilot <span className="text-[#3B82F6]">v6.2</span></h3>
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_#10B981]" />
                            <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">Neural Mode Active · Local Knowledge Host</span>
                        </div>
                    </div>
                </div>
                <div className="flex gap-3">
                    <div className="hidden md:flex flex-col items-end mr-4">
                        <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Latencia de Inferencia</span>
                        <span className="text-[10px] font-bold text-slate-700 dark:text-white tabular-nums">1.2ms / token</span>
                    </div>
                    <Button variant="outline" size="icon" className="h-10 w-10 border-slate-200 dark:border-white/10 text-slate-400 dark:text-white/40 hover:text-white rounded-xl"><RefreshCw size={16} /></Button>
                    <Button variant="outline" size="icon" className="h-10 w-10 border-slate-200 dark:border-white/10 text-slate-400 dark:text-white/40 hover:text-white rounded-xl"><Maximize2 size={16} /></Button>
                </div>
            </div>

            {/* Messages Area */}
            <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-10 space-y-10 custom-scrollbar scroll-smooth"
            >
                {messages.map((msg, i) => (
                    <div key={i} className={cn(
                        "flex gap-6 max-w-[90%] animate-in fade-in slide-in-from-bottom-4 duration-500",
                        msg.role === 'user' ? "ml-auto flex-row-reverse" : ""
                    )}>
                        <div className={cn(
                            "w-12 h-12 rounded-2xl flex items-center justify-center border shrink-0 shadow-sm",
                            msg.role === 'user' 
                                ? "bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10" 
                                : "bg-[#3B82F6]/10 border-[#3B82F6]/20"
                        )}>
                            {msg.role === 'user' ? <User size={20} className="text-slate-500 dark:text-white/40" /> : <Bot size={22} className="text-[#3B82F6]" />}
                        </div>
                        <div className="space-y-3 flex-1 overflow-hidden">
                            <div className={cn(
                                "p-6 rounded-[2.5rem] shadow-sm",
                                msg.role === 'user'
                                    ? "bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-tr-none text-slate-700 dark:text-white/90"
                                    : "bg-white dark:bg-white/[0.04] border border-slate-200 dark:border-white/5 rounded-tl-none text-slate-800 dark:text-white/95"
                            )}>
                                <p className="text-[13px] leading-relaxed font-semibold">
                                    {msg.content}
                                </p>
                                
                                {msg.sources && (
                                    <div className="mt-4 pt-4 border-t border-slate-200 dark:border-white/5 flex flex-wrap gap-2">
                                        <div className="flex items-center gap-1.5 mr-2">
                                            <Database size={10} className="text-[#3B82F6]" />
                                            <span className="text-[8px] font-black text-[#3B82F6] uppercase tracking-widest">Fuentes:</span>
                                        </div>
                                        {msg.sources.map(s => (
                                            <span key={s} className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/10 text-[8px] font-black text-slate-500 dark:text-white/40 uppercase tracking-widest">
                                                {s}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>
                            <p className={cn(
                                "text-[9px] font-black text-slate-500 dark:text-white/20 uppercase tracking-[0.2em]",
                                msg.role === 'user' ? "text-right" : ""
                            )}>
                                {msg.timestamp} • {msg.role === 'user' ? 'AUTH SECURE' : 'LYNTRA ENGINE'}
                            </p>
                        </div>
                    </div>
                ))}
                {isTyping && (
                    <div className="flex gap-6 animate-pulse">
                        <div className="w-12 h-12 rounded-2xl bg-[#3B82F6]/10 border border-[#3B82F6]/20 flex items-center justify-center">
                            <Bot size={22} className="text-[#3B82F6]" />
                        </div>
                        <div className="p-6 rounded-[2.5rem] bg-white dark:bg-white/[0.04] border border-slate-200 dark:border-white/5 rounded-tl-none">
                            <div className="flex gap-2">
                                <span className="w-1.5 h-1.5 bg-[#3B82F6] rounded-full animate-bounce" />
                                <span className="w-1.5 h-1.5 bg-[#3B82F6] rounded-full animate-bounce [animation-delay:0.2s]" />
                                <span className="w-1.5 h-1.5 bg-[#3B82F6] rounded-full animate-bounce [animation-delay:0.4s]" />
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Input Area */}
            <div className="p-10 bg-slate-50/50 dark:bg-white/[0.02] border-t border-slate-200 dark:border-white/10">
                <div className="relative group/input">
                    <textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSendMessage())}
                        placeholder="Consulta tesorería, riesgos, expedientes o ejecuta un workflow operativo..."
                        className="w-full bg-white dark:bg-black/60 border border-slate-300 dark:border-white/10 rounded-[2rem] p-8 pr-40 text-[13px] text-slate-800 dark:text-white placeholder:text-slate-400 dark:placeholder:text-white/10 focus:outline-none focus:ring-4 focus:ring-[#3B82F6]/5 focus:border-[#3B82F6]/40 transition-all resize-none h-28 shadow-inner font-semibold"
                    />
                    <div className="absolute right-6 bottom-6 flex items-center gap-4">
                        <Button variant="ghost" size="icon" className="h-12 w-12 text-slate-400 dark:text-white/20 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-[#3B82F6] rounded-2xl transition-all">
                            <Paperclip size={20} />
                        </Button>
                        <Button
                            onClick={handleSendMessage}
                            className="h-12 px-8 bg-[#3B82F6] hover:bg-[#1E40AF] text-white font-black uppercase text-[11px] tracking-[0.2em] rounded-2xl ml-2 shadow-xl shadow-[#3B82F6]/20 active:scale-95 transition-all"
                        >
                            <Send size={16} className="mr-3" /> Procesar
                        </Button>
                    </div>
                </div>
                
                <div className="mt-6 flex gap-4 overflow-x-auto no-scrollbar scroll-smooth pb-2">
                    <div className="flex items-center gap-2 px-3 border-r border-slate-200 dark:border-white/10 mr-2 shrink-0">
                        <Zap size={14} className="text-[#3B82F6]" />
                        <span className="text-[9px] font-black text-[#3B82F6] uppercase tracking-widest">Atajos:</span>
                    </div>
                    {[
                        "¿Posición de caja hoy?", 
                        "Análisis de riesgo FX", 
                        "Resumen de facturas vencidas",
                        "Buscar expedientes activos",
                        "Previsión flujos 13 semanas"
                    ].map((hint, i) => (
                        <button
                            key={i}
                            onClick={() => setInput(hint)}
                            className="whitespace-nowrap px-6 py-2.5 rounded-full bg-white dark:bg-white/5 border border-slate-300 dark:border-white/10 text-[10px] font-black text-slate-500 dark:text-white/30 uppercase tracking-widest hover:bg-slate-100 dark:hover:bg-[#3B82F6]/10 hover:border-[#3B82F6]/30 hover:text-[#3B82F6] transition-all shadow-sm"
                        >
                            {hint}
                        </button>
                    ))}
                </div>
            </div>
        </Card>
    );
}
