"use client";

import React from 'react';
import { LayoutDashboard, Clock, MessageSquare, Hash, ShieldAlert, Zap, Search, ChevronDown, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useBrainChannels } from '@/hooks/use-brain';

interface SidebarProps {
    companyId: string;
    selectedChannelId: string | null;
    onSelectChannel: (id: string) => void;
    className?: string;
    isMobile?: boolean;
}

export function BrainSidebar({ companyId, selectedChannelId, onSelectChannel, className, isMobile }: SidebarProps) {
    const { data: channels, loading, error, empty } = useBrainChannels(companyId);

    return (
        <div className={cn(
            "w-[260px] h-full flex flex-col border-r border-slate-200 dark:border-white/5 bg-white dark:bg-[#050505] shrink-0",
            isMobile && "w-full border-r-0",
            className
        )}>
            {/* Context Switcher header */}
            <div className="h-14 flex items-center justify-between px-4 border-b border-slate-200 dark:border-white/5 cursor-pointer hover:bg-slate-50 dark:bg-white/[0.02] transition-colors">
                <div className="flex items-center gap-3">
                    <div className="h-6 w-6 rounded-md bg-[#C448FA]/20 flex items-center justify-center border border-[#C448FA]/30 shadow-sm dark:shadow-[0_0_10px_rgba(196,72,250,0.2)]">
                        <Zap className="h-3.5 w-3.5 text-[#C448FA]" />
                    </div>
                    <div className="flex flex-col">
                        <span className="text-[11px] font-black uppercase tracking-widest text-slate-700 dark:text-white/90">Brain IA</span>
                        <span className="text-[9px] font-mono text-slate-500 dark:text-white/40">Global Context</span>
                    </div>
                </div>
                <ChevronDown className="h-3.5 w-3.5 text-slate-500 dark:text-white/30" />
            </div>

            <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar p-3 space-y-6">
                {/* Search / Command input */}
                <div className="relative group">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500 dark:text-white/20 group-hover:text-slate-700 dark:text-white/50 transition-colors" />
                    <input
                        type="text"
                        placeholder="Jump to..."
                        className="w-full h-8 bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-lg pl-9 pr-3 text-[10px] text-white placeholder:text-slate-500 dark:text-white/20 focus:outline-none focus:border-[#C448FA]/50 font-mono transition-all"
                    />
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center h-32 space-y-3">
                        <Loader2 className="h-5 w-5 animate-spin text-[#C448FA]" />
                        <span className="text-[10px] text-slate-500 dark:text-white/40 font-mono">Loading core matrix...</span>
                    </div>
                ) : error ? (
                    <div className="p-3 text-[10px] text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg">
                        Error syncing Brain: {(error as any).message}
                    </div>
                ) : empty ? (
                    <div className="text-[10px] text-slate-500 dark:text-white/40 text-center py-4">No categories configured.</div>
                ) : (
                    <div className="space-y-4">
                        <div className="space-y-1">
                            <h3 className="px-2 text-[9px] font-black text-slate-500 dark:text-white/20 uppercase tracking-[0.2em] mb-2">Workspace</h3>
                            <SidebarItem icon={LayoutDashboard} label="Dashboard" />
                            <SidebarItem icon={Clock} label="Recent Activity" />
                        </div>

                        <div className="space-y-1">
                            <h3 className="px-2 text-[9px] font-black text-slate-500 dark:text-white/20 uppercase tracking-[0.2em] mb-2">Channels & Direct</h3>
                            {((channels as any) || []).map((ch: any) => (
                                <SidebarItem
                                    key={ch.id}
                                    icon={ch.type === 'CHANNEL' ? Hash : ch.type === 'DIRECT' ? MessageSquare : ShieldAlert}
                                    label={ch.name}
                                    isEntity={ch.type === 'ENTITY_ROOM'}
                                    active={selectedChannelId === ch.id}
                                    onClick={() => onSelectChannel(ch.id)}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

function SidebarItem({ icon: Icon, label, active, badge, alert, isEntity, onClick }: any) {
    return (
        <button onClick={onClick} className={cn(
            "w-full flex items-center justify-between px-2 py-1.5 rounded-md transition-all group",
            active ? "bg-[#C448FA]/15 text-[#C448FA]" : "hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 text-white/60 hover:text-white"
        )}>
            <div className="flex items-center gap-2.5 overflow-hidden">
                <Icon className={cn(
                    "h-3.5 w-3.5 shrink-0 transition-colors",
                    active ? "text-[#C448FA]" : alert ? "text-red-400" : isEntity ? "text-amber-400" : "text-slate-500 dark:text-white/30 group-hover:text-slate-700 dark:text-white/60"
                )} />
                <span className={cn(
                    "text-[11px] truncate mt-0.5",
                    active ? "font-bold" : "font-medium",
                    isEntity && "font-mono text-[10px]"
                )}>{label}</span>
            </div>
            {badge && (
                <div className={cn(
                    "h-4 min-w-[16px] px-1 bg-[#C448FA]/20 rounded-full flex items-center justify-center text-[9px] font-black text-[#C448FA]",
                    alert && "bg-red-500/20 text-red-500"
                )}>
                    {badge}
                </div>
            )}
        </button>
    );
}
