"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Search,
    FileText,
    Landmark,
    CheckSquare,
    ArrowRight,
    X,
    Clock,
    DollarSign,
    File,
    Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useCompany } from "@/contexts/CompanyContext";
import type { CommandSearchResult, CommandItemType } from "@/types/chat-commands";

const TYPE_CONFIG: Record<CommandItemType, { icon: typeof Search; label: string; color: string; bg: string }> = {
    TASK: { icon: CheckSquare, label: "TAREA", color: "text-emerald-400", bg: "bg-emerald-500/10" },
    BANK_ENTRY: { icon: Landmark, label: "MOVIMIENTO", color: "text-blue-400", bg: "bg-blue-500/10" },
    DOCUMENT: { icon: FileText, label: "DOCUMENTO", color: "text-amber-400", bg: "bg-amber-500/10" },
};

export function CommandPalette() {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    const [results, setResults] = useState<CommandSearchResult[]>([]);
    const [loading, setLoading] = useState(false);
    const [selectedIdx, setSelectedIdx] = useState(0);
    const inputRef = useRef<HTMLInputElement>(null);
    const { activeCompanyId } = useCompany();
    const debounceRef = useRef<NodeJS.Timeout>(undefined);

    // Global shortcut: Cmd/Ctrl + K
    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "k") {
                e.preventDefault();
                setOpen((prev) => !prev);
            }
            if (e.key === "Escape") setOpen(false);
        };
        window.addEventListener("keydown", handler);
        return () => window.removeEventListener("keydown", handler);
    }, []);

    useEffect(() => {
        if (open) {
            setTimeout(() => inputRef.current?.focus(), 100);
        } else {
            setQuery("");
            setResults([]);
            setSelectedIdx(0);
        }
    }, [open]);

    const search = useCallback(
        async (q: string) => {
            if (q.length < 2 || !activeCompanyId) {
                setResults([]);
                return;
            }
            setLoading(true);
            try {
                const res = await fetch(
                    `/api/commands?q=${encodeURIComponent(q)}&companyId=${activeCompanyId}&limit=20`
                );
                const json = await res.json();
                setResults(json.data || []);
                setSelectedIdx(0);
            } catch {
                setResults([]);
            } finally {
                setLoading(false);
            }
        },
        [activeCompanyId]
    );

    const handleQueryChange = (val: string) => {
        setQuery(val);
        if (debounceRef.current) clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(() => search(val), 250);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "ArrowDown") {
            e.preventDefault();
            setSelectedIdx((i) => Math.min(i + 1, results.length - 1));
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setSelectedIdx((i) => Math.max(i - 1, 0));
        } else if (e.key === "Enter" && results[selectedIdx]) {
            handleSelect(results[selectedIdx]);
        }
    };

    const handleSelect = (item: CommandSearchResult) => {
        // Navigate based on type
        const routes: Record<CommandItemType, string> = {
            TASK: `/operative/kanban?taskId=${item.item_id}`,
            BANK_ENTRY: `/banks?entryId=${item.item_id}`,
            DOCUMENT: `/documents?docId=${item.item_id}`,
        };
        window.location.href = routes[item.item_type] || "#";
        setOpen(false);
    };

    const formatAmount = (amount: number | null, currency: string | null) => {
        if (amount === null) return null;
        return new Intl.NumberFormat("es-ES", {
            style: "currency",
            currency: currency || "EUR",
            minimumFractionDigits: 2,
        }).format(amount);
    };

    return (
        <>
            {/* Trigger button */}
            <button
                onClick={() => setOpen(true)}
                className="flex items-center gap-3 h-9 px-4 rounded-xl bg-white/[0.03] border border-slate-200 dark:border-white/5 hover:bg-white/[0.06] transition-all group"
            >
                <Search className="h-3.5 w-3.5 text-slate-500 dark:text-white/20 group-hover:text-slate-500 dark:text-white/40 transition-colors" />
                <span className="text-[9px] font-bold text-slate-500 dark:text-white/20 uppercase tracking-[0.3em]">
                    Buscar...
                </span>
                <kbd className="hidden md:flex items-center gap-1 text-[8px] font-black text-slate-500 dark:text-white/10 bg-white/[0.03] px-1.5 py-0.5 rounded-md border border-slate-200 dark:border-white/5">
                    ⌘K
                </kbd>
            </button>

            {/* Overlay */}
            <AnimatePresence>
                {open && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-white dark:bg-black/70 backdrop-blur-sm z-[9999]"
                            onClick={() => setOpen(false)}
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.96, y: -20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.96, y: -20 }}
                            transition={{ type: "spring", damping: 25, stiffness: 300 }}
                            className="fixed top-[15vh] left-1/2 -translate-x-1/2 w-full max-w-[640px] z-[10000]"
                        >
                            <div className="bg-white dark:bg-[#0C0C0D] border border-slate-300 dark:border-white/10 rounded-[2rem] shadow-sm dark:shadow-[0_25px_60px_rgba(0,0,0,0.5)] overflow-hidden">
                                {/* Search Input */}
                                <div className="flex items-center gap-4 px-6 h-16 border-b border-slate-200 dark:border-white/5">
                                    <Search className="h-5 w-5 text-slate-500 dark:text-white/20 shrink-0" />
                                    <input
                                        ref={inputRef}
                                        value={query}
                                        onChange={(e) => handleQueryChange(e.target.value)}
                                        onKeyDown={handleKeyDown}
                                        placeholder="Buscar tareas, movimientos, documentos..."
                                        className="flex-1 bg-transparent text-white text-sm font-medium placeholder:text-slate-500 dark:text-white/20 focus:outline-none"
                                    />
                                    {loading && (
                                        <Loader2 className="h-4 w-4 text-[#BC13FE] animate-spin" />
                                    )}
                                    <button
                                        onClick={() => setOpen(false)}
                                        className="h-7 w-7 rounded-lg bg-slate-100 dark:bg-white/5 flex items-center justify-center hover:bg-slate-200 dark:bg-white/10 transition-colors"
                                    >
                                        <X className="h-3.5 w-3.5 text-slate-500 dark:text-white/40" />
                                    </button>
                                </div>

                                {/* Results */}
                                <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
                                    {results.length === 0 && query.length >= 2 && !loading && (
                                        <div className="py-12 text-center">
                                            <p className="text-[10px] font-black text-white/15 uppercase tracking-[0.4em]">
                                                Sin resultados
                                            </p>
                                        </div>
                                    )}

                                    {results.length === 0 && query.length < 2 && (
                                        <div className="py-12 text-center space-y-3">
                                            <p className="text-[10px] font-black text-white/15 uppercase tracking-[0.4em]">
                                                Escribe para buscar
                                            </p>
                                            <div className="flex justify-center gap-3">
                                                {Object.entries(TYPE_CONFIG).map(([key, cfg]) => (
                                                    <span
                                                        key={key}
                                                        className={cn(
                                                            "text-[8px] font-black uppercase tracking-widest px-2 py-1 rounded-md",
                                                            cfg.bg,
                                                            cfg.color
                                                        )}
                                                    >
                                                        {cfg.label}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {results.map((item, idx) => {
                                        const cfg = TYPE_CONFIG[item.item_type];
                                        const Icon = cfg.icon;

                                        return (
                                            <button
                                                key={item.item_id}
                                                onClick={() => handleSelect(item)}
                                                onMouseEnter={() => setSelectedIdx(idx)}
                                                className={cn(
                                                    "w-full flex items-center gap-4 px-6 py-4 text-left transition-all",
                                                    idx === selectedIdx
                                                        ? "bg-white/[0.04]"
                                                        : "hover:bg-slate-50 dark:bg-white/[0.02]"
                                                )}
                                            >
                                                <div
                                                    className={cn(
                                                        "h-10 w-10 rounded-xl flex items-center justify-center shrink-0",
                                                        cfg.bg
                                                    )}
                                                >
                                                    <Icon className={cn("h-4.5 w-4.5", cfg.color)} />
                                                </div>

                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-bold text-slate-800 dark:text-white truncate">
                                                        {item.title}
                                                    </p>
                                                    <div className="flex items-center gap-2 mt-0.5">
                                                        <span
                                                            className={cn(
                                                                "text-[8px] font-black uppercase tracking-widest",
                                                                cfg.color
                                                            )}
                                                        >
                                                            {cfg.label}
                                                        </span>
                                                        {item.subtitle && (
                                                            <>
                                                                <span className="text-slate-500 dark:text-white/10">·</span>
                                                                <span className="text-[9px] text-slate-500 dark:text-white/30 truncate">
                                                                    {item.subtitle}
                                                                </span>
                                                            </>
                                                        )}
                                                    </div>
                                                </div>

                                                {item.amount !== null && (
                                                    <span className="text-xs font-black text-slate-700 dark:text-white/60 tabular-nums shrink-0">
                                                        {formatAmount(item.amount, item.currency)}
                                                    </span>
                                                )}

                                                {item.is_pdf && (
                                                    <span className="text-[8px] font-black text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded-md uppercase shrink-0">
                                                        PDF
                                                    </span>
                                                )}

                                                <ArrowRight
                                                    className={cn(
                                                        "h-3.5 w-3.5 shrink-0 transition-opacity",
                                                        idx === selectedIdx
                                                            ? "text-slate-500 dark:text-white/40 opacity-100"
                                                            : "opacity-0"
                                                    )}
                                                />
                                            </button>
                                        );
                                    })}
                                </div>

                                {/* Footer */}
                                <div className="px-6 py-3 border-t border-slate-200 dark:border-white/5 flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <span className="text-[8px] font-bold text-slate-500 dark:text-white/10 uppercase tracking-widest flex items-center gap-1.5">
                                            <kbd className="px-1 py-0.5 rounded bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-white/20 font-black">↑↓</kbd>
                                            Navegar
                                        </span>
                                        <span className="text-[8px] font-bold text-slate-500 dark:text-white/10 uppercase tracking-widest flex items-center gap-1.5">
                                            <kbd className="px-1 py-0.5 rounded bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-white/20 font-black">↵</kbd>
                                            Abrir
                                        </span>
                                        <span className="text-[8px] font-bold text-slate-500 dark:text-white/10 uppercase tracking-widest flex items-center gap-1.5">
                                            <kbd className="px-1 py-0.5 rounded bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-white/20 font-black">Esc</kbd>
                                            Cerrar
                                        </span>
                                    </div>
                                    <span className="text-[8px] font-black text-[#BC13FE]/40 uppercase tracking-[0.3em]">
                                        Lyntra Commands
                                    </span>
                                </div>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </>
    );
}
