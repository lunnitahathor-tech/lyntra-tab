"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
    CheckCircle2,
    Plus,
    Search,
    Trash2,
    StickyNote,
    Inbox,
    Check,
    RotateCcw,
    Calendar,
    ListTodo
} from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface Note {
    id: string;
    title: string;
    content: string;
    is_completed: boolean;
    created_at: string;
    category: string;
}

interface NotesViewProps {
    companyId: string;
    viewType?: string;
    selectedUserId?: string | null;
    isAuditView?: boolean;
}

export function NotesView({ companyId, selectedUserId }: NotesViewProps) {
    const [notes, setNotes] = useState<Note[]>([]);
    const [loading, setLoading] = useState(true);
    const [newNote, setNewNote] = useState("");
    const [newCategory, setNewCategory] = useState("General");
    const [activeTab, setActiveTab] = useState<"active" | "completed">("active");
    const [search, setSearch] = useState("");

    const fetchNotes = useCallback(async () => {
        setLoading(true);
        try {
            const coId = companyId || "all";
            const uid = selectedUserId || "";
            const url = `/api/kanban/notes?company_id=${coId}${uid ? `&user_id=${uid}` : ""}`;
            const res = await fetch(url);
            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                throw new Error(errData.error || "Error fetching notes");
            }
            const data = await res.json();
            setNotes(data.data || []);
        } catch (error: any) {
            console.error("Fetch notes error:", error);
            toast.error(`Error al cargar notas: ${error.message}`);
        } finally {
            setLoading(false);
        }
    }, [companyId, selectedUserId]);

    useEffect(() => {
        fetchNotes();
    }, [fetchNotes]);

    const addNote = async () => {
        if (!newNote.trim()) return;
        console.log("[NotesView] addNote triggered. title:", newNote.trim(), "coId:", companyId);
        try {
            const coId = companyId || "all";
            console.log("[NotesView] Calling POST /api/kanban/notes with coId:", coId);
            const res = await fetch(`/api/kanban/notes`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    title: newNote.trim(),
                    company_id: coId,
                    category: newCategory
                }),
            });

            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.error || "Error creating note");
            }

            setNewNote("");
            fetchNotes();
            toast.success("Nota añadida con éxito");
        } catch (error: any) {
            toast.error(error.message || "Error al añadir nota");
        }
    };

    const toggleNote = async (id: string, currentStatus: boolean) => {
        try {
            // Updated to correct endpoint structure
            const res = await fetch(`/api/kanban/notes/${id}/toggle`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ is_done: !currentStatus }),
            });
            if (!res.ok) throw new Error("Error updating note");
            fetchNotes();
        } catch (error) {
            toast.error("Error al actualizar estado");
        }
    };

    const deleteNote = async (id: string) => {
        try {
            const res = await fetch(`/api/kanban/notes/${id}`, {
                method: "DELETE",
            });
            if (!res.ok) throw new Error("Error deleting note");
            fetchNotes();
            toast.success("Nota eliminada");
        } catch (error) {
            toast.error("Error al eliminar nota");
        }
    };

    const filteredNotes = useMemo(() => {
        return notes.filter(n => {
            const matchesSearch = n.title.toLowerCase().includes(search.toLowerCase());
            const matchesStatus = activeTab === "completed" ? n.is_completed : !n.is_completed;
            return matchesSearch && matchesStatus;
        });
    }, [notes, search, activeTab]);

    return (
        <div className="flex flex-col h-full bg-white dark:bg-[#050505] p-6 space-y-8 animate-in fade-in duration-500 overflow-hidden">
            {/* Header section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-200 dark:border-white/5 shrink-0">
                <div className="space-y-1">
                    <h2 className="text-2xl font-black text-slate-800 dark:text-white uppercase tracking-tighter flex items-center gap-3">
                        <StickyNote className="text-indigo-500" size={24} />
                        Bloc de <span className="text-indigo-500">Notas</span>
                    </h2>
                    <p className="text-[10px] font-bold text-slate-500 dark:text-white/20 uppercase tracking-[0.2em]">Registro de Tareas y Pensamientos</p>
                </div>

                <div className="flex items-center gap-3">
                    <div className="relative group">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500 dark:text-white/20 group-focus-within:text-indigo-400 transition-colors" />
                        <Input
                            placeholder="Buscar..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="h-10 w-48 bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 focus:border-indigo-500/50 rounded-xl text-[11px] font-bold text-slate-800 dark:text-white pl-10"
                        />
                    </div>
                    <Badge className="bg-indigo-500/10 text-indigo-400 border-indigo-500/20 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest whitespace-nowrap">
                        {notes.length} Total
                    </Badge>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 flex-1 overflow-hidden min-h-0">
                {/* Left: Input Panel */}
                <div className="md:col-span-4 space-y-6 overflow-y-auto pr-2 custom-scrollbar">
                    <div className="bg-yellow-400/10 dark:bg-yellow-500/5 border border-yellow-500/20 dark:border-yellow-600/10 rounded-3xl p-6 space-y-6 shadow-2xl backdrop-blur-3xl">
                        <div className="space-y-4">
                            <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-yellow-600 dark:text-yellow-500/60 ml-1">Nueva Nota</Label>
                            <div className="relative group">
                                <textarea
                                    value={newNote}
                                    onChange={(e) => setNewNote(e.target.value)}
                                    placeholder="Escribe algo importante..."
                                    className="w-full min-h-[140px] p-5 bg-white/50 dark:bg-black/40 border border-yellow-500/10 dark:border-white/5 rounded-2xl text-sm font-medium dark:text-white text-slate-800 placeholder:text-slate-400 dark:text-white/20 outline-none focus:ring-1 focus:ring-yellow-500/50 transition-all resize-none shadow-inner"
                                    onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && (e.preventDefault(), addNote())}
                                />
                                <Button
                                    size="sm"
                                    onClick={addNote}
                                    disabled={!newNote.trim()}
                                    className="absolute bottom-4 right-4 h-8 bg-yellow-500 hover:bg-yellow-400 text-black text-[9px] font-black uppercase tracking-widest px-4 rounded-lg shadow-lg active:scale-95 transition-all border-none"
                                >
                                    <Plus className="mr-2 h-3 w-3" /> Añadir
                                </Button>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 dark:text-white/40 ml-1">Categoría</Label>
                            <div className="flex flex-wrap gap-2">
                                {["General", "Urgente", "Idea", "Recordatorio"].map(cat => (
                                    <button
                                        key={cat}
                                        onClick={() => setNewCategory(cat)}
                                        className={cn(
                                            "px-3 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest border transition-all",
                                            newCategory === cat
                                                ? "bg-white text-black border-white"
                                                : "bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 text-slate-500 dark:text-white/40 hover:text-white hover:bg-slate-200 dark:bg-white/10"
                                        )}
                                    >
                                        {cat}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right: Lists */}
                <div className="md:col-span-8 flex flex-col space-y-6 min-h-0">
                    <div className="flex p-1 bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-2xl w-fit shrink-0">
                        <button
                            onClick={() => setActiveTab("active")}
                            className={cn(
                                "px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                                activeTab === "active" ? "bg-white text-black shadow-xl" : "text-slate-500 dark:text-white/30 hover:text-white"
                            )}
                        >
                            <Inbox className="inline-block mr-2 h-3.5 w-3.5" /> Pendientes
                        </button>
                        <button
                            onClick={() => setActiveTab("completed")}
                            className={cn(
                                "px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                                activeTab === "completed" ? "bg-white text-black shadow-xl" : "text-slate-500 dark:text-white/30 hover:text-white"
                            )}
                        >
                            <CheckCircle2 className="inline-block mr-2 h-3.5 w-3.5" /> Archivadas
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto custom-scrollbar pr-4 space-y-4 min-h-0 pb-10">
                        {loading && (
                            <div className="flex flex-col items-center justify-center py-20 opacity-20 h-full">
                                <Calendar className="animate-pulse mb-4" size={40} />
                                <span className="text-[10px] font-black uppercase tracking-widest">Sincronizando...</span>
                            </div>
                        )}

                        {!loading && filteredNotes.length === 0 && (
                            <div className="flex flex-col items-center justify-center py-32 border-2 border-dashed border-slate-200 dark:border-white/5 rounded-[40px] opacity-20">
                                <ListTodo size={40} className="mb-4" />
                                <span className="text-[11px] font-black uppercase tracking-widest">Nada pendiente en {newCategory}</span>
                            </div>
                        )}

                        {filteredNotes.map((note) => (
                            <div
                                key={note.id}
                                className={cn(
                                    "group p-6 rounded-[32px] border transition-all duration-500 relative overflow-hidden",
                                    note.is_completed
                                        ? "bg-slate-200/5 dark:bg-white/5 border-slate-400/40 dark:border-white/20 translate-y-0"
                                        : "bg-yellow-400/10 dark:bg-yellow-500/10 border-yellow-500/30 dark:border-yellow-600/20 hover:border-yellow-500/50 hover:bg-yellow-400/20 shadow-2xl shadow-yellow-900/10 hover:-translate-y-1"
                                )}
                            >
                                <div className="flex items-start gap-6">
                                    <div className="flex-1 space-y-2 min-w-0">
                                        <div className="flex items-center gap-3">
                                            <span className={cn("text-[8px] font-black uppercase tracking-[0.2em] px-2 py-0.5 rounded-lg border",
                                                note.category === "Urgente" ? "bg-red-500/10 text-red-400 border-red-500/20" : "bg-slate-100 dark:bg-white/5 text-white/30 border-slate-300 dark:border-white/10"
                                            )}>
                                                {note.category || "General"}
                                            </span>
                                            <span className="text-[9px] font-bold text-slate-500 dark:text-white/10 uppercase tracking-widest font-mono">
                                                {format(new Date(note.created_at), "PPP", { locale: es })}
                                            </span>
                                        </div>
                                        <h4 className={cn(
                                            "text-base font-bold tracking-tight leading-relaxed transition-all",
                                            note.is_completed ? "text-slate-900 dark:text-white" : "text-slate-700 dark:text-white/90"
                                        )}>
                                            {note.title}
                                        </h4>
                                    </div>

                                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Button 
                                            variant="ghost" 
                                            size="icon" 
                                            onClick={(e) => { e.stopPropagation(); toggleNote(note.id, note.is_completed); }}
                                            className={cn(
                                                "h-9 w-9 rounded-xl transition-all",
                                                note.is_completed 
                                                    ? "text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10" 
                                                    : "text-indigo-400 hover:text-indigo-300 hover:bg-indigo-500/10"
                                            )}
                                            title={note.is_completed ? "Restaurar a Pendientes" : "Archivar"}
                                        >
                                            {note.is_completed ? <RotateCcw size={18} /> : <Inbox size={18} />}
                                        </Button>

                                        <Button 
                                            variant="ghost" 
                                            size="icon" 
                                            onClick={(e) => { e.stopPropagation(); deleteNote(note.id); }}
                                            className="h-9 w-9 text-white/10 hover:text-red-400 hover:bg-red-500/10 rounded-xl"
                                            title="Eliminar permanentemente"
                                        >
                                            <Trash2 size={18} />
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
