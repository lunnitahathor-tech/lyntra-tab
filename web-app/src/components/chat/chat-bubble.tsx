'use client'

import { Message } from '@/lib/chatHistory'
import { cn } from '@/lib/utils'
import { Bot, User, Copy, RotateCcw, Check } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'

import { useUser } from '@/contexts/UserContext'

interface ChatBubbleProps {
    message: Message;
}

export function ChatBubble({ message }: ChatBubbleProps) {
    const { user: currentUser } = useUser();
    const isAi = message.role === 'assistant'
    const [copied, setCopied] = useState(false)

    const userAccentColor = currentUser?.accent_color || "rgb(79 70 229)"; // indigo-600
    const userInitials = currentUser?.full_name?.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase() || "U";

    // Formateo seguro de la fecha para evitar errores de invalid date
    const messageDate = typeof message.created_at === 'string' || typeof message.created_at === 'number'
        ? new Date(message.created_at)
        : new Date();

    const copyToClipboard = () => {
        // Corregido: eliminada duplicación y sintaxis errónea
        const textToCopy = message.content ?? ""
        navigator.clipboard.writeText(textToCopy)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    return (
        <div className={cn(
            "flex w-full gap-4 animate-in fade-in slide-in-from-bottom-2 duration-500 group",
            isAi ? "justify-start" : "justify-end flex-row-reverse"
        )}>
            {/* Avatar / Icono de Identidad */}
            <div 
                className={cn(
                    "h-9 w-9 shrink-0 rounded-xl flex items-center justify-center border transition-all shadow-md overflow-hidden font-black text-[10px] italic",
                    isAi
                        ? "bg-indigo-600/10 border-indigo-500/20 text-indigo-500"
                        : "text-white"
                )}
                style={!isAi ? { 
                    backgroundColor: userAccentColor,
                    borderColor: `${userAccentColor}40`
                } : {}}
            >
                {isAi ? (
                    <Bot size={18} />
                ) : (
                    currentUser?.avatar_id ? (
                        <img src={currentUser.avatar_id} alt="Me" className="h-full w-full object-cover" />
                    ) : (
                        userInitials
                    )
                )}
            </div>

            {/* Contenedor del Mensaje */}
            <div className={cn(
                "flex flex-col gap-2 max-w-[80%]",
                isAi ? "items-start" : "items-end"
            )}>
                <div 
                    className={cn(
                        "relative px-5 py-4 rounded-[1.8rem] text-sm leading-relaxed shadow-lg",
                        isAi
                            ? "bg-white/[0.03] border border-slate-200 dark:border-white/5 text-slate-200 rounded-tl-none"
                            : "text-white rounded-tr-none font-medium"
                    )}
                    style={!isAi ? { backgroundColor: userAccentColor } : {}}
                >
                    {/* Contenido del texto */}
                    <p className="whitespace-pre-wrap">{message.content}</p>

                    {/* Timestamp sutil con validación */}
                    <span className={cn(
                        "text-[8px] font-black uppercase tracking-widest mt-3 block opacity-40",
                        isAi ? "text-slate-500" : "text-white"
                    )}>
                        {messageDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                </div>

                {/* Acciones de Mensaje (Solo para la IA) */}
                {isAi && (
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity ml-2">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={copyToClipboard}
                            className="h-7 w-7 rounded-lg text-slate-600 hover:text-indigo-400 hover:bg-indigo-500/10"
                        >
                            {copied ? <Check size={12} className="text-emerald-500" /> : <Copy size={12} />}
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 rounded-lg text-slate-600 hover:text-indigo-400 hover:bg-indigo-500/10"
                        >
                            <RotateCcw size={12} />
                        </Button>
                    </div>
                )}
            </div>
        </div>
    )
}