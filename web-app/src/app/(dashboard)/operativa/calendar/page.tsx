"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import {
    format,
    addMonths,
    subMonths,
    startOfMonth,
    endOfMonth,
    startOfWeek,
    endOfWeek,
    isSameMonth,
    isSameDay,
    addDays,
    parseISO,
    isValid,
} from "date-fns";
import { es } from "date-fns/locale";
import {
    ChevronLeft,
    ChevronRight,
    Calendar as CalendarIcon,
    Plus,
    Search,
    Layers,
    LayoutGrid,
    ListTodo,
    Clock,
    Tag,
    AlertCircle,
    Settings2,
    Trash2,
    Sparkles,
    Wallet,
    Bell,
    Users,
    FileCheck,
    ArrowRight,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { useCompany } from "@/contexts/CompanyContext";
import { toast } from "sonner";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { useRouter } from "next/navigation";

// ── TYPES ──
type EventType =
    | "meeting"
    | "reminder"
    | "deadline"
    | "task"
    | "finance"
    | "compliance"
    | "custom";

type EventStatus =
    | "pending"
    | "scheduled"
    | "done"
    | "cancelled"
    | "overdue";

type EventPriority = "low" | "medium" | "high" | "critical";

interface CalendarEvent {
    id?: string;
    title: string;
    description?: string;
    event_type: EventType;
    status: EventStatus;
    priority?: EventPriority;
    start_date: string;
    end_date?: string;
    all_day: boolean;
    company_id?: string | null;
    assigned_user_id?: string | null;
    tags?: string[];
    color?: string | null;
}

const EVENT_TYPE_CONFIG: Record<
    EventType,
    { color: string; bg: string; label: string; icon: React.ReactNode }
> = {
    meeting: {
        color: "#3B82F6",
        bg: "bg-blue-600 text-white border-blue-400 font-black",
        label: "Reunión",
        icon: <Users size={10} className="shrink-0" />,
    },
    reminder: {
        color: "#F59E0B",
        bg: "bg-amber-500 text-white border-amber-400 font-black",
        label: "Recordatorio",
        icon: <Bell size={10} className="shrink-0" />,
    },
    deadline: {
        color: "#EF4444",
        bg: "bg-rose-600 text-white border-rose-400 font-black shadow-lg shadow-rose-900/20",
        label: "Vencimiento",
        icon: <AlertCircle size={10} className="shrink-0" />,
    },
    task: {
        color: "#BC13FE",
        bg: "bg-[#BC13FE] text-white border-[#A311DB] font-black shadow-lg shadow-[#BC13FE]/20",
        label: "Tarea",
        icon: <Sparkles size={10} className="shrink-0" />,
    },
    finance: {
        color: "#10B981",
        bg: "bg-emerald-600 text-white border-emerald-400 font-black",
        label: "Finanzas",
        icon: <Wallet size={10} className="shrink-0" />,
    },
    compliance: {
        color: "#6366F1",
        bg: "bg-indigo-600 text-white border-indigo-400 font-black",
        label: "Legal",
        icon: <FileCheck size={10} className="shrink-0" />,
    },
    custom: {
        color: "#64748B",
        bg: "bg-slate-600 text-white border-slate-400 font-black",
        label: "Otro",
        icon: <Tag size={10} className="shrink-0" />,
    },
};

const createNewEvent = (): CalendarEvent => ({
    title: "",
    event_type: "meeting",
    status: "scheduled",
    start_date: format(new Date(), "yyyy-MM-dd"),
    all_day: true,
    description: "",
});

const safeParseDate = (value?: string | null) => {
    if (!value) return new Date();
    const parsed = parseISO(value);
    return isValid(parsed) ? parsed : new Date();
};

export default function CalendarPage() {
    const router = useRouter();
    const [currentDate, setCurrentDate] = useState(new Date());
    const [view, setView] = useState<"month" | "week" | "agenda">("month");
    const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
    const [isSheetOpen, setIsSheetOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [typeFilter, setTypeFilter] = useState<string>("all");
    const [loading, setLoading] = useState(false);

    const { activeCompanyId, activeCompany } = useCompany();
    const [events, setEvents] = useState<CalendarEvent[]>([]);
    const [isSaving, setIsSaving] = useState(false);

    const handleBack = () => router.push('/operativa');

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const eventUrl = activeCompanyId && activeCompanyId !== "all"
                ? `/api/operativa/calendar/events?companyId=${activeCompanyId}`
                : `/api/operativa/calendar/events`;

            const res = await fetch(eventUrl, { cache: "no-store" });
            if (!res.ok) throw new Error(`Error HTTP ${res.status}`);
            const persistResult = await res.json();

            let kanbanResult = { success: false, data: [] as any[] };
            try {
                const kanbanUrl = activeCompanyId && activeCompanyId !== "all"
                    ? `/api/kanban/all-cards?companyId=${activeCompanyId}`
                    : `/api/kanban/all-cards`;
                const kanbanRes = await fetch(kanbanUrl, { cache: "no-store" });
                if (kanbanRes.ok) kanbanResult = await kanbanRes.json();
            } catch (e) {}

            let fiscalResult = { success: false, data: [] as any[] };
            try {
                const fiscalUrl = activeCompanyId && activeCompanyId !== "all"
                    ? `/api/fiscalidad-compliance/calendar/events?companyId=${activeCompanyId}`
                    : `/api/fiscalidad-compliance/calendar/events`;
                const fiscalRes = await fetch(fiscalUrl, { cache: "no-store" });
                if (fiscalRes.ok) fiscalResult = await fiscalRes.json();
            } catch (e) {}

            const persistentEvents: CalendarEvent[] = (persistResult.data || []).map((e: any) => ({
                ...e,
                event_type: e.event_type || "custom",
                status: e.status || "scheduled",
                all_day: typeof e.all_day === "boolean" ? e.all_day : false,
            }));

            const kanbanEvents: CalendarEvent[] = (kanbanResult.data || [])
                .filter((c: any) => c?.due_date)
                .map((c: any) => ({
                    id: `kanban-${c.id}`,
                    title: `[${c.eth_kanban_boards?.name || "Tablero"}] ${c.title}`,
                    description: c.description,
                    event_type: "task",
                    status: c.status === "DONE" ? "done" : "scheduled",
                    start_date: c.due_date,
                    all_day: true,
                }));

            const fiscalEvents: CalendarEvent[] = (fiscalResult.data || []).map((fe: any) => ({
                id: `fiscal-${fe.id}`,
                title: `[FISCAL] ${fe.model} - ${fe.label}`,
                description: `${fe.type} | Importe: ${fe.amount || 'N/A'}`,
                event_type: "compliance",
                status: fe.status === 'Done' ? 'done' : 'scheduled',
                start_date: fe.due_date,
                all_day: true,
            }));

            setEvents([...persistentEvents, ...kanbanEvents, ...fiscalEvents]);
        } catch (err: any) {
            toast.error("Error al sincronizar eventos: " + err.message);
        } finally {
            setLoading(false);
        }
    }, [activeCompanyId]);

    useEffect(() => {
        fetchData();
    }, [fetchData, currentDate]);

    const filteredEvents = useMemo(() => {
        return events.filter((e) => {
            const matchSearch = e.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                e.description?.toLowerCase().includes(searchQuery.toLowerCase());
            const matchType = typeFilter === "all" || e.event_type === typeFilter;
            return matchSearch && matchType;
        });
    }, [events, searchQuery, typeFilter]);

    // ✅ MÉTRICAS REALES (REAL DATA)
    const metrics = useMemo(() => {
        const today = new Date();
        const todayEvents = events.filter(e => isSameDay(safeParseDate(e.start_date), today)).length;
        const pendingEvents = events.filter(e => (e.status === "pending" || e.status === "scheduled") && safeParseDate(e.start_date) >= today).length;
        return {
            today: todayEvents,
            pending: pendingEvents,
            sync: loading ? "..." : "SINC."
        };
    }, [events, loading]);

    const days = useMemo(() => {
        const monthStart = startOfMonth(currentDate);
        const monthEnd = endOfMonth(monthStart);
        const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
        const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });
        const calendarDays = [];
        let day = startDate;
        while (day <= endDate) {
            calendarDays.push(day);
            day = addDays(day, 1);
        }
        return calendarDays;
    }, [currentDate]);

    const isKanbanEvent = !!selectedEvent?.id?.startsWith("kanban-");
    const isExistingPersistentEvent = !!selectedEvent?.id && !isKanbanEvent;

    const handleOpenNewEvent = () => {
        setSelectedEvent(createNewEvent());
        setIsSheetOpen(true);
    };

    const handleDeleteEvent = async () => {
        if (!selectedEvent?.id || isKanbanEvent) return;
        try {
            setLoading(true);
            const res = await fetch(`/api/operativa/calendar/events/${selectedEvent.id}`, { method: "DELETE" });
            if (!res.ok) throw new Error("Error al eliminar");
            toast.success("Evento eliminado");
            setEvents((prev) => prev.filter((e) => e.id !== selectedEvent.id));
            setIsSheetOpen(false);
        } catch (err: any) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSaveEvent = async (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!selectedEvent || isSaving) return;
        try {
            setIsSaving(true);
            const isNew = !selectedEvent.id;
            const payload = { ...selectedEvent, company_id: activeCompanyId === "all" ? null : activeCompanyId };
            if (isNew) delete (payload as any).id;

            const url = isNew ? `/api/operativa/calendar/events` : `/api/operativa/calendar/events/${selectedEvent.id}`;
            const res = await fetch(url, {
                method: isNew ? "POST" : "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            const result = await res.json();
            if (!res.ok) throw new Error(result.error || "Error");
            toast.success(isNew ? "Creado" : "Sincronizado");
            fetchData();
            setIsSheetOpen(false);
        } catch (err: any) {
            toast.error(err.message);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <EnterprisePageTemplate
            title="Calendario Operativo"
            description="EcoStream Energy · Intelligence Fabric & Event Management · Abr 2026"
            breadcrumb={["Operativa", "Calendario"]}
            headerMetrics={
                <div className="flex gap-12">
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-[#BC13FE]">Eventos Hoy</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white">{metrics.today}</div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-emerald-500">Sincronización</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">{metrics.sync}</div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-amber-500">Pendientes</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white">{metrics.pending}</div>
                    </div>
                </div>
            }
            actions={
                <div className="flex items-center gap-3">
                    <Button variant="ghost" onClick={handleBack} className="h-10 px-4 text-slate-500 hover:text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 rounded-xl flex items-center gap-2 transition-all">
                        <ChevronLeft size={16} />
                        <span className="text-[10px] font-black uppercase tracking-widest">Atrás</span>
                    </Button>
                    <div className="flex items-center bg-slate-100/50 dark:bg-white/5 p-1 rounded-xl border border-slate-200 dark:border-white/10">
                        {[{ id: "month", label: "Mes" }, { id: "week", label: "Semana" }, { id: "agenda", label: "Agenda" }].map((item) => (
                            <Button
                                key={item.id}
                                size="sm"
                                onClick={() => setView(item.id as any)}
                                className={cn(
                                    "h-8 px-4 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all",
                                    view === item.id ? "bg-[#BC13FE] text-white shadow-lg shadow-[#BC13FE]/20" : "bg-transparent text-slate-500"
                                )}
                            >
                                {item.label}
                            </Button>
                        ))}
                    </div>
                    <Button onClick={handleOpenNewEvent} className="h-12 bg-[#BC13FE] hover:bg-[#A311DB] text-white text-[10px] font-black uppercase italic tracking-widest px-8 rounded-xl gap-2 shadow-lg shadow-[#BC13FE]/20 hover:scale-105 transition-all">
                        <Plus size={16} /> Nuevo Evento
                    </Button>
                </div>
            }
        >
            <div className="flex flex-col h-full space-y-8">
                <div className="flex items-center justify-between px-2">
                    <div className="flex items-center gap-4">
                        <div className="flex items-center bg-slate-100/50 dark:bg-white/5 p-1 rounded-xl border border-slate-200 dark:border-white/10">
                            <Button variant="ghost" size="icon" onClick={() => setCurrentDate(subMonths(currentDate, 1))} className="h-8 w-8"><ChevronLeft size={14} /></Button>
                            <div className="px-4 text-[10px] font-black uppercase tracking-widest min-w-[120px] text-center">{format(currentDate, "MMMM yyyy", { locale: es })}</div>
                            <Button variant="ghost" size="icon" onClick={() => setCurrentDate(addMonths(currentDate, 1))} className="h-8 w-8"><ChevronRight size={14} /></Button>
                        </div>
                        <Button variant="ghost" onClick={() => setCurrentDate(new Date())} className="h-10 px-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Hoy</Button>
                    </div>
                    <div className="relative group">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                        <Input placeholder="BUSCAR EVENTO..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="h-10 w-64 pl-10 rounded-xl text-[10px] font-bold bg-slate-100/50 dark:bg-white/5 border-slate-200" />
                    </div>
                </div>

                <div className="flex-1 min-h-[600px] border border-slate-200 dark:border-white/5 rounded-[2.5rem] overflow-hidden bg-slate-50 dark:bg-slate-900/40 backdrop-blur-3xl relative shadow-2xl">
                    {/* ✅ Tonos Azules de Fondo (Restore Blue Tone Console) */}
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-600/[0.03] via-transparent to-blue-500/[0.05] pointer-events-none" />
                    
                    {view === "month" && (
                        <div className="grid grid-cols-7 h-full text-center relative z-10">
                            {["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"].map((d, di) => (
                                <div key={d} className={cn(
                                    "py-6 border-b border-r border-[#BC13FE]/30 text-[10px] font-black uppercase tracking-widest transition-all",
                                    di < 5 ? "bg-[#BC13FE]/20 text-[#A311DB] ring-1 ring-inset ring-[#BC13FE]/20 shadow-inner" : "bg-slate-100/5 dark:bg-white/5 text-slate-400"
                                )}>
                                    {d}
                                </div>
                            ))}
                            {days.map((day, i) => {
                                const dayEvents = filteredEvents.filter(e => isSameDay(safeParseDate(e.start_date), day));
                                const isMonday = i % 7 === 0;
                                const isWeekend = i % 7 === 5 || i % 7 === 6;
                                return (
                                    <div key={i} className={cn(
                                        "p-5 border-r border-b border-slate-200 dark:border-white/5 min-h-[140px] relative transition-all hover:bg-[#BC13FE]/10 group/cell",
                                        !isSameMonth(day, currentDate) && "opacity-20 grayscale",
                                        isWeekend && "bg-slate-100/20 dark:bg-white/[0.01]"
                                    )}>
                                        <div className={cn(
                                            "text-[12px] font-black mb-4 transition-transform group-hover/cell:scale-110",
                                            isSameDay(day, new Date()) ? "text-[#BC13FE] scale-150 inline-block bg-white dark:bg-black px-2 py-1 rounded-lg shadow-[0_0_20px_rgba(188,19,254,0.3)] border border-[#BC13FE]/30" : "text-slate-400 dark:text-white/30"
                                        )}>
                                            {format(day, "d")}
                                        </div>
                                        <div className="space-y-1.5 pb-8 overflow-hidden">
                                            {dayEvents.slice(0, 4).map((e, ei) => (
                                                <div 
                                                    key={ei} 
                                                    onClick={() => { setSelectedEvent(e); setIsSheetOpen(true); }} 
                                                    className={cn(
                                                        "px-3 py-2 rounded-xl text-[9px] font-black uppercase truncate cursor-pointer transition-all hover:translate-x-1 active:scale-95 shadow-md border border-white/10 ring-1 ring-inset ring-white/20",
                                                        EVENT_TYPE_CONFIG[e.event_type].bg
                                                    )}
                                                >
                                                    {e.title}
                                                </div>
                                            ))}
                                            {dayEvents.length > 4 && (
                                                <div className="text-[8px] font-black text-[#BC13FE] tracking-widest uppercase mt-2 bg-[#BC13FE]/10 px-2 py-0.5 rounded-full inline-block">
                                                    + {dayEvents.length - 4} Eventos
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                    {view !== "month" && <div className="p-32 text-center text-[#BC13FE] uppercase font-black tracking-[0.4em] animate-pulse">Analizando Vista {view}...</div>}
                </div>
            </div>

            <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
                <SheetContent side="right" className="w-full sm:max-w-xl p-0 border-l border-slate-200 dark:border-white/10 bg-white dark:bg-[#030303] backdrop-blur-3xl overflow-y-auto">
                    <SheetHeader className="p-10 border-b border-slate-200 dark:border-white/10">
                        <SheetTitle className="text-3xl font-black uppercase italic italic tracking-tighter text-slate-800 dark:text-white">
                            {selectedEvent?.id ? "Detalle del" : "Nuevo"} <span className="text-[#BC13FE]">Evento</span>
                        </SheetTitle>
                    </SheetHeader>
                    <div className="p-10 space-y-8">
                         <div className="space-y-4">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Título del Evento</Label>
                            <Input value={selectedEvent?.title ?? ""} onChange={e => setSelectedEvent(prev => prev ? {...prev, title: e.target.value} : null)} className="h-14 rounded-2xl bg-slate-100/50 dark:bg-white/5 border-slate-200 text-xl font-black italic uppercase" />
                        </div>
                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-4">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Tipo de Red</Label>
                                <Select value={selectedEvent?.event_type} onValueChange={v => setSelectedEvent(prev => prev ? {...prev, event_type: v as any} : null)}>
                                    <SelectTrigger className="h-14 rounded-2xl bg-slate-100/50 dark:bg-white/5 border-slate-200"><SelectValue /></SelectTrigger>
                                    <SelectContent>{Object.entries(EVENT_TYPE_CONFIG).map(([k, v]) => <SelectItem key={k} value={k}>{v.label}</SelectItem>)}</SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-4">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Fecha</Label>
                                <Input type="date" value={selectedEvent?.start_date ? format(safeParseDate(selectedEvent.start_date), "yyyy-MM-dd") : ""} onChange={e => setSelectedEvent(prev => prev ? {...prev, start_date: e.target.value} : null)} className="h-14 rounded-2xl bg-slate-100/50 dark:bg-white/5 border-slate-200" />
                            </div>
                        </div>
                        <div className="space-y-4">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Descripción</Label>
                            <textarea value={selectedEvent?.description ?? ""} onChange={e => setSelectedEvent(prev => prev ? {...prev, description: e.target.value} : null)} className="w-full min-h-[120px] p-6 rounded-2xl bg-slate-100/50 dark:bg-white/5 border border-slate-200 text-sm" />
                        </div>
                    </div>
                    <div className="p-10 border-t border-slate-200 dark:border-white/10 flex gap-4">
                        <Button variant="ghost" onClick={() => setIsSheetOpen(false)} className="flex-1 h-14 rounded-2xl uppercase font-black text-[10px]">Cerrar</Button>
                        {!isKanbanEvent && (
                            <Button 
                                onClick={handleSaveEvent} 
                                className="flex-[2] h-14 rounded-2xl bg-[#BC13FE] text-white uppercase font-black text-[10px] tracking-widest shadow-lg shadow-[#BC13FE]/20 hover:scale-[1.02] active:scale-95 transition-all"
                            >
                                {isSaving ? "Guardando..." : selectedEvent?.id ? "Actualizar" : "Crear Evento"}
                            </Button>
                        )}
                        {isExistingPersistentEvent && (
                            <Button variant="destructive" onClick={handleDeleteEvent} className="h-14 w-14 rounded-2xl hover:scale-105 active:scale-95 transition-all outline-none">
                                <Trash2 size={18} />
                            </Button>
                        )}
                    </div>
                </SheetContent>
            </Sheet>
        </EnterprisePageTemplate>
    );
}