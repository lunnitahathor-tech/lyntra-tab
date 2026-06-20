"use client";

import React, { useState } from "react";
import { Search, X, Loader2, SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";

interface BrainSearchBarProps {
    query: string;
    onQueryChange: (q: string) => void;
    loading?: boolean;
    className?: string;
    onToggleFilters?: () => void;
    showFilters?: boolean;
    isMobile?: boolean;
}

export function BrainSearchBar({
    query,
    onQueryChange,
    loading,
    className,
    onToggleFilters,
    showFilters,
    isMobile
}: BrainSearchBarProps) {
    return (
        <div className={cn("relative group w-full", className)}>
            <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin text-purple-400" />
                ) : (
                    <Search className="h-4 w-4 text-slate-500 dark:text-white/70 group-focus-within:text-purple-400 transition-colors" />
                )}
            </div>

            <input
                type="text"
                value={query}
                onChange={(e) => onQueryChange((e.target as any).value)}
                placeholder={isMobile ? "Buscar..." : "Busca por texto o por significado..."}
                className={cn(
                    "w-full bg-white dark:bg-slate-900/50 border border-slate-700/50 rounded-lg pl-10 pr-20 transition-all duration-200",
                    isMobile ? "py-3 text-[13px]" : "py-2.5 text-sm",
                    "text-slate-200 placeholder:text-slate-500 dark:text-white/70 placeholder:italic",
                    "focus:outline-none focus:ring-1 focus:ring-purple-500/50 focus:border-purple-500/50"
                )}
            />

            <div className="absolute inset-y-0 right-2 flex items-center gap-1">
                {query && (
                    <button
                        onClick={() => onQueryChange("")}
                        className={cn(
                            "rounded-md text-slate-500 dark:text-white/70 hover:text-slate-200 transition-colors",
                            isMobile ? "p-3" : "p-1"
                        )}
                    >
                        <X className={cn(isMobile ? "h-5 w-5" : "h-4 w-4")} />
                    </button>
                )}

                <button
                    onClick={onToggleFilters}
                    className={cn(
                        "rounded-md transition-colors",
                        isMobile ? "p-3" : "p-1.5",
                        showFilters
                            ? "bg-purple-500/20 text-purple-300"
                            : "hover:bg-slate-800 text-slate-400 hover:text-slate-200"
                    )}
                    title="Filtros avanzados"
                >
                    <SlidersHorizontal className={cn(isMobile ? "h-5 w-5" : "h-4 w-4")} />
                </button>
            </div>
        </div>
    );
}
