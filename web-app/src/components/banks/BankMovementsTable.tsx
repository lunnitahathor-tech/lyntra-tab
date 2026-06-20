"use client";

import { useEffect, useMemo, useState } from "react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
    Check,
    Download,
    Paperclip,
    Search,
    Loader2,
    CalendarIcon,
    BrainCircuit,
    ArrowUpRight,
    ArrowDownRight,
    MoreHorizontal,
    X
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { toast } from "sonner";
import { useDebounce } from "@/hooks/use-debounce";
type BankMovement = any; // Fallback to any if prisma type is problematic for now


// ... (Tipados y Hooks de Debounce se mantienen igual para estabilidad)

export default function BankMovementsTable() {
    const [movements, setMovements] = useState<BankMovement[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const debouncedSearch = useDebounce(search, 500);
    const [date, setDate] = useState<Date | undefined>(undefined);
    const [statusFilter, setStatusFilter] = useState<"ALL" | "PENDING_ACCOUNTING" | "PENDING_PAYMENT">("ALL");
    const [optimisticUpdates, setOptimisticUpdates] = useState<Record<string, Partial<BankMovement>>>({});

    const fetchMovements = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/banks/movements?${queryString}`);
            if (res.ok) {
                const data = await res.json();
                setMovements(data);
            }
        } catch (error) {
            toast.error("Fallo en la sincronización de movimientos");
        } finally {
            setLoading(false);
        }
    };

    const runIACategorization = () => {
        toast.info("Asistente Lyntra analizando patrones de gasto...", {
            icon: <BrainCircuit className="h-4 w-4 text-indigo-500" />
        });
        // Aquí se activaría el flujo de la IA
    };

    const queryString = useMemo(() => {
        const params = new URLSearchParams();
        if (debouncedSearch) params.set("search", debouncedSearch);
        if (date) params.set("start_date", date.toISOString());
        if (statusFilter !== "ALL") params.set("status", statusFilter);
        return params.toString();
    }, [debouncedSearch, date, statusFilter]);

    useEffect(() => {
        fetchMovements();
    }, [queryString]);

    const handleExport = () => {
        toast.success("Exportando registros en formato CSV...");
    };

    const toggleCheck = async (id: string, field: "contabilizado" | "inforcee", currentValue: boolean) => {
        setOptimisticUpdates(prev => ({ ...prev, [id]: { ...prev[id], [field === 'contabilizado' ? 'status_check_contabilizado' : 'status_check_inforcee_pagado']: !currentValue } }));
        try {
            const res = await fetch(`/api/banks/movements/${id}/toggle`, {
                method: 'PATCH',
                body: JSON.stringify({ field, value: !currentValue })
            });
            if (!res.ok) throw new Error();
        } catch (error) {
            setOptimisticUpdates(prev => {
                const copy = { ...prev };
                delete copy[id];
                return copy;
            });
            toast.error("Error al actualizar estado");
        }
    };

    const getEffectiveMovement = (m: any) => {
        return { ...m, ...optimisticUpdates[m.id] };
    };

    return (
        <div className="space-y-6">
            {/* --- TOOLBAR DE INTELIGENCIA --- */}
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between bg-slate-50 dark:bg-white/[0.02] p-4 rounded-[2rem] border border-slate-200 dark:border-white/5 backdrop-blur-md">
                <div className="flex flex-1 flex-col sm:flex-row gap-3">
                    <div className="relative group flex-1 max-w-sm">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-600 group-focus-within:text-indigo-400 transition-colors" />
                        <Input
                            placeholder="Rastrear transacción..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-10 h-11 bg-muted/40 border-border rounded-xl text-[11px] font-bold uppercase tracking-widest focus:ring-indigo-500/20"
                        />
                    </div>

                    <Popover>
                        <PopoverTrigger asChild>
                            <Button variant="outline" className="h-11 bg-white dark:bg-black/40 border-slate-200 dark:border-white/5 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-white/70">
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {date ? format(date, "PPP") : "Periodo"}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0 bg-popover border-popover-border" align="start">
                            <Calendar mode="single" selected={date} onSelect={setDate} initialFocus />
                        </PopoverContent>
                    </Popover>

                    <Select value={statusFilter} onValueChange={(v: any) => setStatusFilter(v)}>
                        <SelectTrigger className="w-[180px] h-11 bg-muted/40 border-border rounded-xl text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                            <SelectValue placeholder="Estado" />
                        </SelectTrigger>
                        <SelectContent className="bg-white dark:bg-[#0f0f0f] border-slate-300 dark:border-white/10">
                            <SelectItem value="ALL">Todo el Historial</SelectItem>
                            <SelectItem value="PENDING_ACCOUNTING">Por Contabilizar</SelectItem>
                            <SelectItem value="PENDING_PAYMENT">Conciliación Inforcee</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <div className="flex items-center gap-2">
                    <Button
                        onClick={runIACategorization}
                        className="h-11 bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 border border-indigo-500/20 rounded-xl px-4 text-[10px] font-black uppercase tracking-widest"
                    >
                        <BrainCircuit className="mr-2 h-4 w-4" /> IA Predictiva
                    </Button>
                    <Button variant="outline" onClick={handleExport} className="h-11 border-slate-200 dark:border-white/5 bg-slate-100 dark:bg-white/5 text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-white/70">
                        <Download className="mr-2 h-4 w-4" /> CSV
                    </Button>
                </div>
            </div>

            {/* --- TABLA DE ALTA DENSIDAD --- */}
            <div className="rounded-[2.5rem] border border-border bg-card/40 overflow-hidden backdrop-blur-xl">
                <Table>
                    <TableHeader className="bg-slate-50 dark:bg-white/[0.02]">
                        <TableRow className="border-slate-200 dark:border-white/5">
                            <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-500 h-14 pl-8">Timeline</TableHead>
                            <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-500">Origen / Pagador</TableHead>
                            <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-500 w-[30%]">Concepto Estratégico</TableHead>
                            <TableHead className="text-right text-[10px] font-black uppercase tracking-widest text-slate-500">Cash Flow</TableHead>
                            <TableHead className="text-center text-[10px] font-black uppercase tracking-widest text-slate-500">Conciliación</TableHead>
                            <TableHead className="w-[60px]"></TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center py-20">
                                    <Loader2 className="h-8 w-8 animate-spin text-indigo-500 mx-auto opacity-50" />
                                    <p className="mt-4 text-[10px] font-black text-slate-600 uppercase tracking-[0.4em]">Auditando Registros...</p>
                                </TableCell>
                            </TableRow>
                        ) : (
                            movements.map((rawM) => {
                                const m = getEffectiveMovement(rawM);
                                const amount = Number(m.amount);
                                const isIncome = amount >= 0;

                                return (
                                    <TableRow key={m.id} className="border-slate-200 dark:border-white/5 hover:bg-slate-50 dark:bg-white/[0.02] transition-colors group">
                                        <TableCell className="pl-8 py-6 font-mono text-[11px] text-slate-500 uppercase tracking-tighter">
                                            {format(new Date(m.booking_date), "dd MMM yyyy")}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex flex-col">
                                                <span className="text-xs font-black text-slate-800 dark:text-white uppercase tracking-tight">{m.bank_account.name}</span>
                                                <span className="text-[9px] font-black text-indigo-500 uppercase tracking-widest mt-1 opacity-70">{m.company?.company_code}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex flex-col gap-1 max-w-[340px]">
                                                <span className="text-xs font-bold text-slate-200 line-clamp-1 group-hover:text-slate-800 dark:text-white transition-colors" title={m.description}>
                                                    {m.description}
                                                </span>
                                                {m.counterparty_name && (
                                                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1">
                                                        <ArrowRight className="h-2 w-2" /> {m.counterparty_name}
                                                    </span>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className={cn(
                                                "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono font-bold text-xs",
                                                isIncome ? "text-emerald-400 bg-emerald-500/5" : "text-white bg-slate-100 dark:bg-white/5"
                                            )}>
                                                {isIncome ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3 text-red-500" />}
                                                {new Intl.NumberFormat("es-ES", { style: "currency", currency: m.currency }).format(amount)}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex justify-center gap-4">
                                                {/* Contabilizado UI */}
                                                <div
                                                    onClick={() => toggleCheck(m.id, "contabilizado", m.status_check_contabilizado)}
                                                    className="flex flex-col items-center cursor-pointer group/toggle"
                                                >
                                                    <div className={cn(
                                                        "h-6 w-6 rounded-lg border flex items-center justify-center transition-all duration-300",
                                                        m.status_check_contabilizado
                                                            ? "bg-emerald-500 border-emerald-400 shadow-sm dark:shadow-[0_0_10px_rgba(16,185,129,0.3)]"
                                                            : "bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 group-hover/toggle:border-indigo-500/50"
                                                    )}>
                                                        <Check className={cn("h-3.5 w-3.5 transition-transform", m.status_check_contabilizado ? "text-slate-800 dark:text-white scale-110" : "text-transparent")} strokeWidth={3} />
                                                    </div>
                                                    <span className="text-[8px] font-black text-slate-600 uppercase tracking-widest mt-1.5">SAP/ERP</span>
                                                </div>

                                                {/* Inforcee UI */}
                                                <div
                                                    onClick={() => toggleCheck(m.id, "inforcee", m.status_check_inforcee_pagado)}
                                                    className="flex flex-col items-center cursor-pointer group/toggle"
                                                >
                                                    <div className={cn(
                                                        "h-6 w-6 rounded-lg border flex items-center justify-center transition-all duration-300",
                                                        m.status_check_inforcee_pagado
                                                            ? "bg-blue-600 border-blue-400 shadow-sm dark:shadow-[0_0_10px_rgba(37,99,235,0.3)]"
                                                            : "bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 group-hover/toggle:border-indigo-500/50"
                                                    )}>
                                                        <Check className={cn("h-3.5 w-3.5 transition-transform", m.status_check_inforcee_pagado ? "text-slate-800 dark:text-white scale-110" : "text-transparent")} strokeWidth={3} />
                                                    </div>
                                                    <span className="text-[8px] font-black text-slate-600 uppercase tracking-widest mt-1.5">PAY/INF</span>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell className="pr-8">
                                            <div className="flex items-center justify-end gap-2">
                                                {m.attachment_id && <Paperclip className="h-3.5 w-3.5 text-indigo-400 cursor-help" />}
                                                <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-600 hover:text-slate-800 dark:text-white rounded-lg">
                                                    <MoreHorizontal className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}

const ArrowRight = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" />
    </svg>
);