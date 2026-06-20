'use client'

import { ChatSession } from '@/lib/chatHistory'
import { History, MessageSquare, Clock } from 'lucide-react'

interface HistoryStatsProps {
    sessions: ChatSession[];
}

export function HistoryStats({ sessions }: HistoryStatsProps) {
    const totalMessages = sessions.reduce((acc, s) => acc + s.messages.length, 0);
    const lastSessionDate = sessions[0] ? new Date(sessions[0].updated_at).toLocaleDateString() : '--';

    return (
        <div className="flex items-center gap-4 bg-slate-50 dark:bg-white/[0.02] p-2 rounded-2xl border border-slate-200 dark:border-white/5">
            <div className="px-6 py-2 border-r border-slate-200 dark:border-white/5">
                <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                    <History className="h-3 w-3" /> Sesiones
                </p>
                <p className="text-xl font-black text-slate-800 dark:text-white italic">{sessions.length}</p>
            </div>
            <div className="px-6 py-2 border-r border-slate-200 dark:border-white/5">
                <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                    <MessageSquare className="h-3 w-3" /> Total Msgs
                </p>
                <p className="text-xl font-black text-slate-800 dark:text-white italic">{totalMessages}</p>
            </div>
            <div className="px-6 py-2">
                <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                    <Clock className="h-3 w-3" /> Último Rastro
                </p>
                <p className="text-xl font-black text-indigo-400 italic">{lastSessionDate}</p>
            </div>
        </div>
    )
}