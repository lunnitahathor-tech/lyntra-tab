'use client';

import React, { useState } from 'react';
import { Send, Hash, MoreHorizontal, Bot, User, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

export function BrainTimeline() {
    const [message, setMessage] = useState('');

    return (
        <div className="flex flex-col h-full w-full bg-white dark:bg-[#030303]">
            {/* Header */}
            <div className="h-14 flex items-center justify-between px-6 border-b border-slate-200 dark:border-white/5 bg-white/[0.01]">
                <div className="flex items-center gap-3">
                    <Hash className="h-4 w-4 text-slate-500 dark:text-white/40" />
                    <h1 className="text-[13px] font-black tracking-wider text-slate-800 dark:text-white">general-tesoreria</h1>
                    <span className="text-[10px] bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-white/50 px-2 py-0.5 rounded-full font-mono ml-2">ID: TH-8921</span>
                </div>
                <div className="flex items-center gap-3">
                    <button className="h-8 w-8 rounded-lg flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 transition-colors">
                        <MoreHorizontal className="h-4 w-4 text-slate-700 dark:text-white/50" />
                    </button>
                </div>
            </div>

            {/* Timeline Feed */}
            <div className="flex-1 overflow-y-auto no-scrollbar p-6 space-y-6 flex flex-col-reverse">
                {/* Messages will render here. Flex-col-reverse so they grow upwards */}
                <div className="space-y-6">

                    {/* Mock User Message */}
                    <div className="flex gap-4">
                        <div className="h-8 w-8 rounded-full bg-slate-200 dark:bg-white/10 flex items-center justify-center shrink-0">
                            <User className="h-4 w-4 text-slate-700 dark:text-white/70" />
                        </div>
                        <div className="flex flex-col max-w-[85%]">
                            <div className="flex items-baseline gap-2 mb-1">
                                <span className="text-[11px] font-bold text-slate-700 dark:text-white/90">Carlos Díaz</span>
                                <span className="text-[9px] font-mono text-slate-500 dark:text-white/30">10:42 AM</span>
                            </div>
                            <div className="text-[13px] text-slate-700 dark:text-white/70 leading-relaxed font-sans">
                                Brain, ¿cuál es el estado de la conciliación del Santander de hoy? Parece que hay una discrepancia importante según el equipo contable.
                            </div>
                        </div>
                    </div>

                    {/* Mock AI Message with Card */}
                    <div className="flex gap-4">
                        <div className="h-8 w-8 rounded-full bg-gradient-to-br from-[#C448FA] to-purple-600 flex items-center justify-center shrink-0 shadow-sm dark:shadow-[0_0_15px_rgba(196,72,250,0.4)]">
                            <Bot className="h-4 w-4 text-slate-800 dark:text-white" />
                        </div>
                        <div className="flex flex-col max-w-[85%]">
                            <div className="flex items-baseline gap-2 mb-1">
                                <span className="text-[11px] font-black text-[#C448FA] tracking-widest uppercase">Brain IA</span>
                                <span className="text-[9px] font-mono text-slate-500 dark:text-white/30">10:43 AM</span>
                            </div>
                            <div className="text-[13px] text-slate-700 dark:text-white/80 leading-relaxed font-sans">
                                He revisado la cuenta Santander ES45. Existe una discrepancia detectada hace 15 minutos en el lote de transferencias SEPA.
                            </div>

                            {/* AI Interactive Card */}
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="mt-3 bg-white/[0.03] border border-slate-300 dark:border-white/10 rounded-xl p-4 w-full max-w-lg"
                            >
                                <div className="flex items-center justify-between mb-3">
                                    <span className="text-[10px] font-mono text-slate-700 dark:text-white/50">MATCHING VARIANCE S-45</span>
                                    <CheckCircle2 className="h-4 w-4 text-amber-500" />
                                </div>
                                <div className="grid grid-cols-2 gap-4 mb-4">
                                    <div className="p-3 bg-white dark:bg-black/40 rounded-lg">
                                        <div className="text-[9px] font-bold uppercase tracking-widest text-slate-500 dark:text-white/40 mb-1">Banco Reporta</div>
                                        <div className="text-[14px] font-mono text-slate-800 dark:text-white">€ 142,500.00</div>
                                    </div>
                                    <div className="p-3 bg-white dark:bg-black/40 rounded-lg">
                                        <div className="text-[9px] font-bold uppercase tracking-widest text-slate-500 dark:text-white/40 mb-1">Lyntra Contabiliza</div>
                                        <div className="text-[14px] font-mono text-slate-800 dark:text-white">€ 120,500.00</div>
                                    </div>
                                </div>
                                <div className="text-[11px] text-white/60 mb-4 bg-red-500/10 p-2 rounded-md border border-red-500/20 text-red-200">
                                    Varianza: -€22,000.00. Identificado cobro duplicado cliente "TechCorp S.L.".
                                </div>
                                <div className="flex gap-2">
                                    <button className="flex-1 bg-slate-200 dark:bg-white/10 hover:bg-white/20 text-slate-800 dark:text-white text-[10px] font-bold uppercase tracking-widest py-2 rounded-lg transition-colors border border-slate-200 dark:border-white/5">
                                        Ver Registro
                                    </button>
                                    <button className="flex-1 bg-[#C448FA] hover:bg-[#C448FA]/80 text-white text-[10px] font-bold uppercase tracking-widest py-2 rounded-lg transition-colors shadow-sm dark:shadow-[0_4px_10px_rgba(196,72,250,0.3)] border border-[#C448FA]/50">
                                        Generar Ajuste
                                    </button>
                                </div>
                            </motion.div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Composer */}
            <div className="p-4 bg-white dark:bg-black/50 backdrop-blur-md border-t border-slate-200 dark:border-white/5">
                <div className="max-w-4xl mx-auto flex items-end gap-3 bg-white/[0.04] border border-slate-300 dark:border-white/10 rounded-2xl p-2 focus-within:border-[#C448FA]/50 focus-within:bg-white/[0.06] transition-all relative group">
                    <textarea
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Pregunta o instruye a Brain IA... usa '/' para comandos rápidos"
                        className="w-full bg-transparent border-none focus:outline-none focus:ring-0 text-[13px] text-white placeholder:text-slate-500 dark:text-white/30 resize-none min-h-[44px] max-h-[200px] overflow-y-auto px-3 py-3"
                        rows={1}
                        style={{ fieldSizing: 'content' } as any} // Using modern CSS if supported
                    />
                    <div className="shrink-0 pb-1 pr-1">
                        <button
                            className={cn(
                                "h-10 w-10 rounded-xl flex items-center justify-center transition-all",
                                message.trim().length > 0
                                    ? "bg-[#C448FA] shadow-sm dark:shadow-[0_0_15px_rgba(196,72,250,0.5)] text-white hover:bg-[#C448FA]/80"
                                    : "bg-slate-100 dark:bg-white/5 text-white/30 cursor-not-allowed"
                            )}
                        >
                            <Send className="h-4 w-4 ml-0.5" />
                        </button>
                    </div>
                </div>
                <div className="max-w-4xl mx-auto px-4 mt-2 flex gap-4">
                    <span className="text-[9px] font-mono text-slate-500 dark:text-white/20">Press Enter to send, Shift+Enter for new line</span>
                </div>
            </div>
        </div>
    );
}
