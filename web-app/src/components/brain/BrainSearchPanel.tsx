"use client";

import React from "react";
import { MessageSquare, FileText, Activity, User, ChevronRight, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { BrainSearchResult, BrainSearchResultType } from "@/lib/brain/contracts";

interface BrainSearchPanelProps {
    results: BrainSearchResult[];
    loading?: boolean;
    query: string;
    onSelect: (result: BrainSearchResult) => void;
    className?: string;
    isMobile?: boolean;
}

export function BrainSearchPanel({
    results,
    loading,
    query,
    onSelect,
    className,
    isMobile
}: BrainSearchPanelProps) {
    if (loading && (results as any).length === 0) {
        return (
            <div className={cn("flex flex-col items-center justify-center p-12 text-slate-500", className)}>
                <Activity className="h-8 w-8 animate-pulse mb-3 opacity-20" />
                <p className="text-sm font-medium animate-pulse">Buscando en Brain...</p>
            </div>
        );
    }

    if (!query && (results as any).length === 0) {
        return (
            <div className={cn("p-12 text-center text-slate-500", className)}>
                <p className="text-sm">Escribe al menos 2 caracteres para buscar en mensajes, archivos y señales.</p>
            </div>
        );
    }

    if ((query as string) && results.length === 0 && !loading) {
        return (
            <div className={cn("p-12 text-center text-slate-500", className)}>
                <p className="text-sm">No se encontraron resultados para "{query}"</p>
            </div>
        );
    }

    return (
        <div className={cn(
            "flex flex-col gap-1 overflow-y-auto custom-scrollbar p-2",
            isMobile ? "max-h-full" : "max-h-[60vh]",
            className
        )}>
            {results.map((result) => (
                <button
                    key={`${result.type}-${result.id}`}
                    onClick={() => onSelect(result)}
                    className={cn(
                        "group flex items-start gap-3 p-3 rounded-lg text-left",
                        "hover:bg-slate-800/80 transition-all duration-200 border border-transparent hover:border-slate-700/50"
                    )}
                >
                    <div className={cn(
                        "mt-0.5 p-2 rounded-md",
                        getIconBgColor(result.type)
                    )}>
                        {getIcon(result.type)}
                    </div>

                    <div className="flex-1 min-w-0 pr-2">
                        <div className="flex items-center justify-between mb-0.5">
                            <h4 className="text-sm font-medium text-slate-200 truncate group-hover:text-purple-400 transition-colors">
                                {result.title}
                            </h4>
                            <span className="text-[10px] text-slate-500 flex items-center gap-1 shrink-0">
                                <Clock className="h-2.5 w-2.5" />
                                {formatDateShort(result.created_at)}
                            </span>
                        </div>

                        {result.subtitle && (
                            <div className={cn(
                                "text-[10px] font-black uppercase tracking-widest mb-1.5 flex items-center gap-1.5",
                                result.metadata?.is_semantic ? "text-purple-400" : "text-slate-500"
                            )}>
                                {result.metadata?.is_semantic && <Activity className="h-2.5 w-2.5" />}
                                {result.subtitle}
                            </div>
                        )}

                        {result.snippet && (
                            <p className="text-xs text-slate-500 dark:text-white/70 line-clamp-2 leading-relaxed">
                                {result.snippet}
                            </p>
                        )}
                    </div>

                    <ChevronRight className="h-4 w-4 text-slate-600 mt-1 opacity-0 group-hover:opacity-100 transition-all transform group-hover:translate-x-1" />
                </button>
            ))}
        </div>
    );
}

function getIcon(type: BrainSearchResultType) {
    switch (type) {
        case 'MESSAGE': return <MessageSquare className="h-4 w-4" />;
        case 'ATTACHMENT': return <FileText className="h-4 w-4" />;
        case 'SNAPSHOT': return <Activity className="h-4 w-4" />;
        case 'MENTION': return <User className="h-4 w-4" />;
        default: return <ChevronRight className="h-4 w-4" />;
    }
}

function getIconBgColor(type: BrainSearchResultType) {
    switch (type) {
        case 'MESSAGE': return "bg-blue-500/10 text-blue-400";
        case 'ATTACHMENT': return "bg-orange-500/10 text-orange-400";
        case 'SNAPSHOT': return "bg-emerald-500/10 text-emerald-400";
        case 'MENTION': return "bg-purple-500/10 text-purple-400";
        default: return "bg-slate-500/10 text-slate-400";
    }
}

function formatDateShort(dateStr: string) {
    const date = (globalThis as any).Date.parse(dateStr);
    if ((globalThis as any).isNaN(date)) return '--';

    // Simple format for brevity
    const d = new (globalThis as any).Date(date);
    return `${d.getDate()}/${d.getMonth() + 1}`;
}
