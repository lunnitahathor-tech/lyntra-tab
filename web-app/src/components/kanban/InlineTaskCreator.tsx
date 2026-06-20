"use client";

import React, { useState, useRef, useEffect } from "react";
import { Plus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

interface InlineTaskCreatorProps {
    columnId: string;
    companyId?: string;
    headerColor: string;
    onSuccess?: (card: any) => void;
}

export function InlineTaskCreator({
    columnId,
    companyId,
    headerColor,
    onSuccess
}: InlineTaskCreatorProps) {
    const [isCreating, setIsCreating] = useState(false);
    const [title, setTitle] = useState("");
    const [dueDate, setDueDate] = useState("");
    const [priority, setPriority] = useState<"LOW" | "MEDIUM" | "HIGH" | "URGENT">("MEDIUM");
    const [loading, setLoading] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (isCreating && inputRef.current) {
            inputRef.current.focus();
        }
    }, [isCreating]);

    const handleCreate = async () => {
        const trimmed = title.trim();
        if (!trimmed) {
            setIsCreating(false);
            return;
        }

        setLoading(true);
        try {
            const url = `/api/kanban/cards${companyId ? `?companyId=${companyId}` : ""}`;
            const res = await fetch(url, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    title: trimmed,
                    description: null,
                    column_id: columnId,
                    company_id: companyId || null,
                    priority,
                    progress: 0,
                    start_date: new Date().toISOString(),
                    due_date: dueDate || null,
                    assignee_id: null,
                    ai_metadata: {
                        assignee_ids: [],
                    },
                }),
            });

            if (!res.ok) {
                const errorBody = await res.json().catch(() => ({}));
                throw new Error(errorBody?.error || "Error al crear tarea");
            }

            const result = await res.json();
            if (result.success) {
                setTitle("");
                setDueDate("");
                setPriority("MEDIUM");
                setIsCreating(false);
                onSuccess?.(result.data);
                toast.success("Tarea creada");
            }
        } catch (error: any) {
            toast.error(error?.message || "Error al crear tarea");
        } finally {
            setLoading(false);
        }
    };

    if (!isCreating) {
        return (
            <button
                onClick={() => setIsCreating(true)}
                className="w-full py-1.5 px-3 rounded-lg border border-dashed border-slate-200 dark:border-white/5 text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-white/20 hover:text-slate-500 dark:text-white/40 hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 transition-all flex items-center gap-2"
            >
                <Plus size={12} /> Añadir Tarea Rápida
            </button>
        );
    }

    return (
        <div className="space-y-2 animate-in fade-in slide-in-from-top-1 duration-200">
            <Input
                ref={inputRef}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onKeyDown={(e) => {
                    if (e.key === "Enter") handleCreate();
                    if (e.key === "Escape") setIsCreating(false);
                }}
                disabled={loading}
                placeholder="Nombre de la tarea..."
                className="h-8 text-[11px] font-bold bg-white dark:bg-black/40 border-slate-300 dark:border-white/10 focus:border-white/20"
                style={{ borderColor: loading ? headerColor : undefined }}
            />
            <div className="grid grid-cols-2 gap-2">
                <Select value={priority} onValueChange={(val) => setPriority(val as any)}>
                    <SelectTrigger className="h-8 text-[10px]"> <SelectValue /> </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="LOW">Baja</SelectItem>
                        <SelectItem value="MEDIUM">Media</SelectItem>
                        <SelectItem value="HIGH">Alta</SelectItem>
                        <SelectItem value="URGENT">Urgente</SelectItem>
                    </SelectContent>
                </Select>
                <Input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="h-8 text-[10px] bg-white dark:bg-black/40 border-slate-300 dark:border-white/10"
                />
            </div>
            <div className="flex gap-1.5">
                <Button
                    size="sm"
                    onClick={handleCreate}
                    disabled={loading || !title.trim()}
                    className="h-7 px-3 text-[9px] font-black uppercase tracking-widest bg-white text-black hover:bg-white/90"
                >
                    {loading ? "Creando..." : "Guardar"}
                </Button>
                <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setIsCreating(false)}
                    disabled={loading}
                    className="h-7 px-3 text-[9px] font-black uppercase tracking-widest text-slate-500 dark:text-white/40 hover:text-white"
                >
                    Cancelar
                </Button>
            </div>
        </div>
    );
}
