"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
    ChevronRight,
    ChevronLeft,
    StickyNote,
    Plus,
    Trash2,
    ArrowUpRight,
    CheckCircle2,
    Circle,
    Loader2
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ActionButton } from "@/components/ui/ActionButton";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { motion, AnimatePresence } from "framer-motion";

interface Note {
    id: string;
    title: string;
    content: string;
    category: string;
    is_completed: boolean;
    created_at: string;
}

interface PersonalNotepadProps {
    companyId: string | null;
}

export function PersonalNotepad({ companyId: rawCompanyId }: PersonalNotepadProps) {
    // Sanitizar entrada
    const companyId = (rawCompanyId === "undefined" || rawCompanyId === "null") ? null : rawCompanyId;

    const [isOpen, setIsOpen] = useState(false);
    const [notes, setNotes] = useState<Note[]>([]);
    const [loading, setLoading] = useState(false);
    const [newNoteTitle, setNewNoteTitle] = useState("");
    const [isCreating, setIsCreating] = useState(false);

    const fetchNotes = useCallback(async () => {
        setLoading(true);
        try {
            // Consumimos la vista activa via API
            const res = await fetch("/api/kanban/personal/notes");
            const json = await res.json();
            if (json.success) {
                setNotes(json.data);
            }
        } catch (error) {
            console.error("Error fetching notes:", error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (isOpen) {
            fetchNotes();
        }
    }, [isOpen, fetchNotes]);

    const handleCreateNote = async () => {
        if (!newNoteTitle.trim()) throw new Error("Escribe un pensamiento primero");

        const res = await fetch("/api/kanban/personal/notes", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title: newNoteTitle }),
        });
        const json = await res.json().catch(() => null);
        if (!json?.success && !res.ok) throw new Error(json?.error || "Error al guardar la nota");

        setNewNoteTitle("");
        fetchNotes();
    };

    const handlePromoteToTask = async (noteId: string) => {
        const res = await fetch(`/api/kanban/personal/notes/${noteId}/promote`, {
            method: "POST",
        });
        const json = await res.json().catch(() => null);
        if (!json?.success && !res.ok) throw new Error(json?.error || "Error al promover nota");
        fetchNotes();
    };

    const handleToggleDone = async (noteId: string) => {
        try {
            const res = await fetch(`/api/kanban/personal/notes/${noteId}/toggle`, {
                method: "PATCH",
            });
            if (res.ok) {
                setNotes(prev => prev.map(n => n.id === noteId ? { ...n, is_completed: !n.is_completed } : n));
            }
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <>
            {/* Toggle Button */}
            <Button
                variant="ghost"
                onClick={() => setIsOpen(!isOpen)}
                className={cn(
                    "fixed right-0 top-1/2 -translate-y-1/2 z-[60] h-32 w-8 rounded-l-2xl rounded-r-none border border-r-0 border-slate-300 dark:border-white/10 bg-white dark:bg-slate-900/60 backdrop-blur-2xl transition-all hover:bg-[#C448FA]/10 hover:border-[#C448FA]/30 group",
                    isOpen && "right-[320px]"
                )}
            >
                {isOpen ? (
                    <ChevronRight size={16} className="text-slate-500 dark:text-white/40 group-hover:text-white" />
                ) : (
                    <div className="flex flex-col items-center gap-4">
                        <StickyNote size={14} className="text-slate-500 dark:text-white/40 group-hover:text-[#C448FA]" />
                        <span className="[writing-mode:vertical-lr] text-[8px] font-black uppercase tracking-[0.3em] text-slate-500 dark:text-white/30 group-hover:text-white">NOTEPAD</span>
                    </div>
                )}
            </Button>

            {/* Sidebar Container */}
            <AnimatePresence>
                {isOpen && (
                    <motion.aside
                        initial={{ x: 320 }}
                        animate={{ x: 0 }}
                        exit={{ x: 320 }}
                        transition={{ duration: 0.4, ease: "circOut" }}
                        className="fixed right-0 top-0 bottom-0 w-[320px] z-[55] border-l border-slate-300 dark:border-white/10 bg-white dark:bg-slate-950/80 backdrop-blur-3xl shadow-sm dark:shadow-[-20px_0_50px_rgba(0,0,0,0.5)] flex flex-col overflow-hidden"
                    >
                        {/* Header */}
                        <div className="p-8 border-b border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-white/[0.02]">
                            <div className="flex items-center gap-4 mb-1">
                                <div className="p-2.5 bg-[#C448FA]/10 rounded-xl border border-[#C448FA]/20">
                                    <StickyNote size={18} className="text-[#C448FA]" />
                                </div>
                                <div className="flex-1">
                                    <h2 className="text-lg font-black text-slate-800 dark:text-white italic uppercase tracking-tighter">Personal <span className="text-[#C448FA]">Workspace</span></h2>
                                    <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Matriz de pensamientos rápidos</p>
                                </div>
                            </div>
                        </div>

                        {/* Input Area */}
                        <div className="p-6">
                            <form onSubmit={(e) => { e.preventDefault(); }} className="relative group">
                                <Input
                                    value={newNoteTitle}
                                    onChange={(e) => setNewNoteTitle(e.target.value)}
                                    placeholder="CAPTURAR PENSAMIENTO..."
                                    className="h-14 bg-white/[0.03] border-slate-200 dark:border-white/5 pl-6 pr-14 rounded-2xl text-[11px] font-bold uppercase tracking-widest focus:ring-[#C448FA]/20 focus:border-[#C448FA]/30"
                                />
                                <ActionButton
                                    onClickAsync={handleCreateNote}
                                    successText="Pensamiento capturado"
                                    disabled={!newNoteTitle.trim()}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 h-10 w-10 p-0 rounded-xl bg-[#C448FA] hover:bg-[#C448FA]/80 shadow-lg shadow-sm dark:shadow-[#C448FA]/20"
                                >
                                    <Plus size={18} />
                                </ActionButton>
                            </form>
                        </div>

                        {/* Notes List */}
                        <div className="flex-1 overflow-y-auto px-6 space-y-3 custom-scrollbar">
                            {loading && (
                                <div className="h-40 flex flex-col items-center justify-center gap-3 opacity-20">
                                    <Loader2 className="animate-spin h-6 w-6" />
                                    <span className="text-[8px] font-black uppercase tracking-widest">Sincronizando...</span>
                                </div>
                            )}

                            {!loading && notes.length === 0 && (
                                <div className="h-60 flex flex-col items-center justify-center border border-dashed border-slate-200 dark:border-white/5 rounded-3xl opacity-20 bg-white/[0.01]">
                                    <StickyNote size={24} className="mb-3" />
                                    <span className="text-[8px] font-black uppercase tracking-widest">Workspace Vacío</span>
                                </div>
                            )}

                            {notes.map((note) => (
                                <div
                                    key={note.id}
                                    className={cn(
                                        "group p-5 rounded-2xl border transition-all duration-300 relative",
                                        note.is_completed
                                            ? "bg-white dark:bg-slate-900/20 border-slate-200 dark:border-white/5 opacity-50"
                                            : "bg-slate-50 dark:bg-white/[0.02] border-slate-200 dark:border-white/5 hover:border-[#C448FA]/20 hover:bg-white/[0.04]"
                                    )}
                                >
                                    <div className="flex gap-4">
                                        <button
                                            onClick={() => handleToggleDone(note.id)}
                                            className={cn(
                                                "mt-1 shrink-0 h-4 w-4 rounded-full border flex items-center justify-center transition-all",
                                                note.is_completed
                                                    ? "bg-emerald-500 border-emerald-500 text-black"
                                                    : "border-white/20 group-hover:border-[#C448FA] text-transparent"
                                            )}
                                        >
                                            <CheckCircle2 size={10} />
                                        </button>
                                        <div className="flex-1 min-w-0">
                                            <p className={cn(
                                                "text-[11px] font-bold leading-relaxed",
                                                note.is_completed ? "line-through text-slate-600" : "text-slate-500 dark:text-white/70"
                                            )}>
                                                {note.title}
                                            </p>

                                            <div className="mt-4 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity">
                                                <span className="text-[8px] font-black text-slate-600 uppercase tracking-widest">
                                                    {format(new Date(note.created_at), "dd MMM yyyy", { locale: es })}
                                                </span>
                                                <ActionButton
                                                    onClickAsync={async () => handlePromoteToTask(note.id)}
                                                    successText="Tarea creada en Kanban"
                                                    variant="ghost"
                                                    className="h-7 px-3 rounded-lg bg-[#C448FA]/5 border border-[#C448FA]/10 text-[#C448FA] text-[9px] font-bold uppercase tracking-widest gap-2 hover:bg-[#C448FA] hover:text-white transition-all"
                                                >
                                                    PROMOTE <ArrowUpRight size={10} />
                                                </ActionButton>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Footer Info */}
                        <div className="p-6 border-t border-slate-200 dark:border-white/5 bg-white dark:bg-black/40">
                            <div className="flex items-center justify-between">
                                <span className="text-[8px] font-black text-slate-700 uppercase tracking-[0.3em]">SECURITY STATUS: ENCRYPTED</span>
                                <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse shadow-sm dark:shadow-[0_0_8px_#10b981]" />
                            </div>
                        </div>
                    </motion.aside>
                )}
            </AnimatePresence>

            {/* Backdrop simple para móvil si hace falta, pero aquí buscamos overlay táctico */}
        </>
    );
}
