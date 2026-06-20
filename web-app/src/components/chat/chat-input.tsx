'use client'

import { useState, useRef } from 'react'
import { Send, Paperclip, Mic, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface ChatInputProps {
    onSend: (content: string) => void;
    disabled?: boolean;
}

export function ChatInput({ onSend, disabled }: ChatInputProps) {
    const [input, setInput] = useState('')
    const textareaRef = useRef<HTMLTextAreaElement>(null)

    const handleSubmit = () => {
        if (input.trim() && !disabled) {
            onSend(input.trim())
            setInput('')
        }
    }

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            handleSubmit()
        }
    }

    return (
        <div className="max-w-4xl mx-auto relative group">
            <div className="relative flex items-end gap-2 bg-white/[0.03] border border-slate-200 dark:border-white/5 p-2 rounded-[2rem] transition-all focus-within:border-indigo-500/40 focus-within:bg-white/[0.05] focus-within:shadow-[0_0_30px_rgba(79,70,229,0.1)]">

                <Button variant="ghost" size="icon" className="h-10 w-10 rounded-full text-slate-500 hover:text-slate-800 dark:text-white shrink-0">
                    <Paperclip size={18} />
                </Button>

                <textarea
                    ref={textareaRef}
                    rows={1}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Escribe una consulta estratégica..."
                    className="flex-1 bg-transparent border-none focus:ring-0 resize-none py-3 text-sm text-slate-200 placeholder:text-slate-600 max-h-32 custom-scrollbar font-medium"
                />

                <div className="flex items-center gap-1 pr-1 pb-1">
                    <Button variant="ghost" size="icon" className="h-10 w-10 rounded-full text-slate-500 hover:text-slate-800 dark:text-white shrink-0">
                        <Mic size={18} />
                    </Button>

                    <Button
                        onClick={handleSubmit}
                        disabled={!input.trim() || disabled}
                        className={cn(
                            "h-10 w-10 rounded-full transition-all duration-300",
                            input.trim()
                                ? "bg-indigo-600 text-white shadow-sm dark:shadow-[0_0_15px_rgba(79,70,229,0.5)] hover:scale-105"
                                : "bg-slate-100 dark:bg-white/5 text-slate-600"
                        )}
                    >
                        <Send size={18} className={input.trim() ? "translate-x-0.5" : ""} />
                    </Button>
                </div>
            </div>
        </div>
    )
}