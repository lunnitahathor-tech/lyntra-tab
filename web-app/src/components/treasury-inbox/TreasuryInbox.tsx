"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
    Inbox,
    Search,
    LifeBuoy,
    CheckCircle2
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { AlertSeverity, TreasuryAlert } from "./types";
import { AlertList } from "./AlertList";
import { AlertDetail } from "./AlertDetail";
import { format } from "date-fns";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

// ── MOCK DATA ──

import { useCompany } from "@/contexts/CompanyContext";
import { useUser } from "@/contexts/UserContext";

const SEVERITY_MAP: Record<string, AlertSeverity> = {
    "CRITICAL": "CRITICAL",
    "HIGH": "WARNING",
    "MEDIUM": "OPERATIVE",
    "LOW": "INFO"
};

export function TreasuryInbox() {
    const { activeCompanyId, setActiveCompanyId } = useCompany();
    const { user } = useUser();
    const [alerts, setAlerts] = useState<TreasuryAlert[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedIndex, setSelectedIndex] = useState(0);
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("all");
    const selectedCompanyId = activeCompanyId || "all";
    const setSelectedCompanyId = (value: string) => setActiveCompanyId(value === "all" ? "all" : value);

    const fetchTasks = async () => {
        setLoading(true);
        try {
            const url = activeCompanyId && activeCompanyId !== "all" 
                ? `/api/kanban/all-cards?companyId=${activeCompanyId}`
                : `/api/kanban/all-cards`;
            
            const res = await fetch(url);
            if (!res.ok) throw new Error("Error fetching tasks");
            
            const { data } = await res.json();
            const mapped: TreasuryAlert[] = (data || []).map((t: any) => ({
                id: t.id,
                title: t.title,
                description: t.description,
                severity: SEVERITY_MAP[t.priority] || "OPERATIVE",
                category: "GENERAL",
                type: "task",
                currency: "EUR",
                company_id: t.company_id,
                company_name: t.eth_kanban_boards?.name || "Operativa",
                due_date: t.due_date,
                created_at: t.created_at,
                created_by_ai: false,
                status: t.status === "DONE" ? "RESOLVED" : "OPEN",
                user_assigned_id: t.assignee_id,
                assigned_to_me: t.assignee_id === user?.id,
                kanban_board_id: t.board_id,
                kanban_column_id: t.column_id
            }));
            
            setAlerts(mapped);
        } catch (err: any) {
            toast.error("Error al cargar tareas: " + err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTasks();
    }, [activeCompanyId]);

    const companies = useMemo(() => {
        const unique = new Map();
        alerts.forEach(a => unique.set(a.company_id, a.company_name));
        return Array.from(unique.entries()).map(([id, name]) => ({ id, name }));
    }, [alerts]);

    const filteredAlerts = useMemo(() => {
        return alerts.filter(a => {
            const matchSearch = a.title.toLowerCase().includes(search.toLowerCase()) ||
                a.company_name.toLowerCase().includes(search.toLowerCase()) ||
                a.id.toLowerCase().includes(search.toLowerCase());
            const matchFilter = filter === "all" ||
                (filter === "critical" && a.severity === "CRITICAL") ||
                (filter === "assigned" && a.assigned_to_me);
            
            return matchSearch && matchFilter;
        });
    }, [alerts, search, filter]);

    const selectedAlert = useMemo(() => filteredAlerts[selectedIndex] || null, [filteredAlerts, selectedIndex]);

    // Handle Keyboard Navigation
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

            switch (e.key) {
                case "j":
                case "ArrowDown":
                    e.preventDefault();
                    setSelectedIndex(prev => Math.min(prev + 1, filteredAlerts.length - 1));
                    break;
                case "k":
                case "ArrowUp":
                    e.preventDefault();
                    setSelectedIndex(prev => Math.max(prev - 1, 0));
                    break;
                case "e":
                    if (selectedAlert) handleResolve(selectedAlert.id);
                    break;
                case "r":
                    fetchTasks();
                    break;
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [filteredAlerts, selectedAlert, selectedIndex]);

    const handleResolve = async (id: string) => {
        try {
            const res = await fetch(`/api/kanban/cards/${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ completed_at: new Date().toISOString() })
                // Note: ideally we'd have a status field for resolution, 
                // but let's assume moving to 'RESOLVED' or similar logic.
            });
            
            if (!res.ok) throw new Error("Error resolving task");

            setAlerts(prev => prev.filter(a => a.id !== id));
            toast.success(`Tarea resuelta con éxito`, {
                icon: <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            });
            if (selectedIndex >= alerts.length - 1) setSelectedIndex(Math.max(0, alerts.length - 2));
        } catch (err: any) {
            toast.error("No se pudo resolver: " + err.message);
        }
    };

    const handleSnooze = (id: string, days: number) => {
        toast.info(`Alerta pospuesta por ${days} día(s)`);
    };

    const handleEscalate = (id: string) => {
        toast.warning(`Alerta escalada al CFO`);
    };

    return (
        <div className="flex h-full w-full bg-white dark:bg-[#050505] text-slate-200 overflow-hidden font-sans border-x border-slate-200 dark:border-white/5 max-w-[1600px] mx-auto">
            <div className="flex flex-col w-full h-full">

                {/* ── TOOLBAR SUPERIOR ── */}
                <header className="h-20 flex items-center justify-between px-8 border-b border-slate-200 dark:border-white/5 bg-white dark:bg-black/40 backdrop-blur-3xl shrink-0 z-50">
                    <div className="flex items-center gap-8">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-indigo-500/10 border border-indigo-500/20 rounded-xl">
                                <Inbox size={22} className="text-indigo-400" />
                            </div>
                            <div>
                                <h1 className="text-sm font-black uppercase tracking-widest text-slate-800 dark:text-white leading-none">
                                    Inbox <span className="text-indigo-500">Operativo</span>
                                </h1>
                                <p className="text-[9px] font-bold text-slate-500 dark:text-white/20 uppercase tracking-[0.2em] mt-1">Gestión Unificada de Trabajo</p>
                            </div>
                        </div>

                        <div className="h-8 w-px bg-slate-200 dark:bg-white/10 mx-2" />

                        {/* Company Selector */}
                        <div className="flex flex-col gap-1">
                            <label className="text-[8px] font-black uppercase tracking-widest text-slate-500 dark:text-white/20 ml-1">Empresa / Holding</label>
                            <Select value={selectedCompanyId} onValueChange={setSelectedCompanyId}>
                                <SelectTrigger className="h-9 w-56 bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 rounded-xl text-[10px] font-black uppercase tracking-tight hover:bg-slate-200 dark:bg-white/10 transition-all focus:ring-indigo-500/30">
                                    <SelectValue placeholder="Todas las empresas" />
                                </SelectTrigger>
                                <SelectContent className="bg-white dark:bg-[#0a0a0a] border-slate-300 dark:border-white/10 rounded-xl shadow-2xl">
                                    <SelectItem value="all" className="text-[10px] font-black uppercase py-2.5">Todas las empresas</SelectItem>
                                    {companies.map(c => (
                                        <SelectItem key={c.id} value={c.id} className="text-[10px] font-black uppercase py-2.5">{c.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="flex items-center bg-slate-100 dark:bg-white/5 rounded-xl p-1 border border-slate-300 dark:border-white/10">
                            {["all", "critical", "assigned"].map((f) => (
                                <Button
                                    key={f}
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => setFilter(f)}
                                    className={cn(
                                        "h-8 px-4 text-[9px] font-black uppercase tracking-widest rounded-lg transition-all",
                                        filter === f ? "bg-white text-black shadow-lg" : "text-slate-500 dark:text-white/40 hover:text-white"
                                    )}
                                >
                                    {f === "all" ? "Todo" : f === "critical" ? "Crítico" : "Para Mí"}
                                </Button>
                            ))}
                        </div>

                        <div className="relative group">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500 dark:text-white/20 group-focus-within:text-indigo-400 transition-colors" />
                            <Input
                                placeholder="Buscar en alertas..."
                                className="h-10 w-64 bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 rounded-xl text-[10px] font-bold uppercase pl-10 transition-all focus:w-80 shadow-inner"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>

                        <div className="flex items-center gap-2 px-4 py-2 bg-indigo-500/10 border border-indigo-500/20 rounded-xl shadow-lg shadow-indigo-500/5">
                            <div className="h-2 w-2 rounded-full bg-indigo-500 animate-pulse shadow-sm dark:shadow-[0_0_10px_rgba(99,102,241,0.5)]" />
                            <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">{filteredAlerts.length} Pendientes</span>
                        </div>
                    </div>
                </header>

                {/* ── SPLIT VIEW CONTENT ── */}
                <div className="flex-1 flex overflow-hidden min-h-0">

                    {/* PANEL IZQUIERDO: LISTA */}
                    <aside className="w-[360px] border-r border-slate-200 dark:border-white/5 flex flex-col bg-white dark:bg-black/20 shrink-0 shadow-2xl z-10">
                        <AlertList
                            alerts={filteredAlerts}
                            selectedIndex={selectedIndex}
                            onSelect={setSelectedIndex}
                        />

                        {/* Keyboard Help */}
                        <div className="p-4 border-t border-slate-200 dark:border-white/5 bg-white dark:bg-black/40 text-[9px] font-bold text-slate-500 dark:text-white/20 uppercase tracking-[0.2em] flex justify-between items-center">
                            <div className="flex gap-4">
                                <span><b className="text-slate-500 dark:text-white/40">↑ ↓</b> Navegar</span>
                                <span><b className="text-slate-500 dark:text-white/40">E</b> Resolver</span>
                            </div>
                            <LifeBuoy size={14} className="hover:text-indigo-500 transition-colors cursor-help" />
                        </div>
                    </aside>

                    {/* PANEL DERECHO: DETALLE */}
                    <main className="flex-1 bg-white dark:bg-black/40 flex flex-col overflow-hidden min-w-0">
                        {selectedAlert ? (
                            <AlertDetail
                                alert={selectedAlert}
                                onResolve={() => handleResolve(selectedAlert.id)}
                                onSnooze={handleSnooze}
                                onEscalate={handleEscalate}
                            />
                        ) : (
                            <div className="flex-1 flex flex-col items-center justify-center text-slate-400/30">
                                <Inbox size={80} strokeWidth={1} className="mb-6 opacity-20" />
                                <div className="text-center space-y-2">
                                    <h3 className="text-xl font-black uppercase tracking-[0.3em]">Bandeja vacía</h3>
                                    <p className="text-[10px] font-bold uppercase tracking-widest opacity-60 italic">Sin alertas o tareas pendientes de integración</p>
                                </div>
                            </div>
                        )}
                    </main>
                </div>
            </div>
        </div>
    );
}
