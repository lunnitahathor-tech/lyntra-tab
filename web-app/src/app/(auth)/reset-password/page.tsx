'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { ShieldCheck, Lock, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { authService } from '@/lib/auth-service'
import { useToast } from '@/contexts/ToastContext'
import { useLanguage } from '@/contexts/LanguageContext'
import { cn } from "@/lib/utils"

function ResetPasswordContent() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const { toast } = useToast()
    const { language } = useLanguage()

    const token = searchParams.get('token')

    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        if (!token) {
            toast(language === 'es' ? 'Acceso denegado: Token de seguridad ausente' : 'Access Denied: Missing Security Token', 'error')
            router.push('/login')
        }
    }, [token, router, language, toast])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (password !== confirmPassword) {
            toast(language === 'es' ? 'Las llaves no coinciden' : 'Keys do not match', 'error')
            return
        }

        setLoading(true)

        try {
            const { success, error } = await authService.resetPassword(token!, password)

            if (success) {
                toast(
                    language === 'es'
                        ? 'Protocolo completado: Contraseña actualizada'
                        : 'Protocol Complete: Password Updated',
                    'success'
                )
                router.push('/login')
            } else {
                toast(error || 'Error de validación', 'error')
            }
        } catch (err: any) {
            toast(err.message, 'error')
        } finally {
            setLoading(false)
        }
    }

    if (!token) return null
    return (
        <div className="w-full max-w-[540px] mx-auto space-y-12 animate-in fade-in zoom-in duration-500 pb-32">
            
            {/* Header Estratégico (Match Hero Scale) */}
            <div className="text-center space-y-5">
                <div className="relative group inline-flex">
                    {/* Silver Metallic Container Style */}
                    <div className="relative h-20 w-20 bg-gradient-to-br from-[#E0E0E0] via-[#A0A0A0] to-[#707070] rounded-2xl flex items-center justify-center shadow-2xl border border-white/20">
                        <ShieldCheck className="text-black h-10 w-10 mb-1" />
                        <div className="absolute inset-0 bg-gradient-to-tr from-white/20 to-transparent rounded-2xl" />
                    </div>
                </div>
                <div className="space-y-2">
                    <h1 className="text-5xl font-black text-slate-800 dark:text-white italic tracking-tighter uppercase drop-shadow-2xl">
                        {language === 'es' ? 'Nueva Clave' : 'New Access Key'}
                    </h1>
                    <p className="text-slate-500 dark:text-white/30 text-[9px] uppercase tracking-[0.4em] font-bold italic">
                        Actualización de Credenciales Nivel 1
                    </p>
                </div>
            </div>

            {/* Card Refinado de Alta Fidelidad */}
            <div className="bg-white dark:bg-[#0C0816]/85 backdrop-blur-[40px] border border-slate-200 dark:border-white/5 rounded-[40px] p-10 md:p-16 shadow-sm dark:shadow-[0_0_100px_rgba(0,0,0,0.8)] relative overflow-hidden">
                
                <div className="relative z-10 w-full mb-8 text-left">
                    <h3 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight">
                        {language === 'es' ? 'Actualizar Acceso' : 'Update Access'}
                    </h3>
                </div>

                <form onSubmit={handleSubmit} className="space-y-10 relative z-10">
                    <div className="space-y-8">
                        <div className="space-y-3 group">
                            <Label className="text-[9px] text-slate-500 dark:text-white/40 font-black uppercase tracking-[0.25em] ml-1">
                                {language === 'es' ? 'Nueva Contraseña' : 'New Password'}
                            </Label>
                            <div className="relative group">
                                <Lock className="absolute left-6 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 dark:text-white/20 group-focus-within:text-violet-400 transition-colors" />
                                <Input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    disabled={loading}
                                    className="w-full h-14 bg-white dark:bg-black/40 border border-slate-300 dark:border-white/10 rounded-xl pl-14 pr-6 text-[13px] font-medium text-white placeholder:text-slate-400 dark:placeholder:text-white/5 outline-none focus:ring-1 focus:ring-violet-500/30 transition-all shadow-inner"
                                    placeholder="••••••••"
                                />
                            </div>
                        </div>

                        <div className="space-y-3 group">
                            <Label className="text-[9px] text-slate-500 dark:text-white/40 font-black uppercase tracking-[0.25em] ml-1">
                                {language === 'es' ? 'Confirmar Identidad' : 'Confirm Identity'}
                            </Label>
                            <div className="relative group">
                                <Lock className="absolute left-6 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 dark:text-white/20 group-focus-within:text-violet-400 transition-colors" />
                                <Input
                                    type="password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    required
                                    disabled={loading}
                                    className={cn(
                                        "w-full h-14 bg-white dark:bg-black/40 border border-slate-300 dark:border-white/10 rounded-xl pl-14 pr-6 text-[13px] font-medium text-white placeholder:text-slate-400 dark:placeholder:text-white/5 outline-none focus:ring-1 transition-all shadow-inner",
                                        confirmPassword && password !== confirmPassword ? "border-red-500/30 focus:ring-red-500/10" : "focus:ring-violet-500/30"
                                    )}
                                    placeholder="••••••••"
                                />
                            </div>
                            {confirmPassword && password !== confirmPassword && (
                                <p className="text-[9px] text-red-400/80 font-bold uppercase tracking-tight ml-1 animate-pulse">
                                    {language === 'es' ? 'Las contraseñas no coinciden' : 'Passwords do not match'}
                                </p>
                            )}
                        </div>
                    </div>

                    <Button
                        type="submit"
                        disabled={loading || !password || password !== confirmPassword}
                        className="w-full h-14 bg-[#4C1D95] hover:bg-[#5B21B6] active:scale-[0.99] text-white rounded-xl font-black uppercase tracking-[0.2em] text-[12px] shadow-lg transition-all disabled:opacity-30 border border-slate-200 dark:border-white/5"
                    >
                        {loading ? (
                            <Loader2 className="h-5 w-5 animate-spin" />
                        ) : (
                            language === 'es' ? 'Validar y Actualizar' : 'Validate and Update'
                        )}
                    </Button>
                </form>
            </div>

            <p className="text-center text-[9px] text-slate-500 dark:text-white/10 font-bold uppercase tracking-[0.5em] italic">
                Lyntra Security Restricted Access Terminal
            </p>
        </div>
    )
}

// Envuelvo en Suspense porque useSearchParams lo requiere en Next.js 15
export default function ResetPasswordPage() {
    return (
        <Suspense fallback={
            <div className="flex items-center justify-center">
                <Loader2 className="h-10 w-10 animate-spin text-indigo-500" />
            </div>
        }>
            <ResetPasswordContent />
        </Suspense>
    )
}