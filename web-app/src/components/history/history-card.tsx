'use client'

import { ChatSession } from '@/lib/chatHistory'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Bot, Trash2, Calendar, Clock, ArrowRight, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useRouter } from 'next/navigation'

interface HistoryCardProps {
    session: ChatSession;
    onDelete: (e: React.MouseEvent, id: string) => void;
}

export function HistoryCard({ session, onDelete }: HistoryCardProps) {
    const router = useRouter();

    return (
        <Card
            className="group relative bg-white/[0.01] border-slate-200 dark:border-white/5 rounded-[2.5rem] transition-all duration-500 hover:border-indigo-500/40 hover:bg-white/[0.03] hover:-translate-y-1 cursor-pointer overflow-hidden"
            onClick={() => router.push(`/assistant/chat?id=${session.id}`)}
        >
            <div className="absolute -right-4 -top-4 h-24 w-24 bg-indigo-500/5 blur-[40px] rounded-full group-hover:bg-indigo-500/10 transition-colors" />

            <CardContent className="p-8 space-y-6">
                <div className="flex justify-between items-center">
                    <Badge variant="outline" className="bg-indigo-500/5 border-indigo-500/20 text-indigo-400 text-[8px] font-black px-3 py-1 tracking-widest uppercase">
                        {session.assistantName || 'General IA'}
                    </Badge>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-9 w-9 rounded-xl text-slate-600 hover:text-rose-500 hover:bg-rose-500/10 opacity-0 group-hover:opacity-100 transition-all"
                        onClick={(e) => onDelete(e, session.id)}
                    >
                        <Trash2 size={16} />
                    </Button>
                </div>

                <div className="space-y-3">
                    <h3 className="text-lg font-black text-slate-800 dark:text-white uppercase tracking-tight leading-tight line-clamp-2">
                        {session.title || 'Consulta de Tesorería Estratégica'}
                    </h3>
                    <p className="text-xs text-slate-500 font-medium line-clamp-2 leading-relaxed h-8">
                        {session.messages[session.messages.length - 1]?.content || 'Sin contenido previo...'}
                    </p>
                </div>

                <div className="pt-6 border-t border-slate-200 dark:border-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1.5 text-slate-500 dark:text-white/70">
                            <Clock size={10} className="text-indigo-500" />
                            <span className="text-[9px] font-black uppercase tracking-widest">
                                {new Date(session.updated_at).toLocaleDateString(undefined, { day: '2-digit', month: 'short' })}
                            </span>
                        </div>
                        <div className="h-4 w-[1px] bg-slate-200 dark:bg-white/10" />
                        <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest">
                            {session.messages.length} MSG
                        </span>
                    </div>

                    <div className="h-10 w-10 rounded-full bg-slate-100 dark:bg-white/5 flex items-center justify-center group-hover:bg-indigo-600 transition-all group-hover:shadow-[0_0_20px_rgba(79,70,229,0.4)]">
                        <ArrowRight size={16} className="text-slate-800 dark:text-white group-hover:translate-x-0.5 transition-transform" />
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}