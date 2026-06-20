"use client";

import React, { useState, useEffect } from "react";
import { QrCode, Smartphone, CheckCircle2, ShieldCheck, Loader2, X, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export function TelegramQrConnector({ onOpenChange }: { onOpenChange: (open: boolean) => void }) {
    const [status, setStatus] = useState<'generating' | 'ready' | 'scanning' | 'connected'>('generating');
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        if (status === 'generating') {
            const timer = setTimeout(() => setStatus('ready'), 2000);
            return () => clearTimeout(timer);
        }
        if (status === 'scanning') {
            const timer = setTimeout(() => {
                setStatus('connected');
                toast.success("Sesión de Telegram vinculada correctamente");
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [status]);

    return (
        <div className="flex flex-col items-center justify-center p-8 space-y-8 animate-in fade-in zoom-in duration-500 text-center">
            <div className="space-y-2">
                <h3 className="text-xl font-black uppercase tracking-[0.2em] text-slate-800 dark:text-white">Vincular Sesión de Usuario</h3>
                <p className="text-[10px] font-bold text-slate-500 dark:text-white/40 uppercase tracking-widest leading-relaxed max-w-[300px] mx-auto">
                    Escanea el código QR desde tu aplicación de Telegram para habilitar el canal seguro de SRE.
                </p>
            </div>

            <div className="relative group">
                <div className={cn(
                    "w-64 h-64 rounded-[2.5rem] bg-white p-6 border-[8px] border-slate-200 dark:border-white/5 shadow-2xl transition-all duration-700 overflow-hidden flex items-center justify-center",
                    status === 'connected' ? "border-emerald-500/50 bg-emerald-500/5" : "bg-white"
                )}>
                    {status === 'generating' && (
                        <div className="flex flex-col items-center gap-4">
                            <Loader2 className="h-10 w-10 text-slate-200 animate-spin" />
                            <span className="text-[10px] font-black text-slate-500 dark:text-white/70 uppercase tracking-widest">Generando Token...</span>
                        </div>
                    )}

                    {status === 'ready' && (
                        <div className="relative cursor-pointer group/qr" onClick={() => setStatus('scanning')}>
                            <QrCode size={180} className="text-slate-900 group-hover:scale-105 transition-transform duration-500" />
                            <div className="absolute inset-0 bg-white dark:bg-black/0 group-hover:bg-black/5 flex items-center justify-center transition-all opacity-0 group-hover:opacity-100">
                                <span className="text-[9px] font-black uppercase text-slate-800 bg-white/90 px-3 py-1.5 rounded-full shadow-lg">Simular Escaneo</span>
                            </div>
                        </div>
                    )}

                    {status === 'scanning' && (
                        <div className="flex flex-col items-center gap-6">
                            <div className="relative">
                                <QrCode size={180} className="text-slate-200 opacity-20" />
                                <div className="absolute inset-0 flex items-center justify-center">
                                    < Smartphone className="h-16 w-16 text-[#00ECFF] animate-bounce" />
                                </div>
                            </div>
                            <span className="text-[10px] font-black text-slate-500 dark:text-white/70 uppercase tracking-widest animate-pulse">Autenticando Sesión...</span>
                        </div>
                    )}

                    {status === 'connected' && (
                        <div className="flex flex-col items-center gap-6 animate-in zoom-in duration-700">
                            <div className="w-24 h-24 rounded-full bg-emerald-500/20 flex items-center justify-center border-4 border-emerald-500/30">
                                <CheckCircle2 size={48} className="text-emerald-500" />
                            </div>
                            <div className="space-y-1">
                                <span className="block text-[11px] font-black text-emerald-500 uppercase tracking-[0.3em]">Conectado</span>
                                <span className="block text-[9px] font-bold text-slate-500 dark:text-white/40 uppercase tracking-widest">@eliza_v_trejo</span>
                            </div>
                        </div>
                    )}
                </div>

                {/* Scan Overlay Effect */}
                {status === 'ready' && (
                    <div className="absolute top-0 left-0 w-full h-1.5 bg-white dark:bg-[#00ECFF] shadow-sm dark:shadow-[0_0_20px_rgba(0,236,255,0.8)] animate-scanner-line pointer-events-none" />
                )}
            </div>

            <div className="flex flex-col items-center gap-6 w-full max-w-[340px]">
                <div className="grid grid-cols-2 gap-3 w-full">
                    <div className="p-4 bg-slate-100 dark:bg-white/5 rounded-2xl border border-slate-300 dark:border-white/10 flex flex-col items-center gap-2">
                        <ShieldCheck size={16} className="text-emerald-500" />
                        <span className="text-[8px] font-black text-slate-500 dark:text-white/40 uppercase tracking-widest">Cifrado E2E</span>
                    </div>
                    <div className="p-4 bg-slate-100 dark:bg-white/5 rounded-2xl border border-slate-300 dark:border-white/10 flex flex-col items-center gap-2">
                        <Smartphone size={16} className="text-sky-500" />
                        <span className="text-[8px] font-black text-slate-500 dark:text-white/40 uppercase tracking-widest">Sesión Móvil</span>
                    </div>
                </div>

                {status === 'connected' ? (
                    <Button 
                        onClick={() => onOpenChange(false)}
                        className="w-full h-14 bg-emerald-600 hover:bg-emerald-500 text-white font-black uppercase text-xs rounded-2xl shadow-2xl shadow-emerald-900/40 transition-all"
                    >
                        Completar Vinculación
                    </Button>
                ) : (
                    <Button 
                        variant="ghost" 
                        onClick={() => setStatus('generating')}
                        className="text-[10px] font-black text-slate-500 dark:text-white/30 uppercase tracking-[0.3em] hover:text-white"
                    >
                        <RefreshCw size={12} className="mr-2" /> Regenerar QR
                    </Button>
                )}
            </div>
        </div>
    );
}
