"use client";

import React, { useMemo, useState } from "react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

export interface WorkItemNote {
    id: string;
    user_name: string;
    body: string;
    created_at: string;
    comment_type?: "note" | "system" | "decision" | "mention";
}

export interface WorkItemEvent {
    id: string;
    actor_user_name: string;
    event_type: string;
    old_value?: string;
    new_value?: string;
    created_at: string;
}

interface WorkItemNotesThreadProps {
    threadId: string;
    notes: WorkItemNote[];
    events?: WorkItemEvent[];
    onAddNote: (note: string) => void;
    loading?: boolean;
}

export function WorkItemNotesThread({ threadId, notes, events = [], onAddNote, loading }: WorkItemNotesThreadProps) {
    const [draft, setDraft] = useState("");

    const sortedNotes = useMemo(() => {
        return [...notes].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
    }, [notes]);

    const addNote = () => {
        if (!draft.trim()) return;
        onAddNote(draft.trim());
        setDraft("");
    };

    return (
        <div className="bg-card/20 border border-border/40 rounded-2xl p-6 shadow-sm min-h-[320px]">
            <div className="flex items-center justify-between gap-4 mb-6">
                <div className="flex items-center gap-2.5">
                    <div className="h-2 w-2 rounded-full bg-accent shadow-sm dark:shadow-[0_0_8px_rgba(var(--accent),0.5)]" />
                    <h3 className="text-[11px] font-black uppercase tracking-[0.3em] text-foreground">Colaboración en Tiempo Real</h3>
                </div>
                <Badge className="text-[8px] font-black uppercase tracking-widest bg-accent-strong/10 border-accent-strong/20 text-accent-strong px-2 py-0.5 rounded-sm">
                    Sincronizado
                </Badge>
            </div>

            <div className="mb-4 flex items-center gap-3 text-[9px] font-black text-muted-foreground/40 uppercase tracking-widest border-b border-border/40 pb-3">
                <span className="flex items-center gap-1.5"><b className="text-foreground/60">{notes.length}</b> Mensajes</span>
                <div className="h-1 w-1 rounded-full bg-muted/40" />
                <span className="flex items-center gap-1.5"><b className="text-foreground/60">{events.length}</b> Eventos</span>
            </div>

            <div className="h-64 overflow-y-auto space-y-4 mb-6 pr-2 custom-scrollbar">
                {loading ? (
                    <div className="text-[10px] text-muted-foreground/40 font-black uppercase tracking-widest text-center py-12">Cargando...</div>
                ) : sortedNotes.length === 0 ? (
                    <div className="text-[10px] text-muted-foreground/40 font-black uppercase tracking-widest text-center py-12 italic">No hay actividad registrada</div>
                ) : (
                    sortedNotes.map((note) => (
                        <div key={note.id} className="group">
                            <div className="flex items-start gap-3">
                                <Avatar className="h-8 w-8 border border-border/40 mt-1">
                                    <AvatarFallback className="bg-muted text-foreground text-[9px] font-black uppercase">{note.user_name.slice(0, 2)}</AvatarFallback>
                                </Avatar>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between gap-2 mb-1">
                                        <p className="text-[10px] font-black uppercase tracking-[0.1em] text-foreground italic">{note.user_name}</p>
                                        <p className="text-[8px] font-black text-muted-foreground/40 uppercase tracking-widest">{format(new Date(note.created_at), "HH:mm, dd MMM", { locale: es })}</p>
                                    </div>
                                    <div className="bg-card/40 border border-border/40 rounded-xl p-3 text-[11px] text-foreground/80 leading-relaxed shadow-sm group-hover:bg-accent/5 transition-colors">
                                        {note.body}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            <div className="flex items-center gap-3 bg-muted/20 p-2 rounded-2xl border border-border/40 focus-within:border-accent/40 transition-all">
                <Avatar className="h-8 w-8 border border-border/40">
                    <AvatarFallback className="bg-accent text-accent-foreground text-[9px] font-black uppercase">ME</AvatarFallback>
                </Avatar>
                <Input
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="Escribir comentario..."
                    className="bg-transparent border-none shadow-none focus-visible:ring-0 text-[11px] font-medium text-foreground h-10 px-0"
                    onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            addNote();
                        }
                    }}
                />
                <Button size="sm" className="h-9 rounded-xl bg-accent text-accent-foreground hover:bg-accent-strong font-black text-[9px] uppercase tracking-widest px-5 shadow-lg shadow-accent/20" onClick={addNote}>
                    Enviar
                </Button>
            </div>

            {events.length > 0 && (
                <div className="mt-3 text-[10px] text-muted-foreground border-t border-border pt-3">
                    <p className="uppercase text-muted-foreground font-black tracking-[0.15em] mb-2">Últimos eventos</p>
                    <ul className="space-y-1">
                        {events.slice(-3).map((event) => (
                            <li key={event.id} className="text-[10px] text-foreground">{format(new Date(event.created_at), "dd MMM HH:mm", { locale: es })} · {event.actor_user_name} · {event.event_type}</li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}
