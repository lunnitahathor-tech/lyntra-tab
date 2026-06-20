'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { KeyRound, ArrowLeft, Loader2, Mail, CheckCircle2, ArrowRight } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authService } from '@/lib/auth-service';
import { useToast } from '@/contexts/ToastContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';

export default function ForgotPasswordPage() {
    const { toast } = useToast();
    const { language } = useLanguage();
    const router = useRouter();

    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const { success, error } = await authService.requestPasswordReset(email);

            if (success) {
                setSubmitted(true);
                toast(
                    language === 'es'
                        ? 'Protocolo activado. Si el correo existe, recibirás instrucciones.'
                        : 'Protocol activated. If the email exists, you will receive instructions.',
                    'success'
                );
            } else {
                toast(error || 'Error de sistema', 'error');
            }
        } catch (err: any) {
            toast(err.message, 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full max-w-[540px] mx-auto space-y-12 animate-in fade-in zoom-in duration-500 pb-32">
            
            {/* Header Estratégico (Match scale to Hero) */}
            <div className="text-center space-y-5">
                <div className="relative group inline-flex">
                    {/* Silver Metallic Container Style */}
                    <div className="relative h-20 w-20 bg-gradient-to-br from-[#E0E0E0] via-[#A0A0A0] to-[#707070] rounded-2xl flex items-center justify-center shadow-2xl border border-white/20">
                        <KeyRound className="text-black h-9 w-9 mb-1" />
                        <div className="absolute inset-0 bg-gradient-to-tr from-white/20 to-transparent rounded-2xl" />
                    </div>
                </div>
                <div className="space-y-2">
                    <h1 className="text-5xl font-black text-slate-800 dark:text-white italic tracking-tighter uppercase drop-shadow-2xl">
                        {language === 'es' ? 'Recuperar' : 'Recovery'}
                    </h1>
                    <p className="text-slate-500 dark:text-white/30 text-[9px] uppercase tracking-[0.4em] font-bold italic">
                        Protocolo de Restauración de Acceso
                    </p>
                </div>
            </div>

            {/* Card Refinado de Alta Fidelidad */}
            <div className="bg-white dark:bg-[#0C0816]/85 backdrop-blur-[40px] border border-slate-200 dark:border-white/5 rounded-[40px] p-10 md:p-16 shadow-sm dark:shadow-[0_0_100px_rgba(0,0,0,0.8)] relative overflow-hidden group">
                
                {!submitted ? (
                    <div className="relative z-10 w-full">
                        {/* Internal Flow Header */}
                        <div className="w-full mb-8 text-left">
                            <h3 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight">
                                {language === 'es' ? 'Validar Identidad' : 'Validate Identity'}
                            </h3>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-10">
                            <div className="space-y-6">
                                <div className="space-y-2.5">
                                    <Label className="text-[9px] text-slate-500 dark:text-white/40 font-black uppercase tracking-[0.25em] ml-1">
                                        {language === 'es' ? 'Email de Seguridad' : 'Security Email'}
                                    </Label>
                                    <Input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                        disabled={loading || submitted}
                                        className="w-full h-14 bg-white dark:bg-black/40 border border-slate-300 dark:border-white/10 rounded-xl px-5 text-[13px] font-medium text-white placeholder:text-slate-400 dark:placeholder:text-white/5 outline-none focus:ring-1 focus:ring-violet-500/30 transition-all shadow-inner"
                                        placeholder="nombre@empresa.com"
                                    />
                                </div>
                                <p className="text-[9px] text-slate-500 dark:text-white/20 italic tracking-wide ml-1">
                                    {language === 'es' 
                                        ? 'Se enviará un enlace de validación a su correo corporativo.'
                                        : 'A validation link will be sent to your corporate email.'
                                    }
                                </p>
                            </div>

                            <Button
                                type="submit"
                                disabled={loading || submitted || !email}
                                className="w-full h-14 bg-[#4C1D95] hover:bg-[#5B21B6] active:scale-[0.99] text-white rounded-xl font-black uppercase tracking-[0.2em] text-[12px] shadow-lg transition-all disabled:opacity-30"
                            >
                                {loading ? (
                                    <Loader2 className="h-5 w-5 animate-spin" />
                                ) : (
                                    language === 'es' ? 'Enviar Protocolo' : 'Send Protocol'
                                )}
                            </Button>

                            <div className="flex justify-center pt-2">
                                <Link
                                    href="/login"
                                    className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 dark:text-white/30 hover:text-white transition-all flex items-center gap-2 group"
                                >
                                    <ArrowRight className="h-3.5 w-3.5 rotate-180 group-hover:-translate-x-1 transition-transform" />
                                    {language === 'es' ? 'Volver al Terminal' : 'Back to Terminal'}
                                </Link>
                            </div>
                        </form>
                    </div>
                ) : (
                    <div className="py-6 text-center space-y-6 animate-in zoom-in duration-300 relative z-10 w-full">
                        <div className="flex justify-center">
                            <CheckCircle2 className="h-16 w-16 text-emerald-500 animate-pulse" />
                        </div>
                        <div className="space-y-2">
                            <h3 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight">
                                {language === 'es' ? 'Email Enviado' : 'Email Sent'}
                            </h3>
                            <p className="text-[11px] text-slate-500 dark:text-white/40 uppercase tracking-[0.2em] font-medium leading-relaxed">
                                {language === 'es' 
                                    ? 'Revise su bandeja de entrada para continuar con el protocolo.' 
                                    : 'Check your inbox to continue with the protocol.'}
                            </p>
                        </div>
                    </div>
                )}
                {/* Footer de Navegación */}
                <div className="mt-8 pt-8 border-t border-slate-200 dark:border-white/5">
                    <Link
                        href="/login"
                        className="flex items-center justify-center gap-2 text-[10px] text-slate-500 hover:text-indigo-400 font-black uppercase tracking-[0.2em] transition-colors"
                    >
                        <ArrowLeft className="h-3 w-3" />
                        {language === 'es' ? 'Volver al Inicio de Sesión' : 'Back to System Login'}
                    </Link>
                </div>
            </div>

            <p className="text-center text-[9px] text-slate-700 font-bold uppercase tracking-[0.5em]">
                Lyntra Recovery Terminal v16.1
            </p>
        </div>
    );
}