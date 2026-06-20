'use client'

import { Suspense, useState, useEffect, useRef, useCallback } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { useAssistant } from '@/contexts/AssistantContext'
import { useLanguage } from '@/contexts/LanguageContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Bot, Send, User, Loader2, Plus, Sparkles } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { chatHistoryService, ChatSession as ChatSessionType, Message } from '@/lib/chatHistory'
import { X, Paperclip, FileText } from 'lucide-react'

function ChatPageContent() {
    const { activeAssistant, assistants, setActiveAssistant, loading: assistantLoading } = useAssistant()
    const { t } = useLanguage()
    const { user } = useAuth()
    const router = useRouter()
    const searchParams = useSearchParams()

    // -------------------------------------------------------------------------
    // STATE
    // -------------------------------------------------------------------------
    const [currentSession, setCurrentSession] = useState<ChatSessionType | null>(null)
    const [isThinking, setIsThinking] = useState(false)
    const [pageState, setPageState] = useState<'INIT' | 'READY'>('INIT')
    const [selectedFiles, setSelectedFiles] = useState<File[]>([])
    const fileInputRef = useRef<HTMLInputElement>(null)

    // -------------------------------------------------------------------------
    // INITIALIZATION
    // -------------------------------------------------------------------------
    const initialize = useCallback(() => {
        if (!user || !activeAssistant) return

            const idParam = searchParams.get('id')
            const actionParam = searchParams.get('action')

            // 1. New Chat (Force reset)
            if (actionParam === 'new') {
                setCurrentSession(null)
                setPageState('READY')
                return
            }

            // 2. Specific Session (History Navigation)
            if (idParam) {
                const session = chatHistoryService.getSession(user.id, idParam)
                if (session) {
                    setCurrentSession(session)
                    // If viewing an old session, we switch the assistant to match context
                    if (activeAssistant.id !== session.assistantId) {
                        const found = assistants.find(a => a.id === session.assistantId)
                        if (found) setActiveAssistant(found)
                    }
                } else {
                    console.warn('Session ID not found')
                    // fallback to new chat
                    setCurrentSession(null)
                }
                setPageState('READY')
                return
            }

            // 3. Auto-load Last Session for ACTIVE Assistant
            // We prioritize the currently selected assistant, not global history
            const all = chatHistoryService.getAllSessions(user.id)
                .filter(s => s.assistantId === activeAssistant.id)
                .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())

            if (all.length > 0) {
                const last = all[0]
                setCurrentSession(last)
                // Silent URL update
                router.replace(`/assistant/chat?id=${last.id}`)
            } else {
                setCurrentSession(null)
                // Clear URL param if it existed but was invalid/unrelated? 
                // Actually searchParams is empty here (idParam check failed).
                // But if we switched assistant, we might want to ensure URL is clean.
                router.replace(`/assistant/chat`)
            }
            setPageState('READY')
    }, [activeAssistant, assistants, router, searchParams, setActiveAssistant, user])

    useEffect(() => {
        initialize()
    }, [initialize])

    // -------------------------------------------------------------------------
    // CHAT LOGIC
    // -------------------------------------------------------------------------

    const [messages, setMessages] = useState<Message[]>([])
    const [inputValue, setInputValue] = useState('')
    const scrollRef = useRef<HTMLDivElement>(null)

    // Sync messages when session changes
    useEffect(() => {
        if (currentSession) {
            setMessages(currentSession.messages || [])
        } else {
            setMessages([])
        }
    }, [currentSession])

    // Auto-scroll
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight
        }
    }, [messages])

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const newFiles = Array.from(e.target.files)
            const validFiles = newFiles.filter(f => f.size <= 10 * 1024 * 1024)

            if (validFiles.length < newFiles.length) {
                // toast is available from closure if I check where useToast is called
                // It is 'const { toast } = useToast()' inside ChatPage component?
                // Let's check line 7 and 17.
                // ChatPage doesn't seem to call useToast in the original code I read (lines 1-301).
                // Wait, I saw 'import { useToast }' but did I see the hook call?
                // Line 7: import { useToast } ...
                // Line 16: export default function ChatPage() {
                // Line 17: const { activeAssistant ... }
                // Line 18: const { t } ...
                // Line 19: const { user } ...
                // I don't see useToast being called in the start of component.
                // But I do see 'toast('Chat Error', 'error')' commented out in line 194.
                // So I probably need to add 'const { toast } = useToast()'
                alert('Some files were skipped because they exceed 10MB limit')
            }

            setSelectedFiles(prev => [...prev, ...validFiles])
        }
    }

    const removeFile = (index: number) => {
        setSelectedFiles(prev => prev.filter((_, i) => i !== index))
    }

    const handleSend = async () => {
        if ((!inputValue.trim() && selectedFiles.length === 0) || !user || !activeAssistant || isThinking) return

        console.log('[Chat Request] Using Assistant:', {
            id: activeAssistant.id,
            name: activeAssistant.name,
            provider: activeAssistant.provider?.name,
            model: activeAssistant.model,
            use_ocr: activeAssistant.use_ocr_for_documents
        });

        const text = inputValue.trim()
        const currentFiles = [...selectedFiles]

        setInputValue('')
        setSelectedFiles([])
        setIsThinking(true)

        // 1. Optimistic UI
        const userMsg: Message = {
            id: crypto.randomUUID(),
            role: 'user',
            content: text || (currentFiles.length > 0 ? `[Sent ${currentFiles.length} file(s)]` : ''),
            created_at: new Date().toISOString(),
            attachments: currentFiles.map(f => ({
                name: f.name,
                type: f.type,
                size: f.size
            }))
        }
        const nextMsgs = [...messages, userMsg]
        setMessages(nextMsgs)

        try {
            // 2. Resolve/Create Session
            let sessionId = currentSession?.id
            let sessionToUpdate = currentSession

            if (!sessionId) {
                const newSession = chatHistoryService.createSession(user.id, activeAssistant.id, activeAssistant.name)
                newSession.title = text.slice(0, 30) || 'File Upload'
                newSession.messages = nextMsgs
                chatHistoryService.saveSession(newSession)

                setCurrentSession(newSession)
                sessionId = newSession.id

                // Update URL to reflect new session ID
                window.history.replaceState(null, '', `/assistant/chat?id=${sessionId}`)
            } else {
                // Update existing
                if (sessionToUpdate) {
                    const updatedSession = {
                        ...sessionToUpdate,
                        messages: nextMsgs,
                        updated_at: new Date().toISOString(),
                    }
                    chatHistoryService.saveSession(updatedSession)
                    sessionToUpdate = updatedSession
                }
            }

            // 3. API
            const formData = new FormData()
            formData.append('userId', user.id)
            formData.append('assistantId', activeAssistant.id)
            formData.append('message', text)
            // We pass the history as a JSON string, excluding the last user message which is being sent now?
            // Actually the API expects 'history' to be previous messages.
            // But here we are sending the *new* message via formData fields.
            // Let's ensure we don't duplicate. The 'history' for the AI should include everything up to NOW? 
            // Usually 'history' is context. 
            // API implementation: "messages = [system, ...history, userMsg]".
            // So we should pass 'history' as 'nextMsgs' WITHOUT the last one? 
            // Or if we pass the full history, the API logic needs to be careful.
            // Existing logic: "const messages = [ ..., ...history, { role: 'user', content: message } ]"
            // So we should pass 'messages' (excluding the one we are creating).
            formData.append('history', JSON.stringify(messages.map(m => ({
                role: m.role,
                content: m.content,
                tool_calls: m.tool_calls,
                tool_call_id: m.tool_call_id,
                name: m.name
            }))))

            currentFiles.forEach(file => {
                formData.append('files', file)
            })

            const res = await fetch('/api/chat', {
                method: 'POST',
                body: formData,
            })

            const data = await res.json()
            if (!res.ok) throw new Error(data.error || 'Failed')

            // 4. Response
            const intermediateHistory: Message[] = (data.intermediateMessages || []).map((m: any) => ({
                id: crypto.randomUUID(),
                role: m.role,
                content: m.content,
                tool_calls: m.tool_calls,
                tool_call_id: m.tool_call_id,
                name: m.name,
                created_at: new Date().toISOString()
            }))

            const aiMsg: Message = {
                id: crypto.randomUUID(),
                role: 'assistant',
                content: data.content,
                created_at: new Date().toISOString()
            }
            const finalMsgs = [...nextMsgs, ...intermediateHistory, aiMsg]
            setMessages(finalMsgs)

            // Save Final
            const finalSession = chatHistoryService.getSession(user.id, sessionId!)
            if (finalSession) {
                finalSession.messages = finalMsgs
                finalSession.updated_at = new Date().toISOString()
                chatHistoryService.saveSession(finalSession)
                // Update visual state if it matches
                if (currentSession?.id === finalSession.id) {
                    setCurrentSession(finalSession)
                }
            }

        } catch (err: any) {
            console.error(err)
            // toast('Chat Error', 'error')
        } finally {
            setIsThinking(false)
        }
    }

    if (assistantLoading) {
        return <div className="flex h-full items-center justify-center"><Loader2 className="animate-spin" /></div>
    }

    if (!activeAssistant) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-center p-8 space-y-4">
                <Bot className="h-16 w-16 text-muted-foreground mb-4 opacity-50" />
                <h2 className="text-2xl font-bold">{t.tools.noAssistantSelected}</h2>
                <p className="text-muted-foreground max-w-md">
                    {t.tools.selectAssistantPrompt}
                </p>
                <Button onClick={() => window.location.reload()} variant="outline">
                    Reload Page
                </Button>
            </div>
        )
    }

    if (pageState === 'INIT') {
        return <div className="flex h-full items-center justify-center"><Loader2 className="animate-spin" /></div>
    }

    return (

        <div className="flex flex-col h-[calc(100vh-4rem)] relative bg-background">
            {/* HEADER */}
            <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b shadow-sm">
                <div className="flex items-center gap-4">
                    <div className="group relative">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center ring-1 ring-border transition-all group-hover:ring-primary/50">
                            <Bot className="h-5 w-5 text-primary transition-transform group-hover:scale-110" />
                        </div>
                        <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-green-500 ring-2 ring-background"></span>
                    </div>
                    <div>
                        <h1 className="text-lg font-semibold tracking-tight">{activeAssistant.name}</h1>
                        <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                            <span className="font-medium text-foreground/80">{activeAssistant.provider?.name}</span>
                            <span className="text-muted-foreground/50">•</span>
                            <span>{activeAssistant.model}</span>
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Button
                        variant="secondary"
                        size="sm"
                        className="gap-2 shadow-sm rounded-full bg-secondary/50 hover:bg-secondary border border-transparent hover:border-border transition-all"
                        onClick={() => router.push('/assistant/chat?action=new')}
                    >
                        <Plus className="h-4 w-4" />
                        {t.tools.newChat}
                    </Button>
                </div>
            </div>

            {/* MESSAGES */}
            <ScrollArea className="flex-1 px-4" ref={scrollRef}>
                <div className="space-y-6 py-6 max-w-3xl mx-auto">
                    {messages.length === 0 && (
                        <div className="flex flex-col items-center justify-center text-center text-muted-foreground py-24 space-y-6 animate-in fade-in duration-500">
                            <div className="h-16 w-16 rounded-2xl bg-muted/50 flex items-center justify-center shadow-sm">
                                <Sparkles className="h-8 w-8 text-primary/50" />
                            </div>
                            <div className="space-y-2">
                                <h3 className="text-lg font-medium text-foreground">{t.tools.startConversation}</h3>
                                <p className="text-sm text-muted-foreground max-w-xs mx-auto">
                                    Start chatting with {activeAssistant.name} to get help with your treasury tasks.
                                </p>
                            </div>
                        </div>
                    )}
                    {messages.filter(m => m.role !== 'tool' && (m.role !== 'assistant' || m.content || m.attachments)).map((msg) => (
                        <div key={msg.id} className={`group flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            {msg.role !== 'user' && (
                                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-1 ring-1 ring-border/50">
                                    <Bot className="h-4 w-4 text-primary" />
                                </div>
                            )}
                            <div className={`flex flex-col gap-1 max-w-[85%] ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                                <div className={`px-5 py-3 shadow-sm ${msg.role === 'user'
                                    ? 'bg-primary text-primary-foreground rounded-2xl rounded-tr-none'
                                    : 'bg-muted/50 border text-foreground rounded-2xl rounded-tl-none'
                                    }`}>
                                    <p className="whitespace-pre-wrap text-sm leading-relaxed">{msg.content}</p>
                                </div>
                                {msg.attachments && msg.attachments.length > 0 && (
                                    <div className="flex flex-wrap gap-2 mt-1">
                                        {msg.attachments.map((att, idx) => (
                                            <div key={idx} className="flex items-center gap-2 text-xs bg-muted border px-2.5 py-1.5 rounded-md shadow-sm">
                                                <FileText className="h-3 w-3 text-blue-500" />
                                                <span className="truncate max-w-[150px] font-medium">{att.name}</span>
                                                <span className="text-muted-foreground">
                                                    ({Math.round(att.size / 1024)}KB)
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                                <span className={`text-[10px] text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity px-1`}>
                                    {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                            </div>
                            {msg.role === 'user' && (
                                <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0 mt-1 shadow-sm ring-2 ring-primary/20">
                                    <User className="h-4 w-4 text-primary-foreground" />
                                </div>
                            )}
                        </div>
                    ))}
                    {isThinking && (
                        <div className="flex gap-4 justify-start animate-in fade-in slide-in-from-bottom-2 duration-300">
                            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 ring-1 ring-border/50">
                                <Bot className="h-4 w-4 text-primary" />
                            </div>
                            <div className="bg-muted/50 border rounded-2xl rounded-tl-none px-5 py-3 shadow-sm flex items-center gap-2">
                                <span className="text-xs text-muted-foreground font-medium">Thinking</span>
                                <Loader2 className="h-3 w-3 animate-spin text-primary" />
                            </div>
                        </div>
                    )}
                </div>
            </ScrollArea>

            {/* INPUT */}
            <div className="p-4 bg-background/80 backdrop-blur border-t supports-[backdrop-filter]:bg-background/60">
                <div className="max-w-3xl mx-auto">
                    <form
                        onSubmit={(e) => {
                            e.preventDefault()
                            handleSend()
                        }}
                        className="relative"
                    >
                        {selectedFiles.length > 0 && (
                            <div className="absolute bottom-full left-0 mb-2 w-full flex flex-wrap gap-2 px-2 animate-in slide-in-from-bottom-2">
                                {selectedFiles.map((f, i) => (
                                    <div key={i} className="flex items-center gap-2 text-xs bg-background/95 border px-3 py-1.5 rounded-lg shadow-sm ring-1 ring-border">
                                        <FileText className="h-3 w-3 text-blue-500" />
                                        <span className="max-w-[150px] truncate font-medium">{f.name}</span>
                                        <button
                                            type="button"
                                            onClick={() => removeFile(i)}
                                            className="text-muted-foreground hover:text-red-500 transition-colors"
                                        >
                                            <X className="h-3 w-3" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div className="flex items-end gap-2 bg-muted/30 border rounded-[26px] p-2 focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary/50 transition-all shadow-sm hover:shadow-md">
                            <input
                                type="file"
                                multiple
                                className="hidden"
                                ref={fileInputRef}
                                onChange={handleFileSelect}
                                accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,.md,.csv"
                            />
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-10 w-10 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground shrink-0"
                                onClick={() => fileInputRef.current?.click()}
                                title="Attach files"
                            >
                                <Paperclip className="h-5 w-5" />
                            </Button>

                            <Input
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                placeholder={`${t.tools.messagePlaceholder}...`}
                                disabled={isThinking}
                                className="flex-1 border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 px-2 py-6 h-auto max-h-32 text-base md:text-sm placeholder:text-muted-foreground/70"
                            />

                            <Button
                                type="submit"
                                disabled={isThinking || (!inputValue.trim() && selectedFiles.length === 0)}
                                className="h-10 w-10 rounded-full shrink-0 shadow-sm"
                                size="icon"
                            >
                                <Send className="h-4 w-4" />
                            </Button>
                        </div>
                    </form>
                    <p className="text-[10px] text-center text-muted-foreground mt-3 opacity-70">
                        AI can make mistakes. Please verify important information.
                    </p>
                </div>
            </div>
        </div>
    )
}

export default function ChatPage() {
    return (
        <Suspense fallback={<div className="flex h-full items-center justify-center"><Loader2 className="animate-spin" /></div>}>
            <ChatPageContent />
        </Suspense>
    )
}
