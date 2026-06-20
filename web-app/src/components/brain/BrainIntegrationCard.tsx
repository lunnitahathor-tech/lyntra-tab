"use client";

import React from 'react';
import {
    Zap,
    MessageSquare,
    Send,
    Mail,
    Globe,
    BarChart,
    AlertCircle,
    CheckCircle2,
    Clock,
    Settings2,
    Power
} from 'lucide-react';
import { cn } from "@/lib/utils";
import { BrainIntegration } from "@/lib/brain/contracts";

interface BrainIntegrationCardProps {
    integration: BrainIntegration;
    onToggle?: (id: string, active: boolean) => void;
    onConfigure?: (id: string) => void;
    className?: string;
}

const PROVIDER_ICONS: { [key: string]: any } = {
    whatsapp: MessageSquare,
    telegram: Send,
    email: Mail,
    slack: Zap,
    swift: Globe,
    reuters: BarChart,
    generic: Zap
};

export function BrainIntegrationCard({
    integration,
    onToggle,
    onConfigure,
    className
}: BrainIntegrationCardProps) {
    const providerKey = (integration.provider as any)?.toLowerCase() || 'generic';
    const Icon = PROVIDER_ICONS[providerKey] || PROVIDER_ICONS.generic;
    const isConnected = integration.status === 'connected';
    const isError = integration.status === 'error';
    const isSyncing = integration.status === 'syncing';

    const getStatusColor = () => {
        if (isConnected) return "text-emerald-400 bg-emerald-400/10 border-emerald-400/20";
        if (isError) return "text-red-400 bg-red-400/10 border-red-400/20";
        if (isSyncing) return "text-blue-400 bg-blue-400/10 border-blue-400/20";
        return "text-white/40 bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10";
    };

    return (
        <div className={cn(
            "group relative bg-white dark:bg-[#0A0A0B] border border-slate-200 dark:border-white/5 rounded-xl p-5 hover:border-[#C448FA]/30 transition-all duration-300 overflow-hidden",
            className
        )}>
            {/* Glossy Overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-[#C448FA]/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

            <div className="relative flex items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                    {/* Provider Icon */}
                    <div className={cn(
                        "h-12 w-12 rounded-xl flex items-center justify-center border transition-all duration-300",
                        isConnected ? "bg-[#C448FA]/10 border-[#C448FA]/20 text-[#C448FA] shadow-sm dark:shadow-[0_0_20px_rgba(196,72,250,0.1)]" : "bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 text-white/40"
                    )}>
                        <Icon className="h-6 w-6" />
                    </div>

                    <div className="space-y-1">
                        <h3 className="text-sm font-bold text-slate-800 dark:text-white group-hover:text-[#C448FA] transition-colors">
                            {integration.name}
                        </h3>
                        <p className="text-[11px] text-slate-500 dark:text-white/40 font-mono uppercase tracking-wider">
                            {integration.integration_type}
                        </p>
                    </div>
                </div>

                <div className={cn(
                    "px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5",
                    getStatusColor()
                )}>
                    {isSyncing && <Clock className="h-3 w-3 animate-spin" />}
                    {isConnected && <CheckCircle2 className="h-3 w-3" />}
                    {isError && <AlertCircle className="h-3 w-3" />}
                    {integration.status}
                </div>
            </div>

            {/* Stats / Info */}
            <div className="mt-8 grid grid-cols-2 gap-4">
                <div className="space-y-1">
                    <span className="text-[10px] text-slate-500 dark:text-white/20 uppercase tracking-tighter block">Last Sync</span>
                    <span className="text-[11px] text-slate-700 dark:text-white/60 font-mono">
                        {integration.last_sync_at ? new globalThis.Date(integration.last_sync_at).toLocaleDateString() : 'Never'}
                    </span>
                </div>
                <div className="space-y-1">
                    <span className="text-[10px] text-slate-500 dark:text-white/20 uppercase tracking-tighter block">Integration ID</span>
                    <span className="text-[11px] text-slate-700 dark:text-white/60 font-mono truncate block">
                        {(integration.id as any).slice(0, 8)}...
                    </span>
                </div>
            </div>

            {/* Error Message if any */}
            {isError && integration.last_error && (
                <div className="mt-4 p-2 bg-red-400/5 border border-red-400/10 rounded-lg text-[10px] text-red-400 font-mono italic">
                    {integration.last_error}
                </div>
            )}

            {/* Actions Area */}
            <div className="mt-6 pt-4 border-t border-slate-200 dark:border-white/5 flex items-center justify-between">
                <button
                    onClick={() => onConfigure?.(integration.id)}
                    className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-white/40 hover:text-white transition-colors"
                >
                    <Settings2 className="h-3.5 w-3.5" />
                    Configure
                </button>

                <button
                    onClick={() => onToggle?.(integration.id, !isConnected)}
                    className={cn(
                        "flex items-center gap-2 px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all",
                        isConnected
                            ? "text-red-400 hover:bg-red-400/10"
                            : "text-[#C448FA] hover:bg-[#C448FA]/10"
                    )}
                >
                    <Power className="h-3.5 w-3.5" />
                    {isConnected ? 'Disconnect' : 'Connect'}
                </button>
            </div>
        </div>
    );
}
