export type AttachmentInfo = {
    name: string
    type: string
    size: number
}

export type Message = {
    id: string
    role: 'user' | 'assistant' | 'system' | 'tool'
    content: string | null
    created_at: string
    attachments?: AttachmentInfo[]
    tool_calls?: any[]
    tool_call_id?: string
    name?: string
}

export type ChatSession = {
    id: string
    assistantId: string
    assistantName: string
    userId: string
    title: string
    messages: Message[]
    created_at: string
    updated_at: string
}

const STORAGE_KEY_PREFIX = 'eth_chat_history_'

export const chatHistoryService = {
    getAllSessions: (userId: string): ChatSession[] => {
        if (typeof window === 'undefined') return []
        if (!userId) return []

        try {
            const key = `${STORAGE_KEY_PREFIX}${userId}`
            const data = localStorage.getItem(key)
            if (!data) return []

            const parsed = JSON.parse(data)
            if (!Array.isArray(parsed)) return []

            return parsed
        } catch (error) {
            console.error('Error reading chat history:', error)
            return []
        }
    },

    getSession: (userId: string, sessionId: string): ChatSession | null => {
        const sessions = chatHistoryService.getAllSessions(userId)
        return sessions.find(s => s.id === sessionId) || null
    },

    saveSession: (session: ChatSession) => {
        if (typeof window === 'undefined') return

        try {
            const key = `${STORAGE_KEY_PREFIX}${session.userId}`
            const sessions = chatHistoryService.getAllSessions(session.userId)

            const existingIndex = sessions.findIndex(s => s.id === session.id)

            if (existingIndex >= 0) {
                sessions[existingIndex] = session
            } else {
                sessions.unshift(session) // Add to top
            }

            // Limit to last 50 sessions to prevent quota issues
            const trimmedSessions = sessions.slice(0, 50)

            localStorage.setItem(key, JSON.stringify(trimmedSessions))
        } catch (error) {
            console.error('Error saving chat session:', error)
        }
    },

    deleteSession: (userId: string, sessionId: string) => {
        if (typeof window === 'undefined') return

        try {
            const key = `${STORAGE_KEY_PREFIX}${userId}`
            const sessions = chatHistoryService.getAllSessions(userId)
            const filtered = sessions.filter(s => s.id !== sessionId)

            localStorage.setItem(key, JSON.stringify(filtered))
        } catch (error) {
            console.error('Error deleting chat session:', error)
        }
    },

    addMessage: (userId: string, sessionId: string, message: Message) => {
        const session = chatHistoryService.getSession(userId, sessionId)
        if (session) {
            session.messages.push(message)
            session.updated_at = new Date().toISOString()
            chatHistoryService.saveSession(session)
        }
    },

    // Create a new session object
    createSession: (userId: string, assistantId: string, assistantName: string): ChatSession => {
        return {
            id: crypto.randomUUID(),
            userId,
            assistantId,
            assistantName,
            title: 'New Conversation',
            messages: [],
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        }
    }
}
