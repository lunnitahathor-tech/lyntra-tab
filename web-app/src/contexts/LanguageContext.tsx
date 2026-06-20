'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'
import { translations, Language } from '@/lib/translations'
import { createClient } from '@/lib/supabase/client'

type LanguageContextType = {
    language: Language
    t: typeof translations['en']
    setLanguage: (lang: Language) => void
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export function LanguageProvider({ children }: { children: React.ReactNode }) {
    const [language, setLanguageState] = useState<Language>(() => {
        if (typeof window === 'undefined') return 'es'
        return (localStorage.getItem('eth_language') as Language) || 'es'
    })

    useEffect(() => {
        const supabase = createClient()

        const syncWithDb = async () => {
            const { data: auth } = await supabase.auth.getUser()
            const supabaseUserId = auth.user?.id

            if (!supabaseUserId) return

            const { data } = await supabase
                .from('eth_users')
                .select('preferred_language')
                .eq('supabase_user_id', supabaseUserId)
                .maybeSingle()

            if (data && data.preferred_language) {
                setLanguageState(data.preferred_language as Language)
                localStorage.setItem('eth_language', data.preferred_language)
            }
        }

        syncWithDb()
    }, [])

    const setLanguage = async (lang: Language) => {
        const supabase = createClient()

        setLanguageState(lang)
        localStorage.setItem('eth_language', lang)

        const { data: auth } = await supabase.auth.getUser()
        const supabaseUserId = auth.user?.id

        if (!supabaseUserId) return

        await supabase
            .from('eth_users')
            .update({
                preferred_language: lang,
                updated_at: new Date().toISOString(),
            })
            .eq('supabase_user_id', supabaseUserId)
    }

    return (
        <LanguageContext.Provider value={{ language, t: translations[language], setLanguage }}>
            {children}
        </LanguageContext.Provider>
    )
}

export function useLanguage() {
    const context = useContext(LanguageContext)
    if (context === undefined) {
        throw new Error('useLanguage must be used within a LanguageProvider')
    }
    return context
}
