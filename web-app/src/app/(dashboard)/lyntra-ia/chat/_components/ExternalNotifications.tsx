"use client";

import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
    MessageCircle,
    Send,
    Smartphone,
    BellRing,
    ShieldCheck,
    CheckCircle2,
    ArrowRight,
    FileText,
    Activity
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

export function ExternalNotifications() {
    const [channels, setChannels] = useState({
        whatsapp: { enabled: false, phone: "+34 600 000 000", verified: false },
        telegram: { enabled: false, username: "@lyntra_alerts", verified: false }
    });

    const toggleChannel = (channel: 'whatsapp' | 'telegram') => {
        setChannels(prev => ({
            ...prev,
            [channel]: { ...prev[channel], enabled: !prev[channel].enabled }
        }));

        if (!channels[channel].enabled) {
            toast.success(`Canal de alertas en ${channel} activado.`);
        }
    };

    const verifyChannel = (channel: 'whatsapp' | 'telegram') => {
        setChannels(prev => ({
            ...prev,
            [channel]: { ...prev[channel], verified: true }
        }));
        toast.info(`Código de verificación enviado a su dispositivo.`);
    };

    return (
        <Card className="p-8 bg-white dark:bg-black/40 border-slate-200 dark:border-white/5 backdrop-blur-md rounded-[2.5rem] space-y-6">
            <div className="flex items-center gap-3">
                <Activity size={20} className="text-[#3B82F6]" />
                <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-widest">Entrega de Alertas</h3>
            </div>

            <p className="text-[10px] text-slate-500 dark:text-white/30 font-bold uppercase leading-relaxed">
                Configure el envío de notificaciones críticas fuera de la plataforma para movilidad operativa.
            </p>

            <div className="space-y-4">
                {/* Daily Report Toggle */}
                <div className="p-4 rounded-2xl bg-[#3B82F6]/5 border border-[#3B82F6]/10 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <FileText size={16} className="text-[#3B82F6]" />
                        <span className="text-[9px] font-black text-slate-800 dark:text-white uppercase tracking-widest">Executive Daily Snapshot</span>
                    </div>
                    <div className="w-8 h-4 bg-[#3B82F6]/20 rounded-full flex items-center px-1 cursor-pointer">
                        <div className="w-2 h-2 bg-[#3B82F6] rounded-full shadow-sm shadow-[#3B82F6]/30" />
                    </div>
                </div>

                {/* WhatsApp Channel */}
                <div className={cn(
                    "p-5 rounded-3xl border transition-all cursor-pointer",
                    channels.whatsapp.enabled ? "bg-white dark:bg-white/[0.04] border-[#25D366]/30" : "bg-slate-50 dark:bg-white/[0.01] border-slate-200 dark:border-white/5 opacity-50"
                )} onClick={() => toggleChannel('whatsapp')}>
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <MessageCircle size={18} className={channels.whatsapp.enabled ? "text-[#25D366]" : "text-white/20"} />
                            <span className="text-[10px] font-black text-slate-800 dark:text-white uppercase">WhatsApp Delivery</span>
                        </div>
                        {channels.whatsapp.verified && <CheckCircle2 size={14} className="text-[#25D366]" />}
                    </div>
                </div>

                {/* Telegram Channel */}
                <div className={cn(
                    "p-5 rounded-3xl border transition-all cursor-pointer",
                    channels.telegram.enabled ? "bg-white dark:bg-white/[0.04] border-[#0088CC]/30" : "bg-slate-50 dark:bg-white/[0.01] border-slate-200 dark:border-white/5 opacity-50"
                )} onClick={() => toggleChannel('telegram')}>
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <Send size={18} className={channels.telegram.enabled ? "text-[#0088CC]" : "text-white/20"} />
                            <span className="text-[10px] font-black text-slate-800 dark:text-white uppercase">Telegram Pipeline</span>
                        </div>
                        {channels.telegram.verified && <CheckCircle2 size={14} className="text-[#0088CC]" />}
                    </div>
                </div>
            </div>

            {/* Verification Button if enabled but not verified */}
            {((channels.whatsapp.enabled && !channels.whatsapp.verified) || (channels.telegram.enabled && !channels.telegram.verified)) && (
                <Button
                    variant="outline"
                    className="w-full h-11 border-[#3B82F6]/20 text-[#3B82F6] font-black text-[10px] uppercase rounded-xl hover:bg-[#3B82F6]/5 bg-transparent"
                    onClick={(e) => {
                        e.stopPropagation();
                        verifyChannel(channels.whatsapp.enabled ? 'whatsapp' : 'telegram');
                    }}
                >
                    Activar Sincronización <ArrowRight size={14} className="ml-2" />
                </Button>
            )}

            <div className="flex items-center gap-2 pt-2 opacity-50">
                <ShieldCheck size={12} className="text-slate-500 dark:text-white/20" />
                <span className="text-[8px] font-black text-slate-500 dark:text-white/20 uppercase tracking-[0.2em]">Trazabilidad Auditada</span>
            </div>
        </Card>
    );
}
