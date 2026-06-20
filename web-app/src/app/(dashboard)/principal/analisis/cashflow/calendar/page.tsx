"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
    Plus,
    Building2,
    Repeat,
    Trash2,
    Settings2,
    ArrowUpRight,
    ArrowDownRight,
    Search
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCompany } from "@/contexts/CompanyContext";

type CalendarEventRow = {
    id: string;
    label?: string | null;
    name?: string | null;
    title?: string | null;
    event_type?: string | null;
    day_of_month?: number | null;
    amount_fixed?: number | null;
    frequency?: string | null;
    is_active?: boolean | null;
};

export default function CashFlowCalendar() {
    const { activeCompanyId, activeCompany } = useCompany();
    const [events, setEvents] = useState<CalendarEventRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    useEffect(() => {
        async function loadEvents() {
            if (!activeCompanyId || activeCompanyId === "all") {
                setEvents([]);
                setLoading(false);
                return;
            }

            setLoading(true);
            try {
                const res = await fetch(`/api/cashflow-config?entity=calendar&companyId=${activeCompanyId}`);
                const json = await res.json();
                setEvents(Array.isArray(json?.data) ? json.data : []);
            } catch (error) {
                console.error("[cashflow/calendar] loadEvents", error);
                setEvents([]);
            } finally {
                setLoading(false);
            }
        }

        void loadEvents();
    }, [activeCompanyId]);

    const filteredEvents = useMemo(() => {
        return events.filter((event) => {
            const label = event.label || event.name || event.title || "";
            return !search.trim() || label.toUpperCase().includes(search.trim().toUpperCase());
        });
    }, [events, search]);

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            <header className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-black uppercase tracking-tighter italic text-slate-800 dark:text-white flex items-center gap-3">
                        Calendario Financiero
                        <span className="text-[10px] h-5 px-2 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 flex items-center font-black not-italic tracking-widest whitespace-nowrap">
                            <Repeat className="h-3 w-3 mr-1" /> RECURRENCIA ACTIVA
                        </span>
                    </h2>
                    <p className="text-[10px] font-bold text-slate-500 dark:text-white/40 uppercase tracking-widest">Configura eventos recurrentes que alimentarán el forecast automático</p>
                </div>
                <Button disabled className="btn-chic-primary rounded-2xl px-6 disabled:opacity-60">
                    <Plus className="h-4 w-4 mr-2" /> Nuevo Evento
                </Button>
            </header>

            <div className="grid grid-cols-1 gap-4">
                <div className="flex gap-2 mb-4">
                    <div className="relative flex-1 max-w-sm">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 dark:text-white/20" />
                        <Input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="FILTRAR POR EVENTO..."
                            className="pl-12 h-11 rounded-xl bg-slate-50 dark:bg-white/[0.02] border-slate-200 dark:border-white/5 text-[10px] font-black uppercase tracking-widest focus:border-[#C448FA]/50"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {filteredEvents.map((event) => {
                        const isIncome = (event.event_type || "").toUpperCase() === "INCOME";
                        const amount = Number(event.amount_fixed || 0);
                        return (
                            <div key={event.id} className={cn(
                                "p-8 rounded-[2.5rem] bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 transition-all group hover:border-[#C448FA]/30 relative overflow-hidden",
                                event.is_active === false && "opacity-50 grayscale"
                            )}>
                                <div className="flex items-start justify-between mb-6">
                                    <div className={cn(
                                        "h-12 w-12 rounded-2xl flex items-center justify-center border",
                                        isIncome ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500" : "bg-rose-500/10 border-rose-500/20 text-rose-500"
                                    )}>
                                        {isIncome ? <ArrowUpRight className="h-6 w-6" /> : <ArrowDownRight className="h-6 w-6" />}
                                    </div>
                                    <div className="text-right">
                                        <span className="text-[9px] font-black text-slate-500 dark:text-white/20 uppercase tracking-widest">Día del Mes</span>
                                        <p className="text-2xl font-black text-slate-800 dark:text-white">{event.day_of_month ?? "-"}</p>
                                    </div>
                                </div>

                                <div className="space-y-4 mb-8">
                                    <div>
                                        <h4 className="text-xs font-black text-slate-800 dark:text-white uppercase tracking-tight line-clamp-1">{event.label || event.name || event.title || "Evento sin nombre"}</h4>
                                        <div className="flex items-center gap-2 mt-1">
                                            <Building2 className="h-3 w-3 text-slate-500 dark:text-white/20" />
                                            <span className="text-[9px] font-bold text-slate-500 dark:text-white/30 uppercase tracking-widest">{activeCompany?.name || "Empresa activa"}</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between p-3 rounded-xl bg-slate-100 dark:bg-white/5">
                                        <span className="text-[9px] font-black text-slate-500 dark:text-white/40 uppercase tracking-widest">Importe</span>
                                        <span className="text-sm font-black text-slate-800 dark:text-white">{amount.toLocaleString()} EUR</span>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className="text-[8px] font-black uppercase tracking-[0.2em] text-[#C448FA]/60">{event.frequency || "Mensual"}</span>
                                    <div className="flex items-center gap-1">
                                        <Button variant="ghost" size="icon" disabled className="h-8 w-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5">
                                            <Settings2 className="h-4 w-4 text-slate-500 dark:text-white/30" />
                                        </Button>
                                        <Button variant="ghost" size="icon" disabled className="h-8 w-8 rounded-lg text-rose-500/40">
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}

                    <button disabled className="h-full min-h-[280px] rounded-[2.5rem] border-2 border-dashed border-slate-200 dark:border-white/5 bg-white/[0.01] flex flex-col items-center justify-center gap-4 group transition-all disabled:opacity-60">
                        <div className="h-14 w-14 rounded-2xl bg-slate-100 dark:bg-white/5 flex items-center justify-center border border-slate-300 dark:border-white/10">
                            <Plus className="h-6 w-6 text-slate-500 dark:text-white/20" />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 dark:text-white/20">Nuevo Evento Recurrente</span>
                    </button>
                </div>

                {filteredEvents.length === 0 && (
                    <div className="py-24 text-center bg-white/[0.01] border border-dashed border-white/10 rounded-[2.5rem] opacity-30">
                        <Repeat size={48} strokeWidth={1} className="mx-auto mb-4 text-slate-400" />
                        <h3 className="text-sm font-black uppercase tracking-[0.2em]">{loading ? "Cargando calendario" : "Sin eventos recurrentes"}</h3>
                        <p className="text-[9px] font-bold uppercase tracking-widest mt-2 italic">
                            {loading ? "Consultando la programación real de cashflow." : "No hay recurrencias reales configuradas todavía para la empresa activa."}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
