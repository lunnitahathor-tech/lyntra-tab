'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { chatHistoryService, ChatSession } from '@/lib/chatHistory'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Trash2, MessageSquare, ArrowRight, Calendar, Bot } from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'
import { useToast } from '@/contexts/ToastContext'

export default function ChatHistoryPage() {
    const { user } = useAuth()
    const { t } = useLanguage()
    const router = useRouter()
    const { toast } = useToast()
    const [sessions, setSessions] = useState<ChatSession[]>([])
    const [loading, setLoading] = useState(true)

    const loadSessions = useCallback(() => {
        setLoading(true)
        if (user) {
            const history = chatHistoryService.getAllSessions(user.id)
            history.sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
            setSessions(history)
        }
        setLoading(false)
    }, [user])

    useEffect(() => {
        if (user) {
            loadSessions()
        }
    }, [user, loadSessions])

    function handleDelete(e: React.MouseEvent, sessionId: string) {
        e.stopPropagation()
        if (!confirm(t.common?.confirmDelete || 'Are you sure you want to delete this chat?')) return

        if (user) {
            chatHistoryService.deleteSession(user.id, sessionId)
            toast('Chat deleted', 'success')
            loadSessions()
        }
    }

    function handleContinue(sessionId: string) {
        router.push(`/assistant/chat?id=${sessionId}`)
    }

    if (!user) return null

    return (
        <div className="container mx-auto p-6 max-w-5xl">
            <header className="mb-8">
                <h1 className="text-3xl font-bold tracking-tight mb-2">{t.tools.chatHistoryTitle}</h1>
                <p className="text-muted-foreground">{t.tools.chatHistoryDesc}</p>
            </header>

            {loading ? (
                <div className="flex justify-center p-12">
                    <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
                </div>
            ) : sessions.length === 0 ? (
                <div className="text-center py-12 border rounded-lg bg-muted/20">
                    <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground mb-4 opacity-50" />
                    <h3 className="text-lg font-medium">{t.tools.noHistory}</h3>
                    <p className="text-muted-foreground mt-2 mb-6">{t.tools.startConversationPrompt}</p>
                    <Button onClick={() => router.push('/assistant/chat')}>
                        {t.tools.newChat}
                    </Button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {sessions.map((session) => (
                        <Card
                            key={session.id}
                            className="cursor-pointer hover:shadow-md transition-shadow group relative overflow-hidden"
                            onClick={() => handleContinue(session.id)}
                        >
                            <CardHeader className="pb-3">
                                <div className="flex justify-between items-start gap-2">
                                    <div className="flex items-center gap-2 text-sm text-primary font-medium mb-1">
                                        <Bot size={14} />
                                        {session.assistantName}
                                    </div>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 -mt-1 -mr-2 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity hover:text-destructive hover:bg-destructive/10"
                                        onClick={(e) => handleDelete(e, session.id)}
                                    >
                                        <Trash2 size={16} />
                                    </Button>
                                </div>
                                <CardTitle className="text-base line-clamp-1 leading-tight">
                                    {session.title || t.tools.untitledConversation}
                                </CardTitle>
                                <CardDescription className="flex items-center gap-1 text-xs mt-1">
                                    <Calendar size={12} />
                                    {new Date(session.updated_at).toLocaleDateString()} at {new Date(session.updated_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="pb-3">
                                <p className="text-sm text-muted-foreground line-clamp-3 h-[4.5em]">
                                    {session.messages.length > 0
                                        ? session.messages[session.messages.length - 1].content
                                        : 'No messages yet.'}
                                </p>
                            </CardContent>
                            <CardFooter className="pt-0 pb-3">
                                <div className="w-full flex justify-end">
                                    <span className="text-xs text-primary font-medium flex items-center group-hover:translate-x-1 transition-transform">
                                        {t.tools.continue} <ArrowRight size={12} className="ml-1" />
                                    </span>
                                </div>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    )
}
