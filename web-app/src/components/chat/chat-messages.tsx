'use client'

import { useEffect, useRef } from 'react'
import { Message } from '@/lib/chatHistory'
import { ChatBubble } from './chat-bubble'
import { Loader2 } from 'lucide-react'

interface ChatMessagesProps {
    messages: Message[];
    isTyping: boolean;
}

export function ChatMessages({ messages, isTyping }: ChatMessagesProps) {
    const scrollRef = useRef<HTMLDivElement>(null)

    // Auto-scroll al recibir nuevos mensajes
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTo({
                top: scrollRef.current.scrollHeight,
                behavior: 'smooth'
            })
        }
    }, [messages, isTyping])

    return (
        <div
            ref={scrollRef}
            className="h-full overflow-y-auto p-6 space-y-8 custom-scrollbar scroll-smooth"
        >
            <div className="max-w-4xl mx-auto space-y-8">
                {messages.map((msg) => (
                    <ChatBubble key={msg.id} message={msg} />
                ))}

                {isTyping && (
                    <div className="flex items-center gap-3 animate-pulse">
                        <div className="h-8 w-8 rounded-xl bg-indigo-600/20 flex items-center justify-center border border-indigo-500/30">
                            <Loader2 className="h-4 w-4 text-indigo-500 animate-spin" />
                        </div>
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                            Lyntra IA procesando...
                        </span>
                    </div>
                )}
            </div>
        </div>
    )
}