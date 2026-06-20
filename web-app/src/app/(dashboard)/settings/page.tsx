'use client'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useEffect, useState } from 'react'
import { lyntraSupabase } from '@/lib/supabase'
import { useLanguage } from '@/contexts/LanguageContext'
import { useTheme } from 'next-themes'
import { useToast } from '@/contexts/ToastContext'

export default function SettingsPage() {
    const { theme, setTheme } = useTheme()
    const { language, setLanguage, t } = useLanguage()
    const { toast } = useToast()
    const [loading, setLoading] = useState(false)

    // We don't need to fetch preferences here anymore because LanguageContext handles it
    // But we can keep it if we want to verify DB state explicitly

    async function handleSave() {
        setLoading(true)
        try {
            // Update Context (which updates localStorage and DB)
            await setLanguage(language)

            // Verify
            const { data: auth } = await lyntraSupabase.auth.getUser()
            const supabaseUserId = auth.user?.id

            if (!supabaseUserId) {
                throw new Error('No active session found')
            }

            const { data } = await lyntraSupabase
                .from('eth_users')
                .select('preferred_language')
                .eq('supabase_user_id', supabaseUserId)
                .maybeSingle()

            if (data?.preferred_language === language) {
                toast(t.common.saved, 'success')
            } else {
                toast(t.auth.dbUpdateWarning, 'warning')
            }

        } catch (error: any) {
            console.error('Error saving preferences:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-medium">{t.settings.title}</h3>
                <p className="text-sm text-muted-foreground">
                    {t.settings.languageDesc}
                </p>
            </div>
            <div className="grid gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle>{t.settings.themeTitle}</CardTitle>
                        <CardDescription>
                            {t.settings.themeDesc}
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="theme">{t.settings.theme}</Label>
                            <Select value={theme} onValueChange={(val: any) => setTheme(val)}>
                                <SelectTrigger id="theme" className="w-[200px]">
                                    <SelectValue placeholder={t.settings.selectTheme} />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="light">{t.settings.light}</SelectItem>
                                    <SelectItem value="dark">{t.settings.dark}</SelectItem>
                                    <SelectItem value="system">{t.settings.system}</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>{t.settings.languageTitle}</CardTitle>
                        <CardDescription>
                            {t.settings.languageDesc}
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="language">{t.settings.language}</Label>
                            <Select value={language} onValueChange={(val: any) => setLanguage(val)}>
                                <SelectTrigger id="language" className="w-[200px]">
                                    <SelectValue placeholder={t.settings.selectLanguage} />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="en">English</SelectItem>
                                    <SelectItem value="es">Español</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <Button onClick={handleSave} disabled={loading}>
                            {loading ? t.common.loading : t.common.save}
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
