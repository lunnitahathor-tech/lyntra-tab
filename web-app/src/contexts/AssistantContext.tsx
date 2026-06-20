'use client'

import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
    type ReactNode,
} from 'react'
import type { Assistant } from '@/types'

/**
 * Lyntra OS — Assistant Context (Enterprise)
 * - Estado estable (sin bucles)
 * - Restore/persist robusto (localStorage)
 * - Refresh con AbortController
 * - API contract: /api/assistants -> { data: Assistant[] } | { error: string }
 * - Soporta UI Help: openAssistant/closeAssistant (para Header)
 */

const STORAGE_KEY = 'lyntra_active_assistant_id'

type AssistantsApiResponse =
    | { data: Assistant[]; error?: never }
    | { data?: never; error: string }

type AssistantContextType = {
    // Data
    activeAssistant: Assistant | null
    assistants: Assistant[]
    loading: boolean

    // UI control (para botón Help / modal)
    isAssistantOpen: boolean
    openAssistant: (assistantId?: string) => void
    closeAssistant: () => void

    // Actions
    setActiveAssistant: (assistant: Assistant | null) => void
    selectAssistantById: (assistantId: string | null) => void
    refreshAssistants: () => Promise<void>

    // Personality & Layout
    personality: 'analitico' | 'ejecutivo' | 'creativo'
    setPersonality: (p: 'analitico' | 'ejecutivo' | 'creativo') => void
    avatarId: string
    setAvatarId: (id: string) => void
}

const AssistantContext = createContext<AssistantContextType | undefined>(undefined)

function safeGetLocalStorage(key: string): string | null {
    try {
        if (typeof window === 'undefined') return null
        return window.localStorage.getItem(key)
    } catch {
        return null
    }
}

function safeSetLocalStorage(key: string, value: string): void {
    try {
        if (typeof window === 'undefined') return
        window.localStorage.setItem(key, value)
    } catch {
        // ignore
    }
}

function isSameAssistant(a: Assistant | null, b: Assistant | null) {
    if (!a || !b) return false
    // compara campos clave (evita JSON.stringify pesado)
    return (
        a.id === b.id &&
        a.is_active === b.is_active &&
        (a as any).name === (b as any).name &&
        (a as any).description === (b as any).description
    )
}

export function AssistantProvider({ children }: { children: ReactNode }) {
    const [activeAssistant, _setActiveAssistant] = useState<Assistant | null>(null)
    const [assistants, setAssistants] = useState<Assistant[]>([])
    const [loading, setLoading] = useState<boolean>(true)

    const [isAssistantOpen, setIsAssistantOpen] = useState<boolean>(false)

    // Personality & Avatar (Persisted via localStorage)
    const [personality, _setPersonality] = useState<'analitico' | 'ejecutivo' | 'creativo'>(() => {
        const saved = safeGetLocalStorage('assistant_personality')
        return (saved as any) || 'ejecutivo'
    })

    const [avatarId, _setAvatarId] = useState<string>(() => {
        return safeGetLocalStorage('user_avatar_id') || '01'
    })

    const setPersonality = useCallback((p: 'analitico' | 'ejecutivo' | 'creativo') => {
        _setPersonality(p)
        safeSetLocalStorage('assistant_personality', p)
    }, [])

    const setAvatarId = useCallback((id: string) => {
        _setAvatarId(id)
        safeSetLocalStorage('user_avatar_id', id)
    }, [])

    // Evita “boot wipe” y restauraciones repetidas
    const restoredRef = useRef(false)

    // Ref para evitar closures obsoletos dentro de refresh()
    const activeRef = useRef<Assistant | null>(null)
    useEffect(() => {
        activeRef.current = activeAssistant
    }, [activeAssistant])

    const abortRef = useRef<AbortController | null>(null)

    const setActiveAssistant = useCallback((assistant: Assistant | null) => {
        _setActiveAssistant(assistant)
        // Persistimos SOLO si hay uno seleccionado (no borramos por null para evitar wipes)
        if (assistant?.id) safeSetLocalStorage(STORAGE_KEY, assistant.id)
    }, [])

    const selectAssistantById = useCallback(
        (assistantId: string | null) => {
            if (!assistantId) return
            const found = assistants.find((a) => a.id === assistantId) ?? null
            if (found) setActiveAssistant(found)
        },
        [assistants, setActiveAssistant]
    )

    const refreshAssistants = useCallback(async () => {
        // Cancela request anterior si existe
        abortRef.current?.abort()
        const controller = new AbortController()
        abortRef.current = controller

        setLoading(true)
        try {
            const response = await fetch('/api/assistants', {
                method: 'GET',
                cache: 'no-store',
                headers: {
                    Pragma: 'no-cache',
                    'Cache-Control': 'no-cache',
                    Accept: 'application/json',
                },
                signal: controller.signal,
            })

            const result: AssistantsApiResponse = await response
                .json()
                .catch(() => ({ error: 'Invalid JSON response from /api/assistants' } as any))

            if (!response.ok) {
                const msg =
                    'error' in result && result.error
                        ? result.error
                        : `Failed to load assistants (HTTP ${response.status})`
                throw new Error(msg)
            }

            const list = Array.isArray((result as any).data) ? ((result as any).data as Assistant[]) : []
            const activeOnly = list.filter((a) => a && a.is_active)

            setAssistants(activeOnly)

            // Mantener selección activa si sigue existiendo y está activa
            const current = activeRef.current
            if (current) {
                const fresh = activeOnly.find((a) => a.id === current.id) ?? null
                if (fresh && !isSameAssistant(fresh, current)) {
                    setActiveAssistant(fresh)
                }
                // Si ya no existe, caeremos al restore/default en el effect de restauración
            }
        } catch (err: any) {
            // Abort es normal al navegar / refrescar
            if (err?.name !== 'AbortError') {
                console.error('[AssistantContext] refreshAssistants error:', err?.message ?? err)
            }
            setAssistants([])
            // No tocamos activeAssistant aquí: evita “saltos” y bucles
        } finally {
            setLoading(false)
        }
    }, [setActiveAssistant])

    // Load initial assistants
    useEffect(() => {
        void refreshAssistants()
        return () => {
            abortRef.current?.abort()
        }
    }, [refreshAssistants])

    // Restore active assistant ONCE when assistants arrive
    useEffect(() => {
        if (restoredRef.current) return
        if (assistants.length === 0) return

        const savedId = safeGetLocalStorage(STORAGE_KEY)
        const found = savedId ? assistants.find((a) => a.id === savedId) ?? null : null

        setActiveAssistant(found ?? assistants[0] ?? null)
        restoredRef.current = true
    }, [assistants, setActiveAssistant])

    // UI control (para Header/Help)
    const openAssistant = useCallback(
        (assistantId?: string) => {
            if (assistantId) selectAssistantById(assistantId)
            setIsAssistantOpen(true)
        },
        [selectAssistantById]
    )

    const closeAssistant = useCallback(() => {
        setIsAssistantOpen(false)
    }, [])

    const value: AssistantContextType = useMemo(
        () => ({
            activeAssistant,
            setActiveAssistant,
            assistants,
            loading,
            refreshAssistants,
            selectAssistantById,
            isAssistantOpen,
            openAssistant,
            closeAssistant,
            personality,
            setPersonality,
            avatarId,
            setAvatarId
        }),
        [
            activeAssistant,
            setActiveAssistant,
            assistants,
            loading,
            refreshAssistants,
            selectAssistantById,
            isAssistantOpen,
            openAssistant,
            closeAssistant,
            personality,
            setPersonality,
            avatarId,
            setAvatarId
        ]
    )

    return <AssistantContext.Provider value={value}>{children}</AssistantContext.Provider>
}

export function useAssistant() {
    const context = useContext(AssistantContext)
    if (!context) {
        throw new Error('useAssistant must be used within an AssistantProvider')
    }
    return context
}
