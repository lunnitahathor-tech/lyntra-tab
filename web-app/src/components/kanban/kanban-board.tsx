"use client";

import { useState, useCallback, useMemo, useEffect } from "react";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

import { GanttChart } from "./gantt-chart";
import { NotesView } from "./notes-view";
import { TaskSheet } from "./task-sheet";
import { TaskDetailModal } from "./TaskDetailModal";
import { TrelloView } from "./TrelloView";
import { SprintView } from "./sprint-view";
import { TeamMembersProvider } from "@/contexts/TeamMembersContext";
import { supabase } from "@/lib/supabase";
import { CreateBoardModal } from "./create-board-modal";

import {
    Plus,
    Kanban,
    GanttChart as GanttChartIcon,
    Search,
    Notebook,
    Filter,
    User as UserIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import type { KanbanBoard as KanbanBoardType, KanbanColumn as KanbanColumnType, KanbanCard as KanbanCardType } from "@/types/kanban";

interface BoardData {
    id: string;
    name: string;
    company_id: string;
    color?: string | null;
    columns: KanbanColumnType[];
    cards: (KanbanCardType & { progress?: number; is_private?: boolean })[];
}

export function KanbanBoard({ initialData, canEdit }: { initialData: BoardData; canEdit: boolean }) {
    const [cards, setCards] = useState<BoardData["cards"]>(initialData.cards);
    const [view, setView] = useState<"kanban" | "gantt" | "notes">("kanban");
    const [selectedCompany, setSelectedCompany] = useState("all");
    const [isTaskSheetOpen, setIsTaskSheetOpen] = useState(false);
    const [activeColumnId, setActiveColumnId] = useState<string | null>(null);
    const [selectedCard, setSelectedCard] = useState<any | null>(null);
    const [boards, setBoards] = useState<any[]>([]);
    const [companies, setCompanies] = useState<any[]>([]);
    const [onlyMyTasks, setOnlyMyTasks] = useState(false);
    const [priorityFilter, setPriorityFilter] = useState<string>("all");

    const boardColor = initialData.color || "#BC13FE";

    useEffect(() => {
        const fetchMeta = async () => {
            try {
                const [bRes, cRes] = await Promise.all([
                    fetch('/api/kanban/boards'),
                    fetch('/api/kanban/companies')
                ]);
                if (bRes.ok) {
                    const bJson = await bRes.json();
                    setBoards(bJson.data || bJson);
                }
                if (cRes.ok) {
                    const cJson = await cRes.json();
                    setCompanies(cJson.data || cJson);
                }
            } catch (err) {
                console.error("Meta fetch error:", err);
            }
        };
        fetchMeta();

        const channel = (supabase
            .channel(`kanban-sync-${initialData.id}`) as any)
            .on(
                "postgres_changes",
                { event: "*", table: "eth_kanban_tasks", filter: `board_id=eq.${initialData.id}` },
                (payload: any) => {
                    const { eventType, new: newRecord, old: oldRecord } = payload;
                    if (eventType === 'INSERT') {
                        setCards(prev => [...prev, newRecord]);
                    } else if (eventType === 'UPDATE') {
                        setCards(prev => prev.map(c => c.id === newRecord.id ? { ...c, ...newRecord } : c));
                    } else if (eventType === 'DELETE') {
                        setCards(prev => prev.filter(c => c.id !== oldRecord.id));
                    }
                })
            .subscribe();

        return () => { supabase.removeChannel(channel); };
    }, [initialData.id]);

    const [searchQuery, setSearchQuery] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");

    useEffect(() => {
        const timer = setTimeout(() => setDebouncedSearch(searchQuery), 300);
        return () => clearTimeout(timer);
    }, [searchQuery]);

    // ── KEYBOARD SHORTCUTS ──
    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            const target = e.target as HTMLElement;
            const isInput = target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable;

            if (e.key === "Escape") {
                if (selectedCard) { setSelectedCard(null); return; }
                if (isTaskSheetOpen) { setIsTaskSheetOpen(false); return; }
            }

            if (isInput) return;

            if (e.key === "/" || e.key === "s") {
                e.preventDefault();
                const searchInput = document.getElementById("kanban-search");
                searchInput?.focus();
            }
            if (e.key === "n" || e.key === "N") {
                e.preventDefault();
                if (canEdit) {
                    setActiveColumnId(columns[0]?.id || null);
                    setIsTaskSheetOpen(true);
                }
            }
        };
        document.addEventListener("keydown", handler);
        return () => document.removeEventListener("keydown", handler);
    }, [selectedCard, isTaskSheetOpen, canEdit]);

    const columns = useMemo(() => {
        return [...initialData.columns].sort((a, b) => a.position - b.position);
    }, [initialData.columns]);

    const filteredCards = useMemo(() => {
        return cards.filter(c => {
            const matchesCompany = selectedCompany === "all" || c.company_id === selectedCompany;
            const matchesSearch = !debouncedSearch ||
                c.title.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
                c.description?.toLowerCase().includes(debouncedSearch.toLowerCase());
            const matchesPriority = priorityFilter === "all" || c.priority === priorityFilter;
            return matchesCompany && matchesSearch && matchesPriority;
        });
    }, [cards, selectedCompany, debouncedSearch, priorityFilter]);

    return (
        <div className="flex flex-col h-[calc(100vh-8rem)] bg-slate-50/50 dark:bg-black/40 backdrop-blur-3xl border border-white/40 dark:border-white/10 rounded-[2.5rem] overflow-hidden select-none shadow-[0_8px_32px_rgba(31,38,135,0.07)] dark:shadow-[0_20px_80px_rgba(0,0,0,0.8)] relative">
            <div className="absolute inset-0 bg-gradient-to-br from-[#7c5cfc]/5 to-transparent pointer-events-none" />

            {/* ── ULTRA-COMPACT HEADER ── */}
            <header className="h-16 border-b border-white/30 dark:border-white/10 bg-white/40 dark:bg-black/40 backdrop-blur-md flex items-center justify-between px-6 shrink-0 relative z-50">
                <div className="flex items-center gap-5">
                    {/* Board indicator */}
                    <div className="flex items-center gap-2.5">
                        <div
                            className="h-3.5 w-1 rounded-full bg-[#C448FA] shadow-sm dark:shadow-[0_0_10px_#C448FA]"
                        />
                        <h1 className="text-[10px] font-black text-slate-800 dark:text-white uppercase tracking-[0.3em]">Zona de Trabajo</h1>
                    </div>

                    {/* View Toggle */}
                    <nav className="flex items-center bg-white/[0.04] p-0.5 rounded-lg border border-white/[0.06]">
                        {[
                            { id: 'kanban', label: 'Kanban', icon: Kanban },
                            { id: 'gantt', label: 'Gantt', icon: GanttChartIcon },
                            { id: 'notes', label: 'Notas', icon: Notebook }
                        ].map((btn) => (
                            <button
                                key={btn.id}
                                onClick={() => setView(btn.id as any)}
                                className={cn(
                                    "px-4 py-1.5 rounded-lg flex items-center gap-2 transition-all duration-300",
                                    view === btn.id
                                        ? "bg-white text-black text-[9px] font-black uppercase tracking-widest shadow-xl"
                                        : "text-white hover:text-slate-700 dark:text-slate-700 dark:text-white/ text-[9px] font-bold uppercase tracking-widest"
                                )}
                            >
                                <btn.icon className="h-3 w-3" />
                                {btn.label}
                            </button>
                        ))}
                    </nav>
                </div>

                <div className="flex items-center gap-3">
                    {/* Company Filter */}
                    <Select value={selectedCompany} onValueChange={setSelectedCompany}>
                        <SelectTrigger className="w-[160px] h-8 bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 text-[8px] font-black uppercase tracking-widest rounded-xl focus:ring-0 text-slate-800 dark:text-white">
                            <SelectValue placeholder="EMPRESA" />
                        </SelectTrigger>
                        <SelectContent className="bg-[#111] border-slate-300 dark:border-white/10 rounded-xl text-white">
                            <SelectItem value="all" className="text-[9px] font-bold uppercase tracking-widest">Global</SelectItem>
                            {companies.map(c => (
                                <SelectItem key={c.id} value={c.id} className="text-[9px] font-bold uppercase tracking-widest">
                                    {c.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    {/* Priority Filter */}
                    <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                        <SelectTrigger className="w-[120px] h-8 bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 text-[8px] font-black uppercase tracking-widest rounded-xl focus:ring-0 text-slate-800 dark:text-white">
                            <SelectValue placeholder="PRIORIDAD" />
                        </SelectTrigger>
                        <SelectContent className="bg-[#111] border-slate-300 dark:border-white/10 rounded-xl text-white">
                            <SelectItem value="all" className="text-[9px] font-bold uppercase">Todas</SelectItem>
                            <SelectItem value="URGENT" className="text-[9px] font-bold uppercase text-red-400">Urgente</SelectItem>
                            <SelectItem value="HIGH" className="text-[9px] font-bold uppercase text-orange-400">Alta</SelectItem>
                            <SelectItem value="MEDIUM" className="text-[9px] font-bold uppercase text-amber-400">Media</SelectItem>
                            <SelectItem value="LOW" className="text-[9px] font-bold uppercase text-sky-400">Baja</SelectItem>
                        </SelectContent>
                    </Select>

                    {/* Search */}
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 dark:text-slate-500 dark:text-white/" />
                        <input
                            id="kanban-search"
                            type="text"
                            placeholder="Buscar... ( / )"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="h-8 pl-10 pr-4 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-[10px] font-bold text-white focus:outline-none focus:ring-2 focus:ring-[#C448FA]/50 w-40 transition-all focus:w-64 placeholder:text-slate-500 dark:text-slate-500 dark:text-white/"
                        />
                    </div>

                    {/* Action Buttons */}
                    {canEdit && (
                        <div className="flex items-center gap-2">
                            <CreateBoardModal variant="compact" />

                            <Button
                                onClick={() => {
                                    setActiveColumnId(columns[0]?.id || null);
                                    setIsTaskSheetOpen(true);
                                }}
                                style={{
                                    backgroundColor: boardColor,
                                    boxShadow: `0 4px 12px ${boardColor}33`
                                }}
                                className="h-7 hover:opacity-90 text-slate-800 dark:text-white text-[8px] font-black uppercase tracking-widest px-3 rounded-md gap-1.5 transition-all active:scale-95 border-none"
                            >
                                <Plus className="h-3 w-3" /> Nueva ( N )
                            </Button>
                        </div>
                    )}
                </div>
            </header>

            {/* ── MAIN CONTENT ── */}
            <main className="flex-1 overflow-hidden relative">
                <TeamMembersProvider>
                    {view === "kanban" ? (
                        <TrelloView
                            key={`${selectedCompany}-${debouncedSearch}-${priorityFilter}`}
                            initialColumns={columns}
                            initialCards={filteredCards as any}
                            boardId={initialData.id}
                            companyId={initialData.company_id}
                            canEdit={canEdit}
                            searchQuery={debouncedSearch}
                            onCardClick={setSelectedCard}
                            onNewTask={(colId) => {
                                setActiveColumnId(colId || columns[0]?.id || null);
                                setIsTaskSheetOpen(true);
                            }}
                        />
                    ) : view === "gantt" ? (
                        <div className="h-full overflow-y-auto p-6 space-y-10 bg-white dark:bg-black/50 custom-scrollbar">
                            <div className="h-[550px] shrink-0">
                                <GanttChart cards={filteredCards as any} columns={columns} />
                            </div>
                            <div className="pb-12">
                                <SprintView
                                    cards={filteredCards.map(c => ({
                                        ...c,
                                        column_name: columns.find(col => col.id === c.column_id)?.name || "Sin estado"
                                    })) as any}
                                    sprintName="Plani-Sprint Q1"
                                />
                            </div>
                        </div>
                    ) : (
                        <NotesView companyId={initialData.company_id} />
                    )}
                </TeamMembersProvider>
            </main>

            {/* ── OVERLAYS ── */}
            <TaskSheet
                isOpen={isTaskSheetOpen}
                onClose={() => {
                    setIsTaskSheetOpen(false);
                    setActiveColumnId(null);
                }}
                columnId={activeColumnId || columns[0]?.id || ""}
                boardId={initialData.id}
                companyId={initialData.company_id}
                onSuccess={(newCard) => setCards(prev => [...prev, newCard])}
            />

            <TaskDetailModal
                card={selectedCard}
                isOpen={!!selectedCard}
                onClose={() => setSelectedCard(null)}
                onUpdate={(updated: any) => {
                    setCards(prev => updated
                        ? prev.map(c => c.id === updated.id ? updated : c)
                        : prev.filter(c => c.id !== selectedCard.id)
                    );
                }}
                onDelete={(cardId: string) => {
                    setCards(prev => prev.filter(c => c.id !== cardId));
                    setSelectedCard(null);
                }}
            />
        </div>
    );
}
