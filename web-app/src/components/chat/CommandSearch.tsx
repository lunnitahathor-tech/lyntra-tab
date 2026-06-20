"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Search,
    FileText,
    CheckSquare,
    CreditCard,
    ArrowUpRight,
    Loader2,
    Calendar,
    Coins,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useCompany } from "@/contexts/CompanyContext";
import type { CommandSearchResult } from "@/types/chat-commands";

interface CommandSearchProps {
    query: string;
    onSelect: (item: CommandSearchResult) => void;
    active: boolean;
}

export function CommandSearch({ query, onSelect, active }: CommandSearchProps) {
    const [results, setResults] = useState<CommandSearchResult[]>([]);
    const [loading, setLoading] = useState(false);
    const { activeCompanyId } = useCompany();

    const fetchResults = useCallback(async (searchQuery: string) => {
        if (!searchQuery || searchQuery.length < 2 || !activeCompanyId) {
            setResults([]);
            return;
        }

        setLoading(true);
        try {
            const cleanQuery = searchQuery.startsWith("/") ? searchQuery.slice(1) : searchQuery;
            const res = await fetch(`/api/commands?q=${encodeURIComponent(cleanQuery)}&companyId=${activeCompanyId}`);
            const json = await res.json();
            if (json.data) {
                setResults(json.data);
            }
        } catch (err) {
            console.error("Command search error:", err);
        } finally {
            setLoading(false);
        }
    }, [activeCompanyId]);

    useEffect(() => {
        const timer = setTimeout(() => {
            if (active) fetchResults(query);
        }, 300);
        return () => clearTimeout(timer);
    }, [query, active, fetchResults]);

    if (!active || (!loading && results.length === 0 && query.length < 2)) return null;

    return (
        <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute bottom-full left-0 right-0 mb-4 mx-6 bg-white dark:bg-zinc-950/90 backdrop-blur-2xl border border-slate-300 dark:border-white/10 rounded-[2rem] shadow-sm dark:shadow-[0_20px_60px_rgba(0,0,0,0.8)] overflow-hidden z-50 flex flex-col max-h-[400px]"
        >
            <div className="px-6 py-4 border-b border-slate-200 dark:border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Search className="h-3 w-3 text-[#BC13FE]" />
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 dark:text-white/40">Buscador Inteligente /Commands</span>
                </div>
                {loading && <Loader2 className="h-3 w-3 animate-spin text-slate-500 dark:text-white/20" />}
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
                {results.length === 0 && !loading && (
                    <div className="py-8 text-center">
                        <p className="text-[9px] font-bold text-slate-500 dark:text-white/20 uppercase tracking-widest">No se encontraron resultados críticos</p>
                    </div>
                )}

                <div className="space-y-1">
                    {results.map((item) => (
                        <button
                            key={`${item.item_type}-${item.item_id}`}
                            onClick={() => onSelect(item)}
                            className="w-full flex items-center justify-between p-4 rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 transition-all group border border-transparent hover:border-slate-200 dark:border-white/5"
                        >
                            <div className="flex items-center gap-4">
                                <div className={cn(
                                    "h-10 w-10 rounded-xl flex items-center justify-center shadow-lg",
                                    item.item_type === "TASK" ? "bg-emerald-500/10 text-emerald-500" :
                                        item.item_type === "BANK_ENTRY" ? "bg-blue-500/10 text-blue-500" :
                                            "bg-amber-500/10 text-amber-500"
                                )}>
                                    {item.item_type === "TASK" ? <CheckSquare size={18} /> :
                                        item.item_type === "BANK_ENTRY" ? <CreditCard size={18} /> :
                                            <FileText size={18} />}
                                </div>
                                <div className="text-left">
                                    <h5 className="text-[12px] font-black text-slate-800 dark:text-white uppercase tracking-tight line-clamp-1">{item.title}</h5>
                                    <div className="flex items-center gap-2 mt-0.5">
                                        <span className="text-[9px] font-bold text-slate-500 dark:text-white/20 uppercase tracking-widest">{item.subtitle}</span>
                                        {item.amount && (
                                            <span className="text-[9px] font-black text-[#BC13FE]">
                                                {new Intl.NumberFormat('es-ES', { style: 'currency', currency: item.currency || 'EUR' }).format(item.amount)}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                            <ArrowUpRight className="h-4 w-4 text-white/0 group-hover:text-slate-500 dark:text-white/20 transition-all" />
                        </button>
                    ))}
                </div>
            </div>

            <div className="px-6 py-3 bg-slate-50 dark:bg-white/[0.02] border-t border-slate-200 dark:border-white/5 flex items-center justify-between">
                <div className="flex gap-4">
                    <div className="flex items-center gap-1.5">
                        <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        <span className="text-[8px] font-bold text-slate-500 dark:text-white/20 uppercase">Tareas</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <div className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                        <span className="text-[8px] font-bold text-slate-500 dark:text-white/20 uppercase">Bancos</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <div className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                        <span className="text-[8px] font-bold text-slate-500 dark:text-white/20 uppercase">Vault</span>
                    </div>
                </div>
                <span className="text-[8px] font-black text-[#BC13FE] uppercase tracking-widest animate-pulse">Deep Search Active</span>
            </div>
        </motion.div>
    );
}
