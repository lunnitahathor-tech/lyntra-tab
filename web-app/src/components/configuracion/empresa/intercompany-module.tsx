"use client";

import React, { useState, useMemo, useCallback, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Network, Plus, ArrowRight, ArrowLeftRight, Building2, X, Percent,
    Save, Loader2, DollarSign, TrendingUp, Clock, CheckCircle2,
    AlertTriangle, Eye,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";

// ── TYPES ────────────────────────────────────────────────────────────────────

interface Company {
    id: string;
    name: string;
    logo_url?: string | null;
    cif?: string | null;
    is_active?: boolean | null;
    base_currency?: string | null;
}

interface IntercompanyOp {
    id: string;
    emitter_id: string;
    receiver_id: string;
    base_amount: number;
    markup_pct: number;
    total_amount: number;
    concept: string;
    status: "pending" | "accepted" | "rejected";
    created_at: string;
}

interface IntercompanyModuleProps {
    companies: Company[];
}

// Color palette for company identity borders
const COMPANY_COLORS = [
    "#6366F1", "#8B5CF6", "#EC4899", "#F59E0B", "#10B981",
    "#3B82F6", "#F43F5E", "#06B6D4", "#84CC16", "#A855F7",
];

function getCompanyColor(index: number) {
    return COMPANY_COLORS[index % COMPANY_COLORS.length];
}

// ── STATUS BADGE ─────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: IntercompanyOp["status"] }) {
    const cfg = {
        pending: { label: "Pendiente", icon: Clock, cls: "bg-amber-500/10 text-amber-400 border-amber-500/20" },
        accepted: { label: "Aceptada", icon: CheckCircle2, cls: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" },
        rejected: { label: "Rechazada", icon: AlertTriangle, cls: "bg-rose-500/10 text-rose-400 border-rose-500/20" },
    }[status];
    return (
        <span className={cn("inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[10px] font-semibold", cfg.cls)}>
            <cfg.icon className="h-3 w-3" /> {cfg.label}
        </span>
    );
}

// ── COMPANY CARD (Node) ──────────────────────────────────────────────────────

function CompanyCard({
    company, color, netBalance, isSelected, onClick, pendingCount, avgMarkup,
}: {
    company: Company; color: string; netBalance: number; isSelected: boolean; onClick: () => void;
    pendingCount: number; avgMarkup: number;
}) {
    const initial = (company.name || "?").charAt(0).toUpperCase();
    const isSynced = pendingCount === 0;
    return (
        <motion.div
            layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            whileHover={{ scale: 1.02, y: -2 }} onClick={onClick}
            className={cn(
                "relative cursor-pointer p-5 rounded-2xl border-2 transition-all duration-300 min-w-[220px]",
                isSelected ? "shadow-lg" : "hover:shadow-md",
            )}
            style={{
                borderColor: isSelected ? color : `${color}40`,
                backgroundColor: isSelected ? `${color}08` : "rgba(30,41,59,0.3)",
                boxShadow: isSelected ? `0 8px 32px ${color}15` : undefined,
            }}
            data-company-id={company.id}
        >
            {/* Sync status indicator */}
            <div className="absolute top-3 right-3 flex items-center gap-1.5">
                <div className={cn("h-2 w-2 rounded-full", isSynced ? "bg-emerald-400 shadow-sm dark:shadow-[0_0_6px_rgba(16,185,129,0.5)]" : "bg-rose-400 shadow-sm dark:shadow-[0_0_6px_rgba(244,63,94,0.5)] animate-pulse")} />
                <span className={cn("text-[8px] font-semibold uppercase tracking-wider", isSynced ? "text-emerald-400/70" : "text-rose-400/70")}>
                    {isSynced ? "SYNC" : `${pendingCount} PEND.`}
                </span>
            </div>

            <div className="flex items-center gap-4">
                <div className="h-11 w-11 rounded-xl flex items-center justify-center shrink-0 border border-white/[0.06] bg-white/[0.04]">
                    {company.logo_url ? (
                        <img src={company.logo_url} alt={company.name} className="h-full w-full object-cover rounded-xl" />
                    ) : (
                        <span className="text-sm font-bold" style={{ color }}>{initial}</span>
                    )}
                </div>
                <div className="min-w-0 flex-1">
                    <h4 className="text-sm font-semibold text-slate-800 dark:text-white truncate">{company.name}</h4>
                    <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[10px] text-slate-500 font-medium">{company.cif || "Sin NIF"}</span>
                        <span className="text-[10px] text-slate-600">·</span>
                        <span className="text-[10px] font-medium" style={{ color: `${color}99` }}>{company.base_currency || "EUR"}</span>
                    </div>
                </div>
            </div>

            {/* Financial panel: Balance + Markup */}
            <div className="mt-3 pt-3 border-t border-white/[0.04] flex items-center justify-between">
                <div>
                    <span className="text-[9px] text-slate-500 font-medium block">Saldo Neto IC</span>
                    <span className={cn("text-xs font-bold", netBalance > 0 ? "text-emerald-400" : netBalance < 0 ? "text-rose-400" : "text-slate-500")}>
                        {netBalance > 0 ? "+" : ""}{netBalance.toLocaleString("es-ES", { minimumFractionDigits: 2 })}€
                    </span>
                </div>
                {/* Markup Badge */}
                {avgMarkup > 0 && (
                    <div className="px-2.5 py-1 rounded-lg bg-[#6366F1]/10 border border-[#6366F1]/20">
                        <span className="text-[10px] font-bold text-[#6366F1]">{avgMarkup.toFixed(1)}% IC</span>
                    </div>
                )}
            </div>
        </motion.div>
    );
}

// ── SVG CONNECTION LINES ─────────────────────────────────────────────────────

function ConnectionLines({
    operations, companies, containerRef, onConnectionClick,
}: {
    operations: IntercompanyOp[];
    companies: Company[];
    containerRef: React.RefObject<HTMLDivElement | null>;
    onConnectionClick: (emitterId: string, receiverId: string) => void;
}) {
    const [lines, setLines] = useState<{ x1: number; y1: number; x2: number; y2: number; pct: number; volume: number; emitter: string; receiver: string }[]>([]);

    useEffect(() => {
        const compute = () => {
            if (!containerRef.current) return;
            const containerRect = containerRef.current.getBoundingClientRect();
            const activeOps = operations.filter((o) => o.status !== "rejected");

            // Group by emitter→receiver with accumulated volume
            const grouped = new Map<string, { pct: number; volume: number; emitter: string; receiver: string }>();
            activeOps.forEach((op) => {
                const key = `${op.emitter_id}→${op.receiver_id}`;
                const existing = grouped.get(key);
                if (existing) { existing.volume += op.total_amount; }
                else grouped.set(key, { pct: op.markup_pct, volume: op.total_amount, emitter: op.emitter_id, receiver: op.receiver_id });
            });

            const newLines: typeof lines = [];
            grouped.forEach((val) => {
                const emitterEl = containerRef.current?.querySelector(`[data-company-id="${val.emitter}"]`);
                const receiverEl = containerRef.current?.querySelector(`[data-company-id="${val.receiver}"]`);
                if (!emitterEl || !receiverEl) return;

                const eRect = emitterEl.getBoundingClientRect();
                const rRect = receiverEl.getBoundingClientRect();

                newLines.push({
                    x1: eRect.left + eRect.width / 2 - containerRect.left,
                    y1: eRect.top + eRect.height / 2 - containerRect.top,
                    x2: rRect.left + rRect.width / 2 - containerRect.left,
                    y2: rRect.top + rRect.height / 2 - containerRect.top,
                    pct: val.pct,
                    volume: val.volume,
                    emitter: val.emitter,
                    receiver: val.receiver,
                });
            });
            setLines(newLines);
        };

        compute();
        window.addEventListener("resize", compute);
        const timer = setTimeout(compute, 300);
        return () => { window.removeEventListener("resize", compute); clearTimeout(timer); };
    }, [operations, companies, containerRef]);

    if (lines.length === 0) return null;

    return (
        <svg className="absolute inset-0 pointer-events-none z-0" style={{ width: "100%", height: "100%" }}>
            <defs>
                <marker id="arrowhead" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
                    <polygon points="0 0, 8 3, 0 6" fill="#6366F1" fillOpacity="0.6" />
                </marker>
            </defs>
            {lines.map((line, i) => {
                const mx = (line.x1 + line.x2) / 2;
                const my = (line.y1 + line.y2) / 2;
                return (
                    <g key={i} className="pointer-events-auto cursor-pointer" onClick={() => onConnectionClick(line.emitter, line.receiver)}>
                        <line x1={line.x1} y1={line.y1} x2={line.x2} y2={line.y2}
                            stroke="#6366F1" strokeWidth={Math.min(6, Math.max(1.5, line.volume / 5000))} strokeOpacity="0.35" markerEnd="url(#arrowhead)" strokeDasharray="6 4" />
                        <rect x={mx - 28} y={my - 12} width="56" height="24" rx="12" fill="#6366F1" fillOpacity="0.15" stroke="#6366F1" strokeOpacity="0.3" strokeWidth="1" />
                        <text x={mx} y={my + 4} textAnchor="middle" fill="#818CF8" fontSize="10" fontWeight="700">+{line.pct}% IC</text>
                    </g>
                );
            })}
        </svg>
    );
}

// ── SIDE PANEL (Kanban tasks breakdown) ──────────────────────────────────────

function ConnectionPanel({
    emitterName, receiverName, operations, onClose,
}: {
    emitterName: string; receiverName: string; operations: IntercompanyOp[]; onClose: () => void;
}) {
    const totalBase = operations.reduce((s, o) => s + o.base_amount, 0);
    const totalFinal = operations.reduce((s, o) => s + o.total_amount, 0);
    const totalInterest = totalFinal - totalBase;

    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
            className="fixed right-0 top-0 bottom-0 w-[420px] bg-white dark:bg-slate-950 border-l border-white/[0.06] z-[60] flex flex-col shadow-2xl"
        >
            <div className="p-6 border-b border-white/[0.04] flex items-center justify-between">
                <div>
                    <h3 className="text-sm font-semibold text-slate-800 dark:text-white">Flujo Intercompany</h3>
                    <p className="text-xs text-slate-500 mt-0.5">{emitterName} → {receiverName}</p>
                </div>
                <button onClick={onClose} className="h-8 w-8 rounded-lg hover:bg-white/[0.06] flex items-center justify-center text-slate-500 hover:text-slate-800 dark:text-white transition-all">
                    <X className="h-4 w-4" />
                </button>
            </div>
            {/* Summary */}
            <div className="p-6 grid grid-cols-3 gap-3 border-b border-white/[0.04]">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-white/[0.04]">
                    <p className="text-[10px] text-slate-500 font-medium mb-1">Base</p>
                    <p className="text-sm font-bold text-slate-800 dark:text-white">{totalBase.toLocaleString("es-ES", { minimumFractionDigits: 2 })}€</p>
                </div>
                <div className="p-3 rounded-xl bg-indigo-500/[0.05] border border-indigo-500/10">
                    <p className="text-[10px] text-indigo-400 font-medium mb-1">Intereses</p>
                    <p className="text-sm font-bold text-indigo-400">+{totalInterest.toLocaleString("es-ES", { minimumFractionDigits: 2 })}€</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-white/[0.04]">
                    <p className="text-[10px] text-slate-500 font-medium mb-1">Total</p>
                    <p className="text-sm font-bold text-slate-800 dark:text-white">{totalFinal.toLocaleString("es-ES", { minimumFractionDigits: 2 })}€</p>
                </div>
            </div>
            {/* Op list */}
            <div className="flex-1 overflow-y-auto p-6 space-y-3">
                <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2">Operaciones ({operations.length})</p>
                {operations.map((op) => (
                    <div key={op.id} className="p-4 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-white/[0.04] space-y-2">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-slate-800 dark:text-white">{op.concept}</span>
                            <StatusBadge status={op.status} />
                        </div>
                        <div className="flex items-center gap-4 text-[11px]">
                            <span className="text-slate-500 dark:text-white/70">Base: {op.base_amount.toLocaleString("es-ES", { minimumFractionDigits: 2 })}€</span>
                            <span className="text-indigo-400">+{op.markup_pct}%</span>
                            <span className="text-slate-800 dark:text-white font-semibold ml-auto">{op.total_amount.toLocaleString("es-ES", { minimumFractionDigits: 2 })}€</span>
                        </div>
                    </div>
                ))}
                {operations.length === 0 && <p className="text-sm text-slate-600 text-center py-8">Sin operaciones registradas</p>}
            </div>
        </motion.div>
    );
}

// ── MAIN COMPONENT ───────────────────────────────────────────────────────────

export function IntercompanyModule({ companies }: IntercompanyModuleProps) {
    const [operations, setOperations] = useState<IntercompanyOp[]>([]);
    const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(null);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [activeView, setActiveView] = useState<"network" | "operations" | "matrix">("network");
    const [isSaving, setIsSaving] = useState(false);
    const [panelConnection, setPanelConnection] = useState<{ emitter: string; receiver: string } | null>(null);
    const networkRef = useRef<HTMLDivElement>(null);

    // Form state
    const [formEmitter, setFormEmitter] = useState("");
    const [formReceiver, setFormReceiver] = useState("");
    const [formBase, setFormBase] = useState("");
    const [formMarkup, setFormMarkup] = useState(5);
    const [formConcept, setFormConcept] = useState("");

    const computedTotal = useMemo(() => (parseFloat(formBase) || 0) * (1 + formMarkup / 100), [formBase, formMarkup]);
    const interestAmt = useMemo(() => computedTotal - (parseFloat(formBase) || 0), [computedTotal, formBase]);

    // Net balances per company
    const netBalances = useMemo(() => {
        const bal: Record<string, number> = {};
        companies.forEach((c) => (bal[c.id] = 0));
        operations.filter((o) => o.status !== "rejected").forEach((op) => {
            bal[op.emitter_id] = (bal[op.emitter_id] || 0) + op.total_amount;
            bal[op.receiver_id] = (bal[op.receiver_id] || 0) - op.total_amount;
        });
        return bal;
    }, [companies, operations]);

    // Matrix
    const matrixData = useMemo(() => {
        const m: Record<string, Record<string, { total: number; interest: number }>> = {};
        companies.forEach((c) => { m[c.id] = {}; companies.forEach((c2) => { m[c.id][c2.id] = { total: 0, interest: 0 }; }); });
        operations.filter((o) => o.status !== "rejected").forEach((op) => {
            m[op.emitter_id][op.receiver_id].total += op.total_amount;
            m[op.emitter_id][op.receiver_id].interest += (op.total_amount - op.base_amount);
        });
        return m;
    }, [companies, operations]);

    // Fetch from real API
    useEffect(() => {
        const fetchOps = async () => {
            try {
                const res = await fetch("/api/masters/intercompany");
                const result = await res.json();
                if (result.success) setOperations(result.data);
            } catch (err) {
                console.error("Error fetching IC operations", err);
            }
        };
        fetchOps();
    }, []);

    const getName = useCallback((id: string) => companies.find((c) => c.id === id)?.name || "—", [companies]);

    const filteredOps = useMemo(() => {
        if (!selectedCompanyId) return operations;
        return operations.filter((o) => o.emitter_id === selectedCompanyId || o.receiver_id === selectedCompanyId);
    }, [operations, selectedCompanyId]);

    const resetForm = () => { setFormEmitter(""); setFormReceiver(""); setFormBase(""); setFormMarkup(5); setFormConcept(""); };

    const handleCreate = async () => {
        if (!formEmitter || !formReceiver) return toast.error("Selecciona emisor y receptor.");
        if (formEmitter === formReceiver) return toast.error("Emisor y receptor deben ser distintos.");
        const base = parseFloat(formBase);
        if (isNaN(base) || base <= 0) return toast.error("Importe base inválido.");
        if (!formConcept.trim()) return toast.error("Indica un concepto.");

        setIsSaving(true);
        try {
            const res = await fetch("/api/masters/intercompany", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    emitter_id: formEmitter,
                    receiver_id: formReceiver,
                    base_amount: base,
                    markup_pct: formMarkup,
                    concept: formConcept.trim()
                })
            });
            const result = await res.json();
            if (result.success) {
                setOperations((prev) => [result.data, ...prev]);
                toast.success(`Operación creada. Efecto espejo: ${getName(formReceiver)} tiene un cargo pendiente.`);
                resetForm(); setIsFormOpen(false);
            } else {
                toast.error(result.message || "Error al crear");
            }
        } catch (err) {
            console.error(err);
            toast.error("Error de comunicación");
        } finally { setIsSaving(false); }
    };

    const handleUpdateStatus = async (id: string, status: string) => {
        try {
            const res = await fetch("/api/masters/intercompany", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id, status })
            });
            const result = await res.json();
            if (result.success) {
                setOperations((p) => p.map((o) => o.id === id ? result.data : o));
                toast.success(status === "accepted" ? "Aceptada" : "Rechazada");
            }
        } catch (err) {
            toast.error("Error al actualizar");
        }
    };

    const handleAccept = (id: string) => handleUpdateStatus(id, "accepted");
    const handleReject = (id: string) => handleUpdateStatus(id, "rejected");

    const panelOps = useMemo(() => {
        if (!panelConnection) return [];
        return operations.filter((o) => o.emitter_id === panelConnection.emitter && o.receiver_id === panelConnection.receiver && o.status !== "rejected");
    }, [operations, panelConnection]);

    const activeTotalOps = operations.filter((o) => o.status !== "rejected").length;
    const totalInterest = operations.filter((o) => o.status === "accepted").reduce((s, o) => s + (Number(o.total_amount) - Number(o.base_amount)), 0);

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="space-y-1">
                    <h2 className="text-lg font-semibold text-slate-800 dark:text-white">Estructura & Intercompany</h2>
                    <p className="text-sm text-slate-500 dark:text-white/70">Red de entidades y operaciones financieras cruzadas</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="flex bg-white/[0.04] border border-white/[0.06] rounded-xl p-1 gap-1">
                        {([
                            { id: "network" as const, label: "Red", icon: Network },
                            { id: "operations" as const, label: "Operaciones", icon: ArrowLeftRight },
                            { id: "matrix" as const, label: "Matriz", icon: DollarSign },
                        ]).map((tab) => (
                            <button key={tab.id} onClick={() => setActiveView(tab.id)}
                                className={cn("flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all",
                                    activeView === tab.id ? "bg-[#6366F1]/15 text-white border border-[#6366F1]/20" : "text-slate-500 hover:text-slate-300")}>
                                <tab.icon className="h-3.5 w-3.5" /> {tab.label}
                            </button>
                        ))}
                    </div>
                    <Button onClick={() => { resetForm(); setIsFormOpen(true); }}
                        className="h-11 px-6 bg-white text-black font-semibold text-xs rounded-xl hover:bg-[#6366F1] hover:text-white transition-all duration-300">
                        <Plus className="mr-2 h-4 w-4" /> Nueva Operación
                    </Button>
                </div>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-3 gap-4">
                {[
                    { label: "Entidades", value: String(companies.length), icon: Building2, color: "#6366F1" },
                    { label: "Operaciones Activas", value: String(activeTotalOps), icon: ArrowLeftRight, color: "#10B981" },
                    { label: "Intereses Devengados", value: totalInterest.toLocaleString("es-ES", { style: "currency", currency: "EUR" }), icon: TrendingUp, color: "#F59E0B" },
                ].map((m) => (
                    <div key={m.label} className="p-5 rounded-xl bg-white dark:bg-slate-800/30 border border-slate-700/50">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="h-9 w-9 rounded-lg flex items-center justify-center" style={{ background: `${m.color}12`, border: `1px solid ${m.color}20` }}>
                                <m.icon className="h-4 w-4" style={{ color: m.color }} />
                            </div>
                            <span className="text-xs text-slate-500 dark:text-white/70 font-medium">{m.label}</span>
                        </div>
                        <p className="text-2xl font-bold text-slate-800 dark:text-white">{m.value}</p>
                    </div>
                ))}
            </div>

            <AnimatePresence mode="wait">
                {/* ── NETWORK VIEW ── */}
                {activeView === "network" && (
                    <motion.div key="net" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                        className="relative" ref={networkRef}>
                        <ConnectionLines operations={operations} companies={companies} containerRef={networkRef}
                            onConnectionClick={(e, r) => setPanelConnection({ emitter: e, receiver: r })} />
                        {companies.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-16 text-center">
                                <div className="h-20 w-20 rounded-2xl bg-[#6366F1]/[0.06] border border-[#6366F1]/10 flex items-center justify-center mb-4">
                                    <Network className="h-10 w-10 text-[#6366F1]/40" />
                                </div>
                                <p className="text-sm text-slate-500">Crea entidades en la pestaña General para visualizar la red</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 relative z-10">
                                {companies.map((c, i) => {
                                    const companyOps = operations.filter(o => o.status !== "rejected" && (o.emitter_id === c.id || o.receiver_id === c.id));
                                    const pendingOps = companyOps.filter(o => o.status === "pending");
                                    const sumMarkup = companyOps.reduce((s, o) => s + o.markup_pct, 0);
                                    const avgMarkup = companyOps.length > 0 ? sumMarkup / companyOps.length : 0;

                                    return (
                                        <CompanyCard key={c.id} company={c} color={getCompanyColor(i)}
                                            netBalance={netBalances[c.id] || 0} isSelected={selectedCompanyId === c.id}
                                            onClick={() => setSelectedCompanyId(selectedCompanyId === c.id ? null : c.id)}
                                            pendingCount={pendingOps.length}
                                            avgMarkup={avgMarkup}
                                        />
                                    );
                                })}
                            </div>
                        )}
                        {operations.filter((o) => o.status !== "rejected").length > 0 && (
                            <div className="mt-6 space-y-2">
                                <h3 className="text-xs font-semibold text-slate-500 dark:text-white/70">Flujos Activos</h3>
                                {operations.filter((o) => o.status !== "rejected").map((op) => (
                                    <div key={op.id} onClick={() => setPanelConnection({ emitter: op.emitter_id, receiver: op.receiver_id })}
                                        className="flex items-center gap-4 p-3 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-white/[0.04] hover:border-[#6366F1]/20 transition-all cursor-pointer">
                                        <span className="text-xs font-semibold text-slate-800 dark:text-white truncate min-w-[100px]">{getName(op.emitter_id)}</span>
                                        <div className="flex items-center gap-2 shrink-0">
                                            <div className="h-[2px] w-12 bg-gradient-to-r from-[#6366F1] to-[#6366F1]/30" />
                                            <ArrowRight className="h-3 w-3 text-[#6366F1]" />
                                        </div>
                                        <span className="text-xs font-semibold text-slate-800 dark:text-white truncate min-w-[100px]">{getName(op.receiver_id)}</span>
                                        <span className="ml-auto text-xs font-semibold text-slate-500 dark:text-white/70">{op.total_amount.toLocaleString("es-ES", { style: "currency", currency: "EUR" })}</span>
                                        <span className="text-[10px] text-[#6366F1] font-semibold bg-[#6366F1]/10 px-2 py-0.5 rounded-full">+{op.markup_pct}%</span>
                                        <StatusBadge status={op.status} />
                                    </div>
                                ))}
                            </div>
                        )}
                    </motion.div>
                )}

                {/* ── OPERATIONS VIEW ── */}
                {activeView === "operations" && (
                    <motion.div key="ops" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
                        {filteredOps.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-20 text-center">
                                <div className="h-20 w-20 rounded-2xl bg-white dark:bg-slate-800/50 border border-slate-700/50 flex items-center justify-center mb-4">
                                    <ArrowLeftRight className="h-10 w-10 text-slate-600" />
                                </div>
                                <h3 className="text-base font-semibold text-slate-800 dark:text-white mb-1">Sin Operaciones</h3>
                                <p className="text-sm text-slate-500 max-w-sm">Crea una operación intercompany para gestionar flujos financieros entre entidades.</p>
                            </div>
                        ) : (
                            <div className="rounded-xl border border-white/[0.06] overflow-hidden">
                                <div className="grid grid-cols-[1fr_40px_1fr_100px_120px_120px_100px_80px] items-center px-5 py-3 bg-slate-50 dark:bg-white/[0.02] border-b border-white/[0.04]">
                                    {["Emisor", "", "Receptor", "Base", "Markup", "Total", "Estado", ""].map((h, i) => (
                                        <span key={i} className={cn("text-[10px] font-semibold text-slate-500 uppercase tracking-wider", i >= 3 && i < 6 && "text-right", i === 6 && "text-center")}>{h}</span>
                                    ))}
                                </div>
                                {filteredOps.map((op, idx) => (
                                    <div key={op.id} className={cn("grid grid-cols-[1fr_40px_1fr_100px_120px_120px_100px_80px] items-center px-5 py-4 hover:bg-slate-50 dark:bg-white/[0.02] transition-colors", idx < filteredOps.length - 1 && "border-b border-white/[0.04]")}>
                                        <div className="flex items-center gap-2 min-w-0"><Building2 className="h-4 w-4 text-slate-500 shrink-0" /><span className="text-sm font-medium text-slate-800 dark:text-white truncate">{getName(op.emitter_id)}</span></div>
                                        <div className="flex justify-center"><ArrowRight className="h-3.5 w-3.5 text-[#6366F1]" /></div>
                                        <div className="flex items-center gap-2 min-w-0"><Building2 className="h-4 w-4 text-slate-500 shrink-0" /><span className="text-sm font-medium text-slate-800 dark:text-white truncate">{getName(op.receiver_id)}</span></div>
                                        <span className="text-sm font-medium text-slate-500 dark:text-white/70 text-right">{op.base_amount.toLocaleString("es-ES", { minimumFractionDigits: 2 })}€</span>
                                        <span className="text-sm font-medium text-[#6366F1] text-right">+{op.markup_pct}%</span>
                                        <span className="text-sm font-bold text-slate-800 dark:text-white text-right">{op.total_amount.toLocaleString("es-ES", { minimumFractionDigits: 2 })}€</span>
                                        <div className="flex justify-center"><StatusBadge status={op.status} /></div>
                                        <div className="flex items-center justify-end gap-1">
                                            {op.status === "pending" && (<>
                                                <button onClick={() => handleAccept(op.id)} className="h-8 w-8 rounded-lg hover:bg-emerald-500/10 flex items-center justify-center text-emerald-500/50 hover:text-emerald-400 transition-all"><CheckCircle2 className="h-3.5 w-3.5" /></button>
                                                <button onClick={() => handleReject(op.id)} className="h-8 w-8 rounded-lg hover:bg-rose-500/10 flex items-center justify-center text-rose-500/50 hover:text-rose-400 transition-all"><X className="h-3.5 w-3.5" /></button>
                                            </>)}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </motion.div>
                )}

                {/* ── MATRIX VIEW ── */}
                {activeView === "matrix" && (
                    <motion.div key="matrix" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
                        {companies.length < 2 ? (
                            <div className="flex flex-col items-center justify-center py-20"><p className="text-sm text-slate-500">Se necesitan al menos 2 entidades.</p></div>
                        ) : (
                            <div className="rounded-xl border border-white/[0.06] overflow-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="bg-slate-50 dark:bg-white/[0.02]">
                                            <th className="px-4 py-3 text-left text-[10px] font-semibold text-slate-500 uppercase tracking-wider border-b border-r border-white/[0.04] min-w-[140px] sticky left-0 bg-white dark:bg-slate-950 z-10">Emisor ↓ / Receptor →</th>
                                            {companies.map((c) => (<th key={c.id} className="px-4 py-3 text-center text-[10px] font-semibold text-slate-500 dark:text-white/70 uppercase tracking-wider border-b border-white/[0.04] min-w-[130px]">{c.name}</th>))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {companies.map((row) => (
                                            <tr key={row.id} className="hover:bg-white/[0.01] transition-colors">
                                                <td className="px-4 py-3 text-xs font-semibold text-slate-800 dark:text-white border-r border-white/[0.04] sticky left-0 bg-white dark:bg-slate-950 z-10">{row.name}</td>
                                                {companies.map((col) => {
                                                    const cell = matrixData[row.id]?.[col.id];
                                                    const isDiag = row.id === col.id;
                                                    return (
                                                        <td key={col.id} className={cn("px-4 py-3 text-center text-xs font-medium", isDiag && "bg-white/[0.01]")}>
                                                            {isDiag ? <span className="text-slate-700">—</span> : cell && cell.total > 0 ? (
                                                                <div className="space-y-0.5">
                                                                    <span className="font-semibold text-slate-800 dark:text-white block">{cell.total.toLocaleString("es-ES", { minimumFractionDigits: 2 })}€</span>
                                                                    {cell.interest > 0 && <span className="text-[10px] font-semibold text-[#6366F1]">({cell.interest.toLocaleString("es-ES", { minimumFractionDigits: 2 })}€ int.)</span>}
                                                                </div>
                                                            ) : <span className="text-slate-600">0,00€</span>}
                                                        </td>
                                                    );
                                                })}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ── CREATION MODAL ── */}
            <AnimatePresence>
                {isFormOpen && (
                    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-white dark:bg-black/70 backdrop-blur-sm">
                        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
                            className="w-full max-w-lg bg-white dark:bg-slate-950 border border-white/[0.06] rounded-2xl shadow-2xl p-8">
                            <div className="flex items-center justify-between mb-8">
                                <div className="flex items-center gap-3">
                                    <div className="h-10 w-10 rounded-xl bg-[#6366F1]/10 border border-[#6366F1]/15 flex items-center justify-center">
                                        <ArrowLeftRight className="h-5 w-5 text-[#6366F1]" />
                                    </div>
                                    <div>
                                        <h3 className="text-base font-semibold text-slate-800 dark:text-white">Nueva Operación Intercompany</h3>
                                        <p className="text-xs text-slate-500 mt-0.5">Transferencia con margen entre entidades</p>
                                    </div>
                                </div>
                                <button onClick={() => setIsFormOpen(false)} className="h-9 w-9 rounded-xl hover:bg-white/[0.06] flex items-center justify-center text-slate-500 hover:text-slate-800 dark:text-white transition-all"><X className="h-4 w-4" /></button>
                            </div>
                            <div className="space-y-5">
                                <div className="grid grid-cols-2 gap-4">
                                    {[{ label: "Empresa Emisora", val: formEmitter, set: setFormEmitter, filter: false }, { label: "Empresa Receptora", val: formReceiver, set: setFormReceiver, filter: true }].map((f) => (
                                        <div key={f.label} className="space-y-2">
                                            <label className="text-xs font-medium text-slate-500 dark:text-white/70">{f.label}</label>
                                            <select value={f.val} onChange={(e) => f.set(e.target.value)}
                                                className="w-full h-11 bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 text-sm font-medium text-slate-800 dark:text-white focus:border-[#6366F1]/50 focus:outline-none transition-colors appearance-none">
                                                <option value="" className="bg-white dark:bg-slate-900">Seleccionar...</option>
                                                {(f.filter ? companies.filter((c) => c.id !== formEmitter) : companies).map((c) => (
                                                    <option key={c.id} value={c.id} className="bg-white dark:bg-slate-900">{c.name}</option>
                                                ))}
                                            </select>
                                        </div>
                                    ))}
                                </div>
                                {formEmitter && formReceiver && (
                                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center justify-center gap-3 py-1">
                                        <span className="text-xs font-semibold text-slate-800 dark:text-white">{getName(formEmitter)}</span>
                                        <div className="w-12 h-[2px] bg-gradient-to-r from-[#6366F1] to-[#6366F1]/30" />
                                        <ArrowRight className="h-4 w-4 text-[#6366F1]" />
                                        <span className="text-xs font-semibold text-slate-800 dark:text-white">{getName(formReceiver)}</span>
                                    </motion.div>
                                )}
                                <div className="space-y-2">
                                    <label className="text-xs font-medium text-slate-500 dark:text-white/70">Concepto</label>
                                    <input type="text" value={formConcept} onChange={(e) => setFormConcept(e.target.value)} placeholder="Ej: Servicios de gestión Q1 2026"
                                        className="w-full h-11 bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 text-sm font-medium text-slate-800 dark:text-white placeholder:text-slate-600 focus:border-[#6366F1]/50 focus:outline-none transition-colors" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-medium text-slate-500 dark:text-white/70">Importe Base (€)</label>
                                    <input type="number" min="0" step="0.01" value={formBase} onChange={(e) => setFormBase(e.target.value)} placeholder="0,00"
                                        className="w-full h-11 bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 text-sm font-medium text-slate-800 dark:text-white focus:border-[#6366F1]/50 focus:outline-none transition-colors" />
                                </div>
                                {/* SLIDER: Interés por Autorealización */}
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <label className="text-xs font-medium text-slate-500 dark:text-white/70">Interés por Autorealización</label>
                                        <span className="text-sm font-bold text-[#6366F1]">{formMarkup}%</span>
                                    </div>
                                    <Slider value={[formMarkup]} onValueChange={([v]) => setFormMarkup(v)} min={0} max={25} step={0.5} className="py-1" />
                                    <div className="flex justify-between text-[10px] text-slate-600"><span>0%</span><span>25%</span></div>
                                </div>
                                {(parseFloat(formBase) || 0) > 0 && (
                                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-4 rounded-xl bg-[#6366F1]/[0.05] border border-[#6366F1]/15">
                                        <div className="flex items-center justify-between mb-2"><span className="text-xs text-slate-500 dark:text-white/70">Cálculo Automático</span><TrendingUp className="h-3.5 w-3.5 text-[#6366F1]" /></div>
                                        <div className="space-y-1.5">
                                            <div className="flex justify-between"><span className="text-xs text-slate-500">Base</span><span className="text-xs font-medium text-slate-500 dark:text-white/70">{(parseFloat(formBase) || 0).toLocaleString("es-ES", { minimumFractionDigits: 2 })}€</span></div>
                                            <div className="flex justify-between"><span className="text-xs text-slate-500">Intereses (+{formMarkup}%)</span><span className="text-xs font-medium text-[#6366F1]">+{interestAmt.toLocaleString("es-ES", { minimumFractionDigits: 2 })}€</span></div>
                                            <div className="h-px bg-white/[0.06] my-1" />
                                            <div className="flex justify-between"><span className="text-xs font-semibold text-slate-800 dark:text-white">Total</span><span className="text-sm font-bold text-slate-800 dark:text-white">{computedTotal.toLocaleString("es-ES", { minimumFractionDigits: 2 })}€</span></div>
                                        </div>
                                    </motion.div>
                                )}
                            </div>
                            <div className="flex items-center gap-3 mt-8">
                                <button onClick={() => setIsFormOpen(false)} disabled={isSaving} className="flex-1 h-12 rounded-xl border border-slate-300 dark:border-white/10 text-slate-500 dark:text-white/70 hover:text-slate-800 dark:text-white text-sm font-semibold transition-all">Cancelar</button>
                                <button onClick={handleCreate} disabled={isSaving} className="flex-1 h-12 rounded-xl bg-[#6366F1] hover:bg-[#818CF8] text-white text-sm font-semibold shadow-lg shadow-sm dark:shadow-[#6366F1]/25 transition-all flex items-center justify-center gap-2">
                                    {isSaving ? <><Loader2 className="h-4 w-4 animate-spin" /> Creando...</> : <><Save className="h-4 w-4" /> Crear Operación</>}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* ── CONNECTION SIDE PANEL ── */}
            <AnimatePresence>
                {panelConnection && (
                    <ConnectionPanel
                        emitterName={getName(panelConnection.emitter)}
                        receiverName={getName(panelConnection.receiver)}
                        operations={panelOps}
                        onClose={() => setPanelConnection(null)}
                    />
                )}
            </AnimatePresence>
        </div>
    );
}
