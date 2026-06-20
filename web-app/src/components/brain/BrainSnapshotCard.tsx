"use client";

import React from 'react';
import {
    Zap,
    MessageSquare,
    Send,
    Mail,
    Globe,
    BarChart,
    ArrowRight,
    ExternalLink,
    Clock,
    FileText
} from 'lucide-react';
import { cn } from "@/lib/utils";
import { BrainSnapshot } from "@/lib/brain/contracts";

interface BrainSnapshotCardProps {
    snapshot: BrainSnapshot;
    className?: string;
    onDetail?: (id: string) => void;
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

export function BrainSnapshotCard({
    snapshot,
    className,
    onDetail
}: BrainSnapshotCardProps) {
    const Icon = PROVIDER_ICONS[(snapshot.provider as any)?.toLowerCase() || 'generic'] || PROVIDER_ICONS.generic;

    return (
        <div className={cn(
            "bg-gradient-to-br from-[#121214] to-[#0A0A0B] border border-slate-200 dark:border-white/5 rounded-2xl overflow-hidden hover:border-[#C448FA]/40 transition-all duration-300",
            className
        )}>
            <div className="px-5 py-4 flex items-center justify-between border-b border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-white/[0.02]">
                <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-lg bg-[#C448FA]/10 border border-[#C448FA]/20 flex items-center justify-center text-[#C448FA]">
                        <Icon className="h-4 w-4" />
                    </div>
                    <div className="space-y-0.5">
                        <span className="text-[10px] text-[#C448FA] font-bold uppercase tracking-widest block">
                            {snapshot.snapshot_type || 'Operational Signal'}
                        </span>
                        <span className="text-xs text-slate-700 dark:text-white/60 font-medium">
                            {snapshot.provider || 'External Source'}
                        </span>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <span className="text-[10px] text-slate-500 dark:text-white/20 font-mono">
                        {new globalThis.Date(snapshot.received_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <div className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse shadow-sm dark:shadow-[0_0_8px_rgba(52,211,153,0.4)]" />
                </div>
            </div>

            {/* Body: Title & Summary */}
            <div className="p-5 space-y-3">
                <h4 className="text-sm font-bold text-slate-800 dark:text-white group-hover:text-[#C448FA] transition-colors leading-snug">
                    {snapshot.title}
                </h4>

                {snapshot.summary && (
                    <p className="text-[11px] text-slate-500 dark:text-white/40 leading-relaxed italic">
                        "{snapshot.summary}"
                    </p>
                )}

                <div className="mt-4 p-3 bg-white/[0.03] border border-slate-200 dark:border-white/5 rounded-xl space-y-2">
                    {Object.entries((snapshot.payload_normalized as any) || {}).slice(0, 3).map(([key, val]: [string, any]) => (
                        <div key={key} className="flex items-center justify-between gap-4">
                            <span className="text-[9px] text-slate-500 dark:text-white/20 uppercase font-bold tracking-tighter truncate shrink-0">
                                {key.replace(/_/g, ' ')}
                            </span>
                            <span className="text-[10px] text-slate-700 dark:text-white/60 font-mono truncate text-right">
                                {typeof val === 'object' ? JSON.stringify(val).slice(0, 20) + '...' : String(val)}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Footer: Actions */}
            <div className="px-5 py-3 border-t border-slate-200 dark:border-white/5 flex items-center justify-between bg-white/[0.01]">
                <div className="flex items-center gap-3">
                    <button className="text-[10px] text-slate-500 dark:text-white/40 hover:text-white flex items-center gap-1 transition-colors">
                        <FileText className="h-3 w-3" />
                        Raw JSON
                    </button>
                    <button className="text-[10px] text-slate-500 dark:text-white/40 hover:text-white flex items-center gap-1 transition-colors">
                        <ArrowRight className="h-3 w-3" />
                        Audit Log
                    </button>
                </div>

                <button
                    onClick={() => onDetail?.(snapshot.id)}
                    className="h-7 px-3 rounded-lg bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:bg-white/10 text-[10px] font-bold text-slate-800 dark:text-white flex items-center gap-2 transition-all border border-slate-200 dark:border-white/5"
                >
                    Expand
                    <ExternalLink className="h-3 w-3 text-[#C448FA]" />
                </button>
            </div>
        </div>
    );
}
