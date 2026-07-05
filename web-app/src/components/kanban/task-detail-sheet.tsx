"use client";

import { useState, useEffect, useMemo } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import {
    MessageSquare,
    Clock,
    Send,
    Lock,
    Unlock,
    BarChart3,
    Trash2,
    Calendar as CalendarIcon,
    AlertTriangle,
    Flag,
    Check,
    Plus,
    X,
} from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { ActionButton } from "@/components/ui/ActionButton";
import { cn } from "@/lib/utils";
import { TaskTimer } from "./TaskTimer";
import { useCompany } from "@/contexts/CompanyContext";
import { useTeamMembers } from "@/contexts/TeamMembersContext";

const PRIORITY_OPTIONS = [
    { value: "LOW", label: "Baja", color: "#0EA5E9", bg: "bg-sky-500/10 text-sky-400" },
    { value: "MEDIUM", label: "Media", color: "#F59E0B", bg: "bg-amber-500/10 text-amber-400" },
    { value: "HIGH", label: "Alta", color: "#F97316", bg: "bg-orange-500/10 text-orange-400" },
    { value: "URGENT", label: "Urgente", color: "#EF4444", bg: "bg-red-500/10 text-red-400" },
];

type TaskCardShape = {
    id: string;
    title: string;
    progress?: number;
    is_waiting: boolean;
    is_private: boolean;
    is_archived?: boolean | null;
    calendar_meta?: any;
    due_date?: string | null;
    column?: { name?: string | null } | null;
    company_id?: string;
    [key: string]: any;
};

interface TaskDetailSheetProps {
    card: TaskCardShape | null;
    isOpen: boolean;
    onClose: () => void;
    onUpdate: (updated: TaskCardShape) => void;
    onDelete?: (cardId: string) => void;
}

export function TaskDetailSheet({ card, isOpen, onClose, onUpdate, onDelete }: TaskDetailSheetProps) {
    const { membersMap } = useTeamMembers();
    const members = useMemo(() => Object.values(membersMap), [membersMap]);
    const [comment, setComment] = useState("");
    const [comments, setComments] = useState<any[]>([]);
    const [privateNote, setPrivateNote] = useState("");
    const [privateNotes, setPrivateNotes] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);
    const { activeCompanyId } = useCompany();

    // ── LOCAL EDITABLE STATE ──
    const [localTitle, setLocalTitle] = useState("");
    const [localDescription, setLocalDescription] = useState("");
    const [localPriority, setLocalPriority] = useState("MEDIUM");
    const [localStartDate, setLocalStartDate] = useState<Date | undefined>(undefined);
    const [localDueDate, setLocalDueDate] = useState<Date | undefined>(undefined);
    const [localIsPrivate, setLocalIsPrivate] = useState(false);
    const [progress, setProgress] = useState(0);
    const [assigneeIds, setAssigneeIds] = useState<string[]>([]);

    // Resolve companyId with fallback
    const resolvedCompanyId = card?.company_id || activeCompanyId;


    // Sync local state when card changes
    useEffect(() => {
        if (!isOpen || !card) return;
        setLocalTitle(card.title || "");
        setLocalDescription(card.description || "");
        setLocalPriority(card.priority || "MEDIUM");
        setLocalStartDate(card.start_date ? new Date(card.start_date) : undefined);
        setLocalDueDate(card.due_date ? new Date(card.due_date) : undefined);
        setLocalIsPrivate(card.is_private || false);
        setProgress(card.progress || 0);

        // Extract assigneeIds from ai_metadata or single assignee_id
        const metaIds = card.ai_metadata?.assignee_ids || [];
        const primaryId = card.assignee_id;
        const combined = Array.from(new Set([
            ...(Array.isArray(metaIds) ? metaIds : []),
            ...(primaryId ? [primaryId] : [])
        ])).filter(Boolean) as string[];
        setAssigneeIds(combined);
        setPrivateNotes(Array.isArray(card.ai_metadata?.private_notes) ? card.ai_metadata.private_notes : []);
        fetchComments(card.id);
    }, [isOpen, card?.id, card?.ai_metadata]);

    const updateField = async (field: string, value: any) => {
        if (!card) return;
        
        // Update local state first for UI responsiveness
        if (field === "title") setLocalTitle(value);
        if (field === "description") setLocalDescription(value);
        if (field === "priority") setLocalPriority(value);
        if (field === "is_private") setLocalIsPrivate(value);
        if (field === "progress") setProgress(value);
        if (field === "start_date") setLocalStartDate(value ? new Date(value) : undefined);
        if (field === "due_date") setLocalDueDate(value ? new Date(value) : undefined);
        if (field === "assignee_ids") setAssigneeIds(value);

        // Perform instant update to DB
        try {
            const cid = resolvedCompanyId;
            let body: Record<string, any> = { [field]: value };
            
            // Special handling for assignees to sync both fields
            if (field === "assignee_ids") {
                body = {
                    assignee_id: value[0] || null,
                    ai_metadata: {
                        ...(card.ai_metadata || {}),
                        assignee_ids: value
                    }
                };
            }

            const res = await fetch(`/api/kanban/cards/${card.id}${cid ? `?companyId=${cid}` : ''}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            });
            const payload = await res.json().catch(() => null);
            if (!res.ok) throw new Error(payload?.error || "Error al actualizar");
            
            onUpdate({ ...card, ...body });
        } catch (err: any) {
            toast.error(err?.message || "Error al guardar campo");
        }
    };

    async function fetchComments(taskId: string) {
        try {
            const res = await fetch(`/api/kanban/cards/${taskId}/comments`);
            if (!res.ok) return;
            const data = await res.json();
            setComments(data?.data ?? data ?? []);
        } catch (err) {
            console.error(err);
        }
    }

    async function postComment() {
        if (!card) return;
        const content = comment.trim();
        if (!content) return;

        setLoading(true);
        try {
            const res = await fetch(`/api/kanban/cards/${card.id}/comments`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ content }),
            });

            const payload = await res.json().catch(() => null);
            if (!res.ok) throw new Error(payload?.error || "Error al enviar");

            const newComment = payload?.data ?? payload;
            setComments((prev) => [newComment, ...prev]);
            setComment("");
            toast.success("Comentario enviado");
        } catch (err: any) {
            toast.error(err?.message || "Error al enviar");
        } finally {
            setLoading(false);
        }
    }

    // instant toggles...

    // ── INSTANT TOGGLE (not part of save) ──
    const toggleWaiting = async () => {
        if (!card) return;
        try {
            const cid = resolvedCompanyId;
            const newVal = !card.is_waiting;
            const res = await fetch(`/api/kanban/cards/${card.id}${cid ? `?companyId=${cid}` : ''}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ is_waiting: newVal }),
            });
            const payload = await res.json().catch(() => null);
            if (!res.ok) throw new Error(payload?.error || "Error");
            onUpdate({ ...card, is_waiting: newVal });
            toast.success(newVal ? "Tarea en espera" : "Tarea reactivada");
        } catch (err: any) {
            toast.error(err?.message || "Error al cambiar estado");
        }
    };

    if (!card) return null;

    return (
        <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <SheetContent className="sm:max-w-2xl border-none shadow-2xl bg-white dark:bg-[#0a0a0a] p-0 flex flex-col text-slate-100">
                <div className={cn("h-1.5 w-full transition-all duration-700", card.is_waiting ? "bg-amber-500 animate-pulse" : "bg-primary")} />

                <div className="p-8 flex-1 overflow-y-auto custom-scrollbar space-y-10">
                    <SheetHeader className="space-y-6">
                        <div className="flex items-center justify-between">
                            <div className="flex gap-2">
                                <div className="flex items-center gap-2">
                            <Badge
                                variant="outline"
                                className="rounded-xl px-4 py-1.5 text-[9px] font-black uppercase tracking-widest border-slate-300 dark:border-white/10 bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-white/70"
                            >
                                {card.column?.name || "Tarea"}
                            </Badge>
                            {card.board_name && (
                                <Badge className="rounded-xl px-3 py-1 text-[8px] font-black uppercase tracking-widest bg-[#BC13FE]/10 text-[#BC13FE] border border-[#BC13FE]/20">
                                    {card.board_name.toUpperCase()}
                                </Badge>
                            )}
                        </div>

                                {card.is_private && (
                                    <Badge className="rounded-xl px-4 py-1.5 text-[9px] font-black uppercase tracking-widest bg-rose-500/10 text-rose-500 border border-rose-500/20">
                                        <Lock className="h-3 w-3 mr-2 shadow-sm dark:shadow-[0_0_10px_rgba(244,63,94,0.5)]" /> Privado
                                    </Badge>
                                )}
                            </div>

                            <ActionButton
                                variant="ghost"
                                size="sm"
                                onClickAsync={async () => {
                                    await updateField("is_waiting", !card.is_waiting);
                                }}
                                successText={card.is_waiting ? "Reactivada" : "En espera"}
                                className={cn(
                                    "rounded-xl font-bold text-[10px] uppercase tracking-widest gap-2 min-w-[120px] transition-all",
                                    card.is_waiting ? "text-amber-500 bg-amber-500/10 hover:bg-amber-500/20" : "text-white/40 hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5"
                                )}
                            >
                                <Clock className="h-3.5 w-3.5" />
                                {card.is_waiting ? "Esperando" : "En Espera"}
                            </ActionButton>
                        </div>

                        <div className="space-y-4 text-left">
                            <div className="flex flex-col gap-2 group">
                                <Label className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 dark:text-white/30 ml-1 group-focus-within:text-primary transition-colors">Título</Label>
                                <Input
                                    value={localTitle}
                                    onChange={(e) => setLocalTitle(e.target.value)}
                                    onBlur={() => updateField("title", localTitle)}
                                    className="text-2xl font-black bg-slate-50 dark:bg-white/[0.02] border-slate-200 dark:border-white/5 hover:border-slate-300 dark:border-white/10 focus:border-primary/50 text-slate-800 dark:text-white tracking-tight leading-none h-auto py-4 rounded-2xl transition-all shadow-inner focus:shadow-[0_0_20px_rgba(188,19,254,0.1)]"
                                />
                            </div>

                            <div className="flex flex-col gap-2 group">
                                <Label className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 dark:text-white/30 ml-1 group-focus-within:text-primary transition-colors">Descripción Operativa</Label>
                                <Textarea
                                    value={localDescription}
                                    onChange={(e) => setLocalDescription(e.target.value)}
                                    onBlur={() => updateField("description", localDescription)}
                                    placeholder="Sin descripción operativa..."
                                    className="min-h-[120px] bg-slate-50 dark:bg-white/[0.02] border-slate-200 dark:border-white/5 hover:border-slate-300 dark:border-white/10 focus:border-primary/50 text-sm p-5 rounded-2xl transition-all text-slate-500 dark:text-white/70 focus:text-slate-100 resize-none leading-relaxed"
                                />
                            </div>

                            {/* Priority + Assignment Date + Due Date Row */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="flex flex-col gap-2">
                                    <Label className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 dark:text-white/30 ml-1">Prioridad</Label>
                                    <Select
                                        value={card.priority || "MEDIUM"}
                                        onValueChange={(v) => updateField("priority", v)}
                                    >
                                        <SelectTrigger className="h-12 bg-white/[0.03] border-slate-300 dark:border-white/10 rounded-xl text-slate-800 dark:text-white text-sm font-semibold focus:ring-primary/30">
                                            <SelectValue placeholder="Prioridad" />
                                        </SelectTrigger>
                                        <SelectContent className="rounded-xl border-slate-300 dark:border-white/10 bg-[#111] text-white shadow-2xl">
                                            {PRIORITY_OPTIONS.map((p) => (
                                                <SelectItem key={p.value} value={p.value}>
                                                    <div className="flex items-center gap-2">
                                                        <div className="h-2 w-2 rounded-full" style={{ backgroundColor: p.color }} />
                                                        {p.label}
                                                    </div>
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="flex flex-col gap-2">
                                    <Label className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 dark:text-white/30 ml-1">Fecha Asignación</Label>
                                    <Popover>
                                        <PopoverTrigger asChild>
                                            <Button
                                                variant="outline"
                                                className={cn(
                                                    "w-full h-12 justify-start text-left text-sm font-semibold rounded-xl border-slate-300 dark:border-white/10 bg-white/[0.03] text-white hover:bg-slate-200 dark:bg-white/10",
                                                    !localStartDate && "text-slate-500 dark:text-white/40"
                                                )}
                                            >
                                                <CalendarIcon className="mr-2 h-4 w-4 text-primary" />
                                                {localStartDate ? format(localStartDate, "PPP", { locale: es }) : "Sin fecha"}
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-auto p-0 border-slate-300 dark:border-white/10 shadow-2xl rounded-2xl bg-white dark:bg-[#111] text-slate-800 dark:text-white" align="start">
                                            <Calendar
                                                mode="single"
                                                selected={localStartDate}
                                                onSelect={(date) => updateField("start_date", date?.toISOString() || null)}
                                                initialFocus
                                                locale={es as any}
                                            />
                                        </PopoverContent>
                                    </Popover>
                                </div>

                                <div className="flex flex-col gap-2">
                                    <Label className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 dark:text-white/30 ml-1">Fecha Límite</Label>
                                    <Popover>
                                        <PopoverTrigger asChild>
                                            <Button
                                                variant="outline"
                                                className={cn(
                                                    "w-full h-12 justify-start text-left text-sm font-semibold rounded-xl border-slate-300 dark:border-white/10 bg-white/[0.03] text-white hover:bg-slate-200 dark:bg-white/10",
                                                    !localDueDate && "text-slate-500 dark:text-white/40"
                                                )}
                                            >
                                                <CalendarIcon className="mr-2 h-4 w-4 text-primary" />
                                                {localDueDate ? format(localDueDate, "PPP", { locale: es }) : "Sin fecha"}
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-auto p-0 border-slate-300 dark:border-white/10 shadow-2xl rounded-2xl bg-white dark:bg-[#111] text-slate-800 dark:text-white" align="start">
                                            <Calendar
                                                mode="single"
                                                selected={localDueDate}
                                                onSelect={(date) => updateField("due_date", date?.toISOString() || null)}
                                                initialFocus
                                                locale={es as any}
                                            />
                                        </PopoverContent>
                                    </Popover>
                                </div>
                            </div>

                            {/* Responsables Section */}
                            <div className="flex flex-col gap-3 group">
                                <Label className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 dark:text-white/30 ml-1 flex items-center gap-2 group-focus-within:text-primary transition-colors">
                                    Responsables <span className="text-[8px] opacity-40">(Selección Múltiple)</span>
                                </Label>
                                <div className="flex flex-wrap gap-2 min-h-[56px] p-4 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-2xl hover:border-slate-300 dark:border-white/10 transition-all">
                                    {assigneeIds.length === 0 && <span className="text-xs text-slate-500 dark:text-white/20 italic self-center ml-1 uppercase font-bold tracking-widest">Sin asignar</span>}
                                    {assigneeIds.map(id => {
                                        const m = members.find(m => m.user_id === id);
                                        return (
                                            <div key={id} className="flex items-center gap-2 bg-primary/20 border border-primary/30 text-primary px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider animate-in zoom-in-95 group/tag">
                                                {m?.full_name || "Usuario"}
                                                <button 
                                                    onClick={() => {
                                                        const newIds = assigneeIds.filter(x => x !== id);
                                                        updateField("assignee_ids", newIds);
                                                    }} 
                                                    className="hover:text-slate-800 dark:text-white transition-colors"
                                                >
                                                    <X size={12} />
                                                </button>
                                            </div>
                                        );
                                    })}

                                    <Popover>
                                        <PopoverTrigger asChild>
                                            <Button variant="ghost" size="sm" className="h-8 w-8 rounded-xl border border-dashed border-white/20 text-slate-500 dark:text-white/40 hover:text-white hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 p-0">
                                                <Plus size={16} />
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-[280px] p-2 border-slate-300 dark:border-white/10 bg-white dark:bg-[#0a0a0a] shadow-sm dark:shadow-[0_0_50px_rgba(0,0,0,0.5)] rounded-2xl" align="start">
                                            <div className="space-y-1 max-h-[250px] overflow-y-auto custom-scrollbar">
                                                {members.map(m => (
                                                    <div
                                                        key={m.user_id}
                                                        onClick={() => {
                                                            let newIds;
                                                            if (assigneeIds.includes(m.user_id)) {
                                                                newIds = assigneeIds.filter(x => x !== m.user_id);
                                                            } else {
                                                                newIds = [...assigneeIds, m.user_id];
                                                            }
                                                            updateField("assignee_ids", newIds);
                                                        }}
                                                        className={cn(
                                                            "flex items-center justify-between px-4 py-3 rounded-xl cursor-pointer transition-all",
                                                            assigneeIds.includes(m.user_id) ? "bg-primary/10 text-white" : "text-white/40 hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 hover:text-white"
                                                        )}
                                                    >
                                                        <div className="flex items-center gap-3">
                                                            <Avatar className="h-6 w-6">
                                                                <AvatarFallback className="text-[10px] bg-slate-200 dark:bg-white/10">{m.full_name?.substring(0,2).toUpperCase()}</AvatarFallback>
                                                            </Avatar>
                                                            <span className="text-[10px] font-bold uppercase tracking-widest">{m.full_name}</span>
                                                        </div>
                                                        {assigneeIds.includes(m.user_id) && <Check size={14} className="text-primary" />}
                                                    </div>
                                                ))}
                                                {members.length === 0 && <p className="text-[10px] text-center py-6 text-slate-500 dark:text-white/20 italic uppercase tracking-widest font-bold">Solicitando personal...</p>}
                                            </div>
                                        </PopoverContent>
                                    </Popover>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="p-6 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-3xl space-y-4 transition-all hover:bg-white/[0.04]">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        {card.is_private ? <Lock className="text-rose-500" size={16} /> : <Unlock className="text-primary" size={16} />}
                                        <span className="text-[11px] font-black uppercase text-slate-700 dark:text-white/60 tracking-widest">Privacidad</span>
                                    </div>
                                    <Switch checked={card.is_private} onCheckedChange={(val) => updateField("is_private", val)} />
                                </div>
                                <p className="text-[9px] font-bold text-slate-500 leading-relaxed uppercase tracking-widest opacity-60">
                                    {card.is_private ? "Solo STAFF Administrativo." : "Visibilidad Total Eq."}
                                </p>
                            </div>

                            <div className="p-6 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-3xl space-y-4 transition-all hover:bg-white/[0.04]">
                                <div className="flex items-center justify-between font-black text-[10px] uppercase text-slate-800 dark:text-white tracking-[0.2em]">
                                    <div className="flex items-center gap-3">
                                        <BarChart3 className="text-primary" size={16} />
                                        <span>Progreso</span>
                                    </div>
                                    <span className="text-primary">{progress}%</span>
                                </div>
                                <Slider
                                    value={[progress]}
                                    onValueChange={(val) => setProgress(val[0])}
                                    onValueCommit={(val) => updateField("progress", val[0])}
                                    max={100}
                                    step={1}
                                    className="py-2"
                                />
                            </div>
                        </div>

                        {/* SECCIÓN DE TIME TRACKING */}
                        <div className="mx-1 p-6 bg-gradient-to-r from-[#BC13FE]/10 to-[#0070FF]/5 border border-[#BC13FE]/20 rounded-3xl flex items-center justify-between group transition-all hover:from-[#BC13FE]/15">
                            <div className="flex items-center gap-4">
                                <div className="h-12 w-12 rounded-2xl bg-white dark:bg-black/40 flex items-center justify-center border border-slate-200 dark:border-white/5">
                                    <Clock className="h-6 w-6 text-[#BC13FE]" />
                                </div>
                                <div>
                                    <h4 className="text-[11px] font-black text-slate-800 dark:text-white uppercase tracking-[0.2em]">Seguimiento de Tiempo</h4>
                                    <p className="text-[9px] font-bold text-slate-500 dark:text-white/30 uppercase tracking-widest">Protocolo de Eficiencia Activo</p>
                                </div>
                            </div>

                            <TaskTimer
                                taskId={card.id}
                                companyId={card.company_id || (activeCompanyId as string)}
                                showLabel
                                className="bg-white dark:bg-black/20 px-6 py-3 rounded-2xl border border-slate-200 dark:border-white/5"
                            />
                        </div>
                    </SheetHeader>

                    <Separator className="bg-slate-100 dark:bg-white/5" />

                    <div className="space-y-6">
                        <Label className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 dark:text-white/30 flex items-center gap-2 ml-1">
                            <MessageSquare size={14} className="text-primary" /> Discusión Estratégica
                        </Label>

                        <div className="flex gap-4">
                            <Avatar className="h-10 w-10 border border-slate-300 dark:border-white/10 ring-2 ring-primary/20 shadow-lg">
                                <AvatarFallback className="bg-primary/10 text-primary font-black text-[10px]">OS</AvatarFallback>
                            </Avatar>

                            <div className="flex-1 relative">
                                <Textarea
                                    placeholder="Añadir actualización táctica..."
                                    value={comment}
                                    onChange={(e) => setComment(e.target.value)}
                                    className="min-h-[100px] bg-slate-50 dark:bg-white/[0.02] border-slate-200 dark:border-white/5 rounded-2xl focus-visible:ring-primary/40 text-sm p-4 pr-14 transition-all hover:bg-white/[0.04] text-slate-500 dark:text-white/70"
                                />
                                <ActionButton
                                    size="icon"
                                    onClickAsync={async () => {
                                        await postComment();
                                    }}
                                    successText="Comentario enviado"
                                    showSuccessFlash={false}
                                    className="absolute bottom-3 right-3 h-10 w-10 bg-primary text-black hover:bg-primary/90 rounded-xl transition-all shadow-lg shadow-primary/20"
                                >
                                    <Send size={16} />
                                </ActionButton>
                            </div>
                        </div>

                        <div className="space-y-3 bg-slate-50 dark:bg-white/[0.02] border border-slate-300 dark:border-white/10 rounded-2xl p-3">
                            <div className="flex items-center justify-between">
                                <div className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-500 dark:text-white/40">Notas Privadas</div>
                                <Badge className="bg-rose-500/10 text-rose-300 border border-rose-500/20">Confidencial</Badge>
                            </div>
                            <Textarea
                                placeholder="Agrega nota interna privada..."
                                value={privateNote}
                                onChange={(e) => setPrivateNote(e.target.value)}
                                className="min-h-[90px] bg-white dark:bg-black/20 border border-slate-300 dark:border-white/10 rounded-xl text-sm p-3 text-slate-800 dark:text-white outline-none focus:ring-primary/40"
                            />
                            <Button
                                size="sm"
                                className="h-9 rounded-lg bg-[#6B21A8] hover:bg-[#7C3AED] text-white font-black uppercase tracking-widest"
                                onClick={async () => {
                                    if (!privateNote.trim() || !card) return;
                                    const notes = [...privateNotes, `${new Date().toLocaleString()} - ${privateNote.trim()}`];
                                    try {
                                        const cid = resolvedCompanyId;
                                        const res = await fetch(`/api/kanban/cards/${card.id}${cid ? `?companyId=${cid}` : ''}`, {
                                            method: "PATCH",
                                            headers: { "Content-Type": "application/json" },
                                            body: JSON.stringify({ ai_metadata: { ...(card.ai_metadata || {}), private_notes: notes } }),
                                        });
                                        const payload = await res.json().catch(() => null);
                                        if (!res.ok) throw new Error(payload?.error || "Error al guardar nota privada");
                                        setPrivateNotes(notes);
                                        setPrivateNote("");
                                        onUpdate({ ...card, ai_metadata: { ...(card.ai_metadata || {}), private_notes: notes } });
                                        toast.success("Nota privada guardada");
                                    } catch (err: any) {
                                        toast.error(err?.message || "Fallo guardando nota privada");
                                    }
                                }}
                            >
                                Añadir Nota
                            </Button>
                            <div className="space-y-1 max-h-[130px] overflow-y-auto custom-scrollbar">
                                {privateNotes.length === 0 ? <p className="text-[10px] text-slate-500 dark:text-white/30 italic">Aún no hay notas privadas.</p> : privateNotes.slice(-4).reverse().map((n, idx) => (
                                    <div key={`${n}-${idx}`} className="rounded-xl border border-slate-300 dark:border-white/10 bg-slate-100 dark:bg-white/5 p-2 text-[10px] text-slate-200">{n}</div>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-6 pt-4 text-left">
                            {comments.map((c) => (
                                <div key={c.id} className="flex gap-4 group">
                                    <Avatar className="h-9 w-9 border border-slate-200 dark:border-white/5 relative overflow-hidden">
                                        <AvatarImage src={c.user?.image} alt={c.user?.name || "User"} />
                                        <AvatarFallback className="bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-white/40 font-bold text-[8px]">
                                            {c.user?.name?.substring(0, 2).toUpperCase() || "US"}
                                        </AvatarFallback>
                                    </Avatar>

                                    <div className="flex-1 space-y-2">
                                        <div className="flex items-center justify-between">
                                            <span className="text-[10px] font-black text-slate-800 dark:text-white uppercase tracking-widest bg-slate-100 dark:bg-white/5 px-2 py-0.5 rounded-md">
                                                {c.user?.name || "Operador"}
                                            </span>
                                            <span className="text-[8px] font-black text-slate-500 dark:text-white/20 uppercase tracking-tighter">
                                                {c.created_at ? format(new Date(c.created_at), "HH:mm · dd MMM", { locale: es }) : ""}
                                            </span>
                                        </div>
                                        <div className="p-5 bg-white/[0.01] border border-slate-200 dark:border-white/5 rounded-3xl group-hover:bg-white/[0.03] group-hover:border-slate-300 dark:border-white/10 transition-all">
                                            <p className="text-xs text-slate-500 dark:text-white/70 leading-relaxed font-medium">{c.content}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="p-8 border-t border-slate-200 dark:border-white/5 bg-white/[0.01] flex items-center justify-between mt-auto backdrop-blur-3xl">
                    <div className="flex items-center gap-4">
                        <ActionButton
                            requiredLevel={7}
                            variant="ghost"
                            size="sm"
                            className="h-10 px-6 rounded-xl text-primary hover:bg-primary/10 font-black text-[10px] uppercase tracking-[0.2em] gap-3 border border-primary/10 transition-all"
                            onClickAsync={async () => {
                                const res = await fetch(`/api/kanban/cards/${card.id}/calendar-sync`, { method: "POST" });
                                const json = await res.json().catch(() => null);
                                if (!res.ok) throw new Error(json?.error || "Error en sincronización");
                                onUpdate({ ...card, calendar_meta: json?.data?.calendar_meta ?? json?.calendar_meta });
                            }}
                            successText="Sync OK"
                        >
                            <CalendarIcon size={14} />
                            {card.calendar_meta?.status === "pending_sync" ? "Sync pending..." : "Sync Calendar"}
                        </ActionButton>
                    </div>

                    <ActionButton
                        requiredLevel={7}
                        variant="ghost"
                        size="sm"
                        className="h-10 px-6 rounded-xl text-rose-500 hover:bg-rose-500/10 font-black text-[10px] uppercase tracking-[0.2em] gap-3 border border-rose-500/10 transition-all"
                        confirm={{
                            title: "Borrado Táctico",
                            body: "¿Estás seguro de que quieres eliminar esta operación? Esta acción es irreversible.",
                        }}
                        onClickAsync={async () => {
                            const cid = resolvedCompanyId;
                            const res = await fetch(`/api/kanban/cards/${card.id}${cid ? `?companyId=${cid}` : ''}`, {
                                method: "DELETE"
                            });
                            if (!res.ok) {
                                const json = await res.json().catch(() => null);
                                throw new Error(json?.error || "Fallo al eliminar");
                            }
                            toast.success("Operación eliminada del sistema");
                            onDelete?.(card.id);
                            onClose();
                        }}
                    >
                        <Trash2 size={14} /> Eliminar
                    </ActionButton>
                </div>
            </SheetContent>
        </Sheet>
    );
}