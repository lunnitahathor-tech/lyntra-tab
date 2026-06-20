'use client'

import { lyntraSupabase } from '@/lib/supabase'
import { passwordService } from '@/lib/password-service'

export type AuthUser = {
    id: string
    email: string
    full_name: string
    preferred_language: 'es' | 'en'
    security_level: number
}

export const authService = {
    /**
     * LYNTRAL AUTH ENGINE - LOGIN V2
     * Sincronizado con proxy.ts y lyntraSupabase RPC
     */
    async login(email: string, password: string): Promise<{ user: AuthUser | null; error: string | null }> {
        try {
            const { data, error } = await lyntraSupabase.rpc('login_user', {
                p_email: email.toLowerCase().trim(),
                p_password: password
            })

            if (error) {
                if (error.message?.includes('Could not find the function')) {
                    return { user: null, error: 'SYSTEM_MIGRATION_REQUIRED' }
                }
                return { user: null, error: 'SERVER_CONNECTION_ERROR' }
            }

            if (!data || !data.success) {
                // Devolvemos el código exacto para que el componente de Login maneje la traducción
                return { user: null, error: data?.error || 'AUTH_FAILED' }
            }

            const user: AuthUser = data.user

            // 1. Persistencia local para hidratación de UI inmediata
            localStorage.setItem('eth_auth_user', JSON.stringify(user))

            // 2. Token de Sesión (Llave Maestre)
            const sessionToken = `session_${user.id}_${crypto.randomUUID()}`
            localStorage.setItem('eth_auth_token', sessionToken)

            // 3. COOKIE CRÍTICA PARA PROXY.TS (SERVER-SIDE)
            // SameSite=Lax permite la redirección tras el login con éxito
            document.cookie = `eth_auth_token=${sessionToken}; path=/; max-age=86400; SameSite=Lax; Secure`

            return { user, error: null }
        } catch (error: any) {
            console.error('Critical Login Error:', error)
            return { user: null, error: 'CRITICAL_AUTH_FAILURE' }
        }
    },

    /**
     * LOGOUT SEGURO
     * Limpia el perímetro y redirige al portal de acceso
     */
    logout(): void {
        localStorage.removeItem('eth_auth_user')
        localStorage.removeItem('eth_auth_token')

        // Destrucción de la cookie (Importante: coincidir path)
        document.cookie = 'eth_auth_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax'

        // Redirección a la URL configurada en el proxy
        window.location.href = '/login'
    },

    /**
     * REVISIÓN DE ESTADO (CLIENT-SIDE)
     */
    getCurrentUser(): AuthUser | null {
        if (typeof window === 'undefined') return null

        const userStr = localStorage.getItem('eth_auth_user')
        const token = localStorage.getItem('eth_auth_token')

        if (!userStr || !token) return null

        try {
            return JSON.parse(userStr)
        } catch {
            this.logout() // Si el JSON está corrupto, limpiamos sesión
            return null
        }
    },

    isAuthenticated(): boolean {
        return !!this.getCurrentUser()
    },

    /**
     * Request a password reset email
     */
    async requestPasswordReset(email: string): Promise<{ success: boolean; error?: string }> {
        try {
            const response = await fetch('/api/auth/reset-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, action: 'request' })
            });
            return await response.json();
        } catch (error: any) {
            return { success: false, error: error.message };
        }
    },

    /**
     * Reset password with token
     */
    async resetPassword(token: string, newPassword: string): Promise<{ success: boolean; error?: string }> {
        try {
            const response = await fetch('/api/auth/reset-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ token, newPassword, action: 'reset' })
            });
            return await response.json();
        } catch (error: any) {
            return { success: false, error: error.message };
        }
    },

    /**
     * SET PASSWORD (CON TRACEABILITY)
     */
    async setPassword(userId: string, newPassword: string, changedBy?: string): Promise<{ success: boolean; error?: string }> {
        try {
            const validation = passwordService.validatePasswordStrength(newPassword)
            if (!validation.isValid) return { success: false, error: validation.error }

            const passwordHash = await passwordService.hashPassword(newPassword)

            // Registro en tabla de históricos (Audit Trail)
            const { error } = await lyntraSupabase
                .from('eth_user_passwords')
                .insert([{
                    user_id: userId,
                    password_hash: passwordHash,
                    is_active: true,
                    changed_by: changedBy || userId
                }])

            if (error) throw error

            return { success: true }
        } catch (error: any) {
            return { success: false, error: error.message }
        }
    }
}
