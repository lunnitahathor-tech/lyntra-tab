"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { supabase } from "@/lib/supabase";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetDescription,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select";
import { toast } from "sonner";
import {
    Calendar as CalendarIcon,
    Sparkles,
    Save,
    X,
    Loader2,
    Plus,
    Check
} from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { useTeamMembers } from "@/contexts/TeamMembersContext";

interface TaskSheetProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: (newCard: any) => void;
    columnId: string;
    boardId?: string;
    companyId?: string | null;
}

export function TaskSheet({ isOpen, onClose, onSuccess, columnId, boardId, companyId }: TaskSheetProps) {
    const { membersMap, loading: loadingMembers } = useTeamMembers();
    const members = useMemo(() => Object.values(membersMap), [membersMap]);
    
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [priority, setPriority] = useState<"LOW" | "MEDIUM" | "HIGH" | "URGENT">("MEDIUM");
    const [startDate, setStartDate] = useState<Date | undefined>(new Date());
    const [dueDate, setDueDate] = useState<Date | undefined>(new Date());
    const [progress, setProgress] = useState(0);
    const [isPrivate, setIsPrivate] = useState(false);
    const [assigneeIds, setAssigneeIds] = useState<string[]>([]);
    const [boards, setBoards] = useState<any[]>([]);
    const [selectedBoardId, setSelectedBoardId] = useState(boardId || "");
    const [selectedColumnId, setSelectedColumnId] = useState(columnId);
    const [categories, setCategories] = useState<any[]>([]);
    const [selectedCategoryId, setSelectedCategoryId] = useState("");
    const [aiMetadata, setAiMetadata] = useState<any>({});
    const [isLoadingMeta, setIsLoadingMeta] = useState(false);
    const [titleError, setTitleError] = useState(false);
    const [saving, setSaving] = useState(false);
    const titleInputRef = useRef<HTMLInputElement>(null);

    const [isIntercompany, setIsIntercompany] = useState(false);
    const [markup, setMarkup] = useState(0);

    // Sync props when they change
    useEffect(() => {
        if (columnId) setSelectedColumnId(columnId);
    }, [columnId]);

    useEffect(() => {
        if (boardId) setSelectedBoardId(boardId);
    }, [boardId]);

    // Fetch boards and members
    useEffect(() => {
        const fetchMeta = async () => {
            if (!isOpen) return;
            setIsLoadingMeta(true);
            try {
                // Determine board fetch URL
                const boardsUrl = companyId 
                    ? `/api/kanban/boards?companyId=${companyId}`
                    : `/api/kanban/boards?mode=personal`;

                const [boardsRes, categoriesRes] = await Promise.all([
                    fetch(boardsUrl),
                    fetch(`/api/masters/categories?companyId=${companyId || 'all'}`)
                ]);

                if (boardsRes.ok) {
                    const bJson = await boardsRes.json();
                    const boardsList = Array.isArray(bJson.data) ? bJson.data : (Array.isArray(bJson) ? bJson : []);
                    setBoards(boardsList);

                    // Auto-select board and column
                    if (boardId && boardsList.some((b: any) => b.id === boardId)) {
                        setSelectedBoardId(boardId);
                    } else if (boardsList.length > 0) {
                        const firstBoard = boardsList[0];
                        setSelectedBoardId(firstBoard.id);
                        if (!selectedColumnId && firstBoard.columns?.length > 0) {
                            setSelectedColumnId(firstBoard.columns[0].id);
                        }
                    }
                }

                if (categoriesRes.ok) {
                    const cJson = await categoriesRes.json();
                    setCategories(cJson.data || []);
                }

                // Fetch current company info for default markup
                if (companyId) {
                    const coRes = await fetch(`/api/masters/companies/${companyId}`);
                    const coJson = await coRes.json();
                    if (coJson.success && coJson.data?.metadata?.intercompany_markup) {
                        setMarkup(coJson.data.metadata.intercompany_markup);
                    }
                }
            } catch (err) {
                console.error("Error fetching meta for task sheet:", err);
            } finally {
                setIsLoadingMeta(false);
            }
        };
        fetchMeta();
    }, [isOpen, companyId, columnId, boardId]);

    // Available columns for the selected board
    const availableColumns = useMemo(() => {
        const board = boards.find(b => b.id === selectedBoardId);
        return board?.columns || [];
    }, [selectedBoardId, boards]);

    const resetForm = () => {
        setTitle("");
        setDescription("");
        setPriority("MEDIUM");
        setStartDate(new Date());
        setDueDate(new Date());
        setProgress(0);
        setIsPrivate(false);
        setIsIntercompany(false);
        setAssigneeIds([]);
        setAiMetadata({});
    };

    const handleSaveTask = async () => {
        if (!title.trim()) {
            setTitleError(true);
            titleInputRef.current?.focus();
            toast.error("El título es obligatorio");
            return;
        }
        setTitleError(false);

        if (!selectedBoardId) {
            toast.error("Selecciona un tablero");
            return;
        }
        if (!selectedColumnId) {
            toast.error("Selecciona una columna");
            return;
        }

        setSaving(true);
        try {
            // Include multiple assignees in ai_metadata if DB column is singular
            const payloadMeta = { ...aiMetadata, assignee_ids: assigneeIds };
            const board = boards.find(b => b.id === selectedBoardId);
            const finalCompanyId = companyId || board?.company_id || null;

            const cardsUrl = finalCompanyId 
                ? `/api/kanban/cards?companyId=${finalCompanyId}`
                : `/api/kanban/cards`; 

            const res = await fetch(cardsUrl, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    title: title.trim(),
                    description,
                    priority,
                    start_date: startDate ? startDate.toISOString() : null,
                    due_date: dueDate ? dueDate.toISOString() : null,
                    column_id: selectedColumnId,
                    board_id: selectedBoardId,
                    category_id: selectedCategoryId || null,
                    company_id: finalCompanyId,
                    progress,
                    is_private: isPrivate,
                    is_intercompany: isIntercompany,
                    intercompany_markup: markup,
                    assignee_id: assigneeIds[0] || null,
                    ai_metadata: {
                        ...payloadMeta,
                        assignee_ids: assigneeIds,
                    }
                })
            });

            const data = await res.json().catch(() => ({}));

            if (!res.ok) {
                toast.error(data?.error || `Error HTTP ${res.status}: No se pudo crear la tarea`);
                return;
            }

            toast.success("Tarea creada exitosamente");
            onSuccess(data.data || data);
            onClose();
            resetForm();
        } catch (err: any) {
            toast.error(err?.message || "Error al crear la tarea");
        } finally {
            setSaving(false);
        }
    };

    const handleAiSuggestions = async () => {
        if (!title.trim()) {
            toast.error("Escribe un título primero para obtener sugerencias");
            return;
        }

        try {
            const res = await fetch("/api/ai/kanban-suggestions", {
                method: "POST",
                body: JSON.stringify({ title }),
            });
            if (res.ok) {
                const { suggestions } = await res.json();
                setAiMetadata((prev: any) => ({ ...prev, subtasks: suggestions }));
                const checklist = suggestions.map((s: string) => `- [ ] ${s}`).join("\n");
                setDescription(prev => prev ? `${prev}\n\n### Sugerencias IA:\n${checklist}` : `### Sugerencias IA:\n${checklist}`);
                toast.success("Checklist generado con IA");
            } else {
                toast.error("IA no disponible en este momento");
            }
        } catch {
            toast.error("Error de conexión con el servicio IA");
        }
    };

    return (
        <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <SheetContent className="sm:max-w-xl border-none shadow-2xl dark:bg-[#0A0A0A] p-0 flex flex-col">
                {/* Premium gradient bar */}
                <div className="h-1.5 w-full bg-gradient-to-r from-[#6B21A8] via-[#C448FA] to-[#6B21A8]" />

                <div className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar">
                    <SheetHeader className="space-y-4 mb-2">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-[#6B21A8]/10 rounded-2xl border border-[#6B21A8]/20">
                                <Sparkles className="h-6 w-6 text-[#C448FA]" />
                            </div>
                            <div>
                                <SheetTitle className="text-2xl font-black tracking-tight text-slate-800 dark:text-white uppercase">
                                    Nueva Tarea
                                </SheetTitle>
                                <SheetDescription className="text-xs text-slate-700 dark:text-white/50 font-semibold mt-1">
                                    Configura los parámetros de la tarea operativa.
                                </SheetDescription>
                            </div>
                        </div>
                    </SheetHeader>

                    <div className="space-y-5">
                        {/* Título */}
                        <div className="space-y-2">
                            <Label htmlFor="title" className="text-xs font-bold uppercase tracking-widest text-slate-700 dark:text-white/60">Título</Label>
                            <Input
                                ref={titleInputRef}
                                id="title"
                                value={title}
                                onChange={(e) => {
                                    setTitle(e.target.value);
                                    if (titleError) setTitleError(false);
                                }}
                                placeholder="Ej: Auditoría Anual Q2"
                                autoComplete="off"
                                autoFocus
                                className={cn(
                                    "h-13 bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 rounded-xl text-white text-sm font-semibold placeholder:text-slate-400 dark:placeholder:text-white/25 focus-visible:ring-[#C448FA]/40",
                                    titleError && "border-red-500 ring-2 ring-red-500/30"
                                )}
                            />
                        </div>

                        {/* Selección de Tablero y Columna */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label className="text-xs font-bold uppercase tracking-widest text-slate-700 dark:text-white/60">Tablero</Label>
                                <Select value={selectedBoardId} onValueChange={(v) => {
                                    setSelectedBoardId(v);
                                    const board = boards.find(b => b.id === v);
                                    if (board?.columns?.length > 0) {
                                        setSelectedColumnId(board.columns[0].id);
                                    }
                                }}>
                                    <SelectTrigger className="h-12 bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 rounded-xl text-slate-800 dark:text-white text-sm font-semibold focus:ring-[#C448FA]/30">
                                        <SelectValue placeholder="Seleccionar tablero" />
                                    </SelectTrigger>
                                    <SelectContent className="rounded-xl border-slate-300 dark:border-white/10 bg-[#111] text-white shadow-2xl">
                                        {boards.map(b => (
                                            <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label className="text-xs font-bold uppercase tracking-widest text-slate-700 dark:text-white/60">Columna (Flujo)</Label>
                                <Select value={selectedColumnId} onValueChange={setSelectedColumnId}>
                                    <SelectTrigger className="h-12 bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 rounded-xl text-slate-800 dark:text-white text-sm font-semibold focus:ring-[#C448FA]/30">
                                        <SelectValue placeholder="Seleccionar columna" />
                                    </SelectTrigger>
                                    <SelectContent className="rounded-xl border-slate-300 dark:border-white/10 bg-[#111] text-white shadow-2xl">
                                        {availableColumns.map((c: any) => (
                                            <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        {/* Categoría Maestra (Taxonomía Compartida con Bancos) */}
                        <div className="space-y-2">
                            <Label className="text-xs font-bold uppercase tracking-widest text-slate-700 dark:text-white/60">Categoría Operativa</Label>
                            <Select value={selectedCategoryId} onValueChange={setSelectedCategoryId}>
                                <SelectTrigger className="h-12 bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 rounded-xl text-slate-800 dark:text-white text-sm font-semibold focus:ring-[#C448FA]/30">
                                    <SelectValue placeholder="Seleccionar categoría" />
                                </SelectTrigger>
                                <SelectContent className="rounded-xl border-slate-300 dark:border-white/10 bg-[#111] text-white shadow-2xl">
                                    {categories.map(c => (
                                        <SelectItem key={c.id} value={c.id}>
                                            <div className="flex items-center gap-2">
                                                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: c.color }} />
                                                <span className="uppercase text-[10px] font-bold tracking-wider">{c.name}</span>
                                            </div>
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Descripción */}
                        <div className="space-y-2">
                            <Label htmlFor="description" className="text-xs font-bold uppercase tracking-widest text-slate-700 dark:text-white/60">Descripción</Label>
                            <div className="relative">
                                <textarea
                                    id="description"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="Detalles, contexto y criterios de validación..."
                                    className="w-full min-h-[110px] p-4 bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-xl text-white text-sm font-medium placeholder:text-slate-500 dark:text-white/20 outline-none focus:ring-2 ring-[#C448FA]/30 transition-all resize-none"
                                />
                                <Button
                                    type="button"
                                    onClick={handleAiSuggestions}
                                    className="absolute bottom-3 right-3 h-8 px-3 rounded-lg text-[10px] font-bold uppercase tracking-widest bg-[#C448FA]/10 text-[#C448FA] hover:bg-[#C448FA] hover:text-white transition-all border border-[#C448FA]/20"
                                >
                                    <Sparkles className="h-3 w-3 mr-1.5" /> IA Assist
                                </Button>
                            </div>
                        </div>

                        {/* Grid: Prioridad + Fechas */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="space-y-2">
                                <Label className="text-xs font-bold uppercase tracking-widest text-slate-700 dark:text-white/60">Prioridad</Label>
                                <Select value={priority} onValueChange={(v: any) => setPriority(v)}>
                                    <SelectTrigger className="h-12 bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 rounded-xl text-slate-800 dark:text-white text-sm font-semibold focus:ring-[#C448FA]/30">
                                        <SelectValue placeholder="Prioridad" />
                                    </SelectTrigger>
                                    <SelectContent className="rounded-xl border-slate-300 dark:border-white/10 bg-[#111] text-white shadow-2xl">
                                        <SelectItem value="LOW">Baja</SelectItem>
                                        <SelectItem value="MEDIUM">Media</SelectItem>
                                        <SelectItem value="HIGH">Alta</SelectItem>
                                        <SelectItem value="URGENT">Urgente</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label className="text-xs font-bold uppercase tracking-widest text-slate-700 dark:text-white/60">Fecha Asignación</Label>
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <Button
                                            variant={"outline"}
                                            className={cn(
                                                "w-full h-12 justify-start text-left text-sm font-semibold rounded-xl border-slate-300 dark:border-white/10 bg-slate-100 dark:bg-white/5 text-white hover:bg-slate-200 dark:bg-white/10",
                                                !startDate && "text-slate-500 dark:text-white/40"
                                            )}
                                        >
                                            <CalendarIcon className="mr-2 h-4 w-4 text-[#C448FA]" />
                                            {startDate ? format(startDate, "PPP", { locale: es }) : <span>Seleccionar...</span>}
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0 border-slate-300 dark:border-white/10 shadow-2xl rounded-2xl bg-white dark:bg-[#111] text-slate-800 dark:text-white" align="start">
                                        <Calendar
                                            mode="single"
                                            selected={startDate}
                                            onSelect={setStartDate}
                                            initialFocus
                                            locale={es as any}
                                        />
                                    </PopoverContent>
                                </Popover>
                            </div>

                            <div className="space-y-2">
                                <Label className="text-xs font-bold uppercase tracking-widest text-slate-700 dark:text-white/60">Fecha Límite</Label>
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <Button
                                            variant={"outline"}
                                            className={cn(
                                                "w-full h-12 justify-start text-left text-sm font-semibold rounded-xl border-slate-300 dark:border-white/10 bg-slate-100 dark:bg-white/5 text-white hover:bg-slate-200 dark:bg-white/10",
                                                !dueDate && "text-slate-500 dark:text-white/40"
                                            )}
                                        >
                                            <CalendarIcon className="mr-2 h-4 w-4 text-[#C448FA]" />
                                            {dueDate ? format(dueDate, "PPP", { locale: es }) : <span>Seleccionar...</span>}
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0 border-slate-300 dark:border-white/10 shadow-2xl rounded-2xl bg-white dark:bg-[#111] text-slate-800 dark:text-white" align="start">
                                        <Calendar
                                            mode="single"
                                            selected={dueDate}
                                            onSelect={setDueDate}
                                            initialFocus
                                            locale={es as any}
                                        />
                                    </PopoverContent>
                                </Popover>
                            </div>
                        </div>

                        {/* Tarea Privada & Responsable */}
                        <div className="grid grid-cols-1 gap-6">
                            <div className="space-y-3">
                                <Label className="text-xs font-bold uppercase tracking-widest text-slate-700 dark:text-white/60 flex items-center gap-2">
                                    Responsables <span className="text-[10px] text-slate-500 dark:text-white/20 font-normal">(Selección Múltiple)</span>
                                </Label>
                                <div className="flex flex-wrap gap-2 min-h-[48px] p-3 bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-xl">
                                    {assigneeIds.length === 0 && <span className="text-xs text-slate-500 dark:text-white/20 italic self-center ml-1">Sin asignar</span>}
                                    {assigneeIds.map(id => {
                                        const m = members.find(m => m.user_id === id);
                                        return (
                                            <div key={id} className="flex items-center gap-1.5 bg-[#C448FA]/20 border border-[#C448FA]/30 text-[#C448FA] px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider animate-in zoom-in-95">
                                                {m?.full_name || "Usuario"}
                                                <button onClick={() => setAssigneeIds(prev => prev.filter(x => x !== id))} className="hover:text-slate-800 dark:text-white transition-colors">
                                                    <X size={10} />
                                                </button>
                                            </div>
                                        );
                                    })}

                                    <Popover>
                                        <PopoverTrigger asChild>
                                            <Button variant="ghost" size="sm" className="h-7 w-7 rounded-lg border border-dashed border-white/20 text-slate-500 dark:text-white/40 hover:text-white hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 p-0">
                                                <Plus size={14} />
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-[240px] p-2 border-slate-300 dark:border-white/10 bg-white dark:bg-[#111] text-slate-800 dark:text-white shadow-2xl rounded-xl" align="start">
                                            <div className="space-y-1 max-h-[200px] overflow-y-auto custom-scrollbar">
                                                {members.map(m => (
                                                    <div
                                                        key={m.user_id}
                                                        onClick={() => {
                                                            if (assigneeIds.includes(m.user_id)) {
                                                                setAssigneeIds(prev => prev.filter(x => x !== m.user_id));
                                                            } else {
                                                                setAssigneeIds(prev => [...prev, m.user_id]);
                                                            }
                                                        }}
                                                        className={cn(
                                                            "flex items-center justify-between px-3 py-2 rounded-lg cursor-pointer transition-all",
                                                            assigneeIds.includes(m.user_id) ? "bg-[#C448FA]/10 text-white" : "text-white/40 hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 hover:text-white"
                                                        )}
                                                    >
                                                        <span className="text-[10px] font-bold uppercase tracking-widest">{m.full_name}</span>
                                                        {assigneeIds.includes(m.user_id) && <Check size={12} className="text-[#C448FA]" />}
                                                    </div>
                                                ))}
                                                {members.length === 0 && <p className="text-[10px] text-center py-4 text-slate-500 dark:text-white/20 italic uppercase">No hay usuarios disponibles</p>}
                                            </div>
                                        </PopoverContent>
                                    </Popover>
                                </div>
                            </div>

                            <div className="flex flex-col gap-3 p-5 bg-white/[0.03] border border-slate-300 dark:border-white/10 rounded-2xl transition-all hover:bg-white/[0.05]">
                                <div className="flex items-center justify-between">
                                    <div className="space-y-0.5">
                                        <Label className="text-xs font-bold uppercase tracking-widest text-[#C448FA]">Operación Intercompany</Label>
                                        <p className="text-[10px] text-white/25 font-bold uppercase tracking-tighter">Hereda markup de la entidad</p>
                                    </div>
                                    <Switch checked={isIntercompany} onCheckedChange={setIsIntercompany} />
                                </div>
                                {isIntercompany && (
                                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="pt-2 border-t border-slate-200 dark:border-white/5 flex items-center justify-between">
                                        <span className="text-[10px] text-slate-500 dark:text-white/40 font-bold uppercase">Markup Heredado:</span>
                                        <span className="text-xs font-black text-[#C448FA]">{markup}%</span>
                                    </motion.div>
                                )}
                            </div>

                            <div className="flex items-center justify-between p-5 bg-white/[0.03] border border-slate-300 dark:border-white/10 rounded-2xl transition-all hover:bg-white/[0.05]">
                                <div className="space-y-0.5">
                                    <Label className="text-xs font-bold uppercase tracking-widest text-slate-700 dark:text-white/70">Tarea Privada</Label>
                                    <p className="text-[10px] text-white/25 font-bold uppercase tracking-tighter">Acceso restringido a Staff</p>
                                </div>
                                <Switch checked={isPrivate} onCheckedChange={setIsPrivate} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer Actions — Fixed at bottom */}
                <div className="p-6 border-t border-slate-300 dark:border-white/10 bg-white dark:bg-black/40 backdrop-blur-xl flex gap-4">
                    <Button
                        type="button"
                        variant="ghost"
                        onClick={onClose}
                        className="flex-1 h-12 font-bold rounded-xl text-slate-700 dark:text-white/60 hover:text-white hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 gap-2 text-sm"
                    >
                        <X className="h-4 w-4" /> Cancelar
                    </Button>
                    <Button
                        type="button"
                        disabled={saving}
                        onClick={handleSaveTask}
                        className="flex-1 h-12 bg-[#6B21A8] hover:bg-[#7C3AED] text-white font-bold rounded-xl shadow-lg shadow-sm dark:shadow-[#6B21A8]/30 text-sm gap-2 transition-all active:scale-[0.97] disabled:opacity-60"
                    >
                        {saving ? (
                            <><Loader2 className="h-4 w-4 animate-spin" /> Creando...</>
                        ) : (
                            <><Save className="h-4 w-4" /> Crear Tarea</>
                        )}
                    </Button>
                </div>
            </SheetContent>
        </Sheet>
    );
}
