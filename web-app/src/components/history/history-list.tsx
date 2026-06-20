'use client'

import { ChatSession } from '@/lib/chatHistory'
import { HistoryCard } from './history-card'

interface HistoryListProps {
    sessions: ChatSession[];
    onDelete: (e: React.MouseEvent, id: string) => void;
}

export function HistoryList({ sessions, onDelete }: HistoryListProps) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-6">
            {sessions.map((session) => (
                <HistoryCard
                    key={session.id}
                    session={session}
                    onDelete={onDelete}
                />
            ))}
        </div>
    )
}