"use client";

import React, { useState } from "react";
import { Search, PenSquare, Hash, Zap, ShieldAlert, Loader2, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import { useBrainThreads } from "@/hooks/use-brain";
import { markThreadAsRead } from "@/lib/brain/api";
import { BrainSearchBar } from "./BrainSearchBar";
import { BrainSearchPanel } from "./BrainSearchPanel";
import { useBrainSearch } from "@/hooks/use-brain-search";
import { BrainSearchResult } from "@/lib/brain/contracts";

interface ThreadListProps {
    companyId: string;
    selectedChannelId: string | null;
    selectedThreadId: string | null;
    onSelectThread: (id: string, messageId?: string) => void;
    refreshTrigger?: number;
    isMobile?: boolean;
}

export function BrainThreadList({ companyId, selectedChannelId, selectedThreadId, refreshTrigger = 0, onSelectThread, isMobile }: ThreadListProps) {
    const { data: threads, loading: threadsLoading, error: threadsError, empty: threadsEmpty } = useBrainThreads(companyId, selectedChannelId, refreshTrigger);

    // Advanced Search Hook
    const {
        query,
        setQuery,
        results,
        loading: searchLoading,
        tookMs
    } = useBrainSearch(companyId);

    const [isSearching, setIsSearching] = useState(false);

    const handleSelectThread = async (tId: string, messageId?: string) => {
        onSelectThread(tId, messageId);
        setIsSearching(false);
        setQuery("");
        try {
            await markThreadAsRead(tId, "cfo@acme.com", undefined); // mock user
        } catch (e: any) {
            (globalThis as any).console.error("markThreadAsRead failed", e);
        }
    };

    const handleSearchResultSelect = (result: BrainSearchResult) => {
        if ((result.navigation as any).thread_id) {
            onSelectThread((result.navigation as any).thread_id, (result.navigation as any).message_id);
            setIsSearching(false);
            setQuery("");
        }
    };

    return (
        <div className={cn(
            "h-full flex flex-col border-r border-slate-200 dark:border-white/5 bg-white dark:bg-[#050505] shrink-0",
            isMobile ? "w-full border-r-0" : "w-[320px]"
        )}>
            {/* Header */}
            <div className="h-14 flex items-center justify-between px-4 border-b border-slate-200 dark:border-white/5 shrink-0">
                <h2 className="text-sm font-bold text-slate-700 dark:text-white/90">
                    {isSearching ? 'Búsqueda Avanzada' : (selectedChannelId === 'channels' ? 'Canales' : selectedChannelId === 'direct' ? 'Mensajes Directos' : 'Conversaciones')}
                </h2>
                <div className="flex items-center gap-1">
                    <button
                        onClick={() => setIsSearching(!isSearching)}
                        className={cn(
                            "h-7 w-7 rounded-md flex items-center justify-center transition-colors",
                            isSearching ? "bg-purple-500/20 text-purple-400" : "hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 text-white/60"
                        )}
                        title="Cambiar a búsqueda"
                    >
                        <Search className="h-4 w-4" />
                    </button>
                    {!isSearching && (
                        <button className="h-7 w-7 rounded-md hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 flex items-center justify-center transition-colors">
                            <PenSquare className="h-4 w-4 text-slate-700 dark:text-white/60" />
                        </button>
                    )}
                </div>
            </div>

            {/* Search Bar Area */}
            <div className="p-3 border-b border-slate-200 dark:border-white/5 shrink-0">
                <BrainSearchBar
                    query={query}
                    onQueryChange={(q) => {
                        setQuery(q);
                        if (q && !isSearching) setIsSearching(true);
                    }}
                    loading={searchLoading}
                    onToggleFilters={() => { }}
                    showFilters={false}
                />
            </div>

            {/* List / Results */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar p-1 space-y-1">
                {isSearching && ((((query as any) || "").length > 0) || (((results as any) || []).length > 0)) ? (
                    <div className="flex flex-col h-full animate-in fade-in slide-in-from-top-1 duration-300">
                        {tookMs > 0 && (
                            <div className="px-3 py-1 text-[10px] text-slate-500 font-mono">
                                {((results as any) || []).length} resultados en {tookMs}ms
                            </div>
                        )}
                        <BrainSearchPanel
                            results={results}
                            query={query}
                            loading={searchLoading}
                            onSelect={handleSearchResultSelect}
                        />
                    </div>
                ) : (
                    <>
                        {threadsLoading ? (
                            <div className="flex flex-col items-stretch p-4 space-y-3">
                                {([1, 2, 3, 4] as any).map((i: any) => (
                                    <div key={i} className="h-12 w-full bg-slate-100 dark:bg-white/5 rounded-lg animate-pulse" />
                                ))}
                            </div>
                        ) : threadsError ? (
                            <div className="p-4 text-xs text-red-400 text-center">Error cargando hilos: {(threadsError as any).message}</div>
                        ) : threadsEmpty ? (
                            <div className="p-6 flex flex-col items-center justify-center text-center opacity-50">
                                <MessageSquare className="h-8 w-8 text-slate-500 dark:text-white/40 mb-3" />
                                <p className="text-xs text-slate-700 dark:text-white/60">No hay elementos en esta vista.</p>
                            </div>
                        ) : (
                            ((threads as any) || []).map((t: any) => (
                                <ThreadRow
                                    key={t.id}
                                    title={t.title || 'Conversación'}
                                    preview={t.description || '...'}
                                    time={new (globalThis as any).Date(t.last_message_at || t.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    active={selectedThreadId === t.id}
                                    isChannel={t.thread_type === 'CHANNEL'}
                                    isAI={t.thread_type === 'AI_SESSION'}
                                    isEntity={t.thread_type === 'ENTITY_ROOM'}
                                    unreadCount={(t as any).unread ? 'NEW' : null}
                                    onClick={() => handleSelectThread(t.id)}
                                    isMobile={isMobile}
                                />
                            ))
                        )}
                    </>
                )}
            </div>
        </div>
    );
}

function ThreadRow({ title, preview, time, active, isChannel, isAI, isEntity, unreadCount, onClick, isMobile }: any) {
    return (
        <button onClick={onClick} className={cn(
            "w-full flex items-start gap-3 rounded-lg transition-all text-left group",
            isMobile ? "p-3.5" : "p-2.5",
            active ? "bg-[#C448FA]/15 border border-[#C448FA]/20" : "hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 border border-transparent"
        )}>
            {isChannel ? (
                <div className="h-9 w-9 shrink-0 flex items-center justify-center rounded-lg bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-white/40">
                    <Hash className="h-4 w-4" />
                </div>
            ) : isAI ? (
                <div className="h-9 w-9 shrink-0 flex items-center justify-center rounded-lg bg-[#C448FA]/20 text-[#C448FA] border border-[#C448FA]/30 shadow-sm dark:shadow-[0_0_10px_rgba(196,72,250,0.2)]">
                    <Zap className="h-4 w-4" />
                </div>
            ) : isEntity ? (
                <div className="h-9 w-9 shrink-0 flex items-center justify-center rounded-lg bg-amber-500/20 text-amber-500 border border-amber-500/30">
                    <ShieldAlert className="h-4 w-4" />
                </div>
            ) : (
                <div className="h-9 w-9 shrink-0 flex items-center justify-center rounded-lg bg-gradient-to-br from-[#00C2FF] to-[#0A84FF] text-slate-800 dark:text-white font-bold text-xs shadow-lg">
                    {(title as any).charAt(0).toUpperCase()}
                </div>
            )}

            <div className="flex-1 min-w-0 flex flex-col justify-center h-full">
                <div className="flex justify-between items-center mb-0.5">
                    <span className={cn(
                        "text-xs truncate",
                        active ? "font-bold text-[#C448FA]" : "font-semibold text-slate-700 dark:text-white/90"
                    )}>{title}</span>
                    <span className={cn("text-[9px] whitespace-nowrap ml-2", unreadCount ? "text-[#C448FA] font-bold" : "text-slate-500 dark:text-white/40")}>
                        {time}
                    </span>
                </div>
                <div className="flex justify-between items-center text-[10px] text-slate-500 dark:text-white/40 gap-2">
                    <span className={cn("truncate", unreadCount && "text-slate-700 dark:text-white/80 font-medium")}>{preview}</span>
                    {unreadCount && (
                        <span className="h-4 min-w-[16px] px-1 bg-[#C448FA] rounded-full flex items-center justify-center text-[9px] font-black text-white shrink-0">
                            {unreadCount}
                        </span>
                    )}
                </div>
            </div>
        </button>
    );
}
