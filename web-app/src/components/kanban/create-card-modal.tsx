"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Sparkles, Shield } from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { ActionButton } from "@/components/ui/ActionButton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

type Priority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

interface CreateCardModalProps {
    columnId: string;
    companyId: string;
    boardId: string;
    onSuccess?: (newCard: any) => void;
}

type FormState = {
    title: string;
    description: string;
    priority: Priority;
    is_private: boolean;
    due_date: string; // "YYYY-MM-DD" (input date)
};

const EMPTY_FORM: FormState = {
    title: "",
    description: "",
    priority: "MEDIUM",
    is_private: false,
    due_date: "",
};

export function CreateCardModal({
    columnId,
    companyId,
    boardId,
    onSuccess,
}: CreateCardModalProps) {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState<FormState>(EMPTY_FORM);
    const router = useRouter();

    async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();

        const title = formData.title.trim();
        if (!title) return;

        setLoading(true);
        try {
            const res = await fetch("/api/kanban/cards", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...formData,
                    title,
                    description: formData.description?.trim() || "",
                    column_id: columnId,
                    company_id: companyId,
                    board_id: boardId,
                    progress: 0,
                    // si tu API espera null en vez de "", descomenta:
                    // due_date: formData.due_date || null,
                }),
            });

            const data = await res.json().catch(() => ({} as any));

            if (!res.ok) {
                throw new Error(data?.error || "Error al crear la tarea");
            }

            toast.success("Tarea integrada al flujo");
            setOpen(false);
            setFormData(EMPTY_FORM);

            onSuccess?.(data);
            router.refresh();
        } catch (err) {
            const message = err instanceof Error ? err.message : "Error inesperado";
            toast.error(message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <Dialog
            open={open}
            onOpenChange={(v) => {
                // evita cerrar mientras crea
                if (loading) return;
                setOpen(v);
                if (!v) setFormData(EMPTY_FORM);
            }}
        >
            <DialogTrigger asChild>
                <Button className="bg-[#6B21A8] hover:bg-[#7C3AED] text-white font-bold uppercase tracking-widest text-xs gap-2.5 shadow-lg shadow-sm dark:shadow-[#6B21A8]/20 rounded-xl px-6 h-11 transition-all active:scale-95">
                    <Plus className="h-4 w-4" />
                    Nueva Tarea
                </Button>
            </DialogTrigger>

            <DialogContent className="sm:max-w-[520px] bg-card border border-border rounded-[2.5rem] shadow-2xl p-0 overflow-hidden">
                <div className="h-1.5 w-full bg-gradient-to-r from-indigo-600 via-fuchsia-500 to-indigo-600" />

                <form onSubmit={onSubmit} className="p-8 space-y-8">
                    <DialogHeader>
                        <DialogTitle className="text-2xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase flex items-center gap-3">
                            <Sparkles className="text-indigo-500 h-5 w-5" />
                            Ingresar Tarea
                        </DialogTitle>
                        <DialogDescription className="text-slate-500 text-[11px] font-bold uppercase tracking-widest pt-2">
                            Configuración de parámetros operativos y privacidad.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-6">
                        {/* Título */}
                        <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 dark:text-white/70">
                                Título de Ejecución
                            </Label>
                            <Input
                                placeholder="Ej: Conciliación Bancaria Q1"
                                className="h-12 bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/5 rounded-2xl focus-visible:ring-indigo-600 text-foreground font-bold"
                                value={formData.title}
                                onChange={(e) =>
                                    setFormData((s) => ({ ...s, title: e.target.value }))
                                }
                                disabled={loading}
                                autoFocus
                                maxLength={120}
                            />
                            <p className="text-[9px] font-bold uppercase tracking-widest text-slate-600">
                                {formData.title.trim().length}/120
                            </p>
                        </div>

                        {/* Descripción */}
                        <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 dark:text-white/70">
                                Descripción (opcional)
                            </Label>
                            <Textarea
                                placeholder="Contexto, requisitos, criterios de validación..."
                                className="min-h-[110px] bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/5 rounded-2xl focus-visible:ring-indigo-600 text-foreground font-medium"
                                value={formData.description}
                                onChange={(e) =>
                                    setFormData((s) => ({ ...s, description: e.target.value }))
                                }
                                disabled={loading}
                                maxLength={1200}
                            />
                            <p className="text-[9px] font-bold uppercase tracking-widest text-slate-600">
                                {formData.description.trim().length}/1200
                            </p>
                        </div>

                        {/* Prioridad y Fecha */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 dark:text-white/70">
                                    Prioridad
                                </Label>
                                <Select
                                    value={formData.priority}
                                    onValueChange={(val) =>
                                        setFormData((s) => ({ ...s, priority: val as Priority }))
                                    }
                                >
                                    <SelectTrigger className="h-12 bg-muted/20 border-border rounded-2xl text-foreground font-bold">
                                        <SelectValue placeholder="Selecciona" />
                                    </SelectTrigger>
                                    <SelectContent className="bg-white dark:bg-[#0f0f0f] border-slate-300 dark:border-white/10 rounded-2xl">
                                        <SelectItem value="LOW">Baja</SelectItem>
                                        <SelectItem value="MEDIUM">Media</SelectItem>
                                        <SelectItem value="HIGH">Alta</SelectItem>
                                        <SelectItem value="URGENT">Crítica</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 dark:text-white/70 text-center block">
                                    Fecha Entrega
                                </Label>
                                <Input
                                    type="date"
                                    className="h-12 bg-muted/20 border-border rounded-2xl text-foreground font-bold [color-scheme:dark]"
                                    value={formData.due_date}
                                    onChange={(e) =>
                                        setFormData((s) => ({ ...s, due_date: e.target.value }))
                                    }
                                    disabled={loading}
                                />
                            </div>
                        </div>

                        {/* Privacidad */}
                        <div className="flex items-center justify-between p-4 bg-muted/20 rounded-2xl border border-border">
                            <div className="flex items-center gap-3">
                                <Shield
                                    className={cn(
                                        "h-4 w-4",
                                        formData.is_private ? "text-amber-500" : "text-indigo-500"
                                    )}
                                />
                                <div className="flex flex-col">
                                    <span className="text-[10px] font-black text-slate-800 dark:text-white uppercase tracking-widest">
                                        Modo Privado
                                    </span>
                                    <span className="text-[8px] font-bold text-slate-500 uppercase italic">
                                        Solo Admin y Asignado
                                    </span>
                                </div>
                            </div>

                            <Switch
                                checked={formData.is_private}
                                onCheckedChange={(val) =>
                                    setFormData((s) => ({ ...s, is_private: val }))
                                }
                                disabled={loading}
                            />
                        </div>
                    </div>

                    <DialogFooter className="pt-4">
                        <ActionButton
                            type="submit"
                            disabled={!formData.title.trim()}
                            onClickAsync={async () => {
                                const title = formData.title.trim();
                                if (!title) throw new Error("El título es obligatorio");

                                const res = await fetch("/api/kanban/cards", {
                                    method: "POST",
                                    headers: { "Content-Type": "application/json" },
                                    body: JSON.stringify({
                                        title,
                                        description: formData.description?.trim() || "",
                                        column_id: columnId,
                                        board_id: boardId,
                                        company_id: companyId,
                                        priority: formData.priority,
                                        start_date: new Date().toISOString(),
                                        due_date: formData.due_date || null,
                                        progress: 0,
                                        is_private: formData.is_private,
                                        assignee_id: null,
                                        ai_metadata: {
                                            assignee_ids: [],
                                        },
                                    }),
                                });
                                const data = await res.json().catch(() => ({} as any));
                                if (!res.ok) throw new Error(data?.error || "Error al crear la tarea");

                                setOpen(false);
                                setFormData(EMPTY_FORM);
                                onSuccess?.(data);
                                router.refresh();
                            }}
                            loadingText="Sincronizando..."
                            successText="Tarea integrada al flujo"
                            className="w-full h-14 bg-white text-black hover:bg-[#7C3AED] hover:text-white font-bold uppercase text-xs tracking-[0.2em] rounded-2xl transition-all shadow-2xl active:scale-95 disabled:opacity-20"
                        >
                            Ejecutar Creación
                        </ActionButton>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}