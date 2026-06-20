"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Company } from "@/types";
import { motion, AnimatePresence } from "framer-motion";
import {
    Network,
    Plus,
    Pencil,
    Trash2,
    Loader2,
    AlertTriangle,
    ArrowRight,
    Building2,
    X,
    Percent,
    Save,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useUser } from "@/contexts/UserContext";
import { toast } from "sonner";

// ─────────────────────────────────────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────────────────────────────────────

// Using global Company type from @/types

interface Participation {
    id: string;
    parent_company_id: string;
    child_company_id: string;
    ownership_pct: number;
    relationship_type: string;
    notes?: string | null;
    created_at?: string;
    parent?: Company;
    child?: Company;
}

interface CapitalStructureTabProps {
    companies: Company[];
}

const RELATIONSHIP_TYPES = [
    { value: "subsidiary", label: "Filial" },
    { value: "associate", label: "Asociada" },
    { value: "joint_venture", label: "Joint Venture" },
    { value: "branch", label: "Sucursal" },
];

// ─────────────────────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────────────────────

export function CapitalStructureTab({ companies }: CapitalStructureTabProps) {
    const { user } = useUser();
    const isLevel9 = user?.security_level === 9;

    const [participations, setParticipations] = useState<Participation[]>([]);
    const [loading, setLoading] = useState(true);

    // Modal states
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<Participation | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<Participation | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    // Form state
    const [formParent, setFormParent] = useState("");
    const [formChild, setFormChild] = useState("");
    const [formPct, setFormPct] = useState("100");
    const [formType, setFormType] = useState("subsidiary");
    const [formNotes, setFormNotes] = useState("");

    // ─── Fetch ───────────────────────────────────────────────────────
    const fetchParticipations = useCallback(async () => {
        try {
            const res = await fetch("/api/masters/participations");
            const result = await res.json();
            if (result.success) {
                setParticipations(result.data || []);
            }
        } catch (err) {
            console.error("Error fetching participations:", err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchParticipations();
    }, [fetchParticipations]);

    // ─── Open form (create or edit) ──────────────────────────────────
    const openCreateForm = () => {
        setEditingItem(null);
        setFormParent("");
        setFormChild("");
        setFormPct("100");
        setFormType("subsidiary");
        setFormNotes("");
        setIsFormOpen(true);
    };

    const openEditForm = (p: Participation) => {
        setEditingItem(p);
        setFormParent(p.parent_company_id);
        setFormChild(p.child_company_id);
        setFormPct(String(p.ownership_pct));
        setFormType(p.relationship_type);
        setFormNotes(p.notes || "");
        setIsFormOpen(true);
    };

    // ─── Save (create or update) ─────────────────────────────────────
    const handleSave = async () => {
        if (!formParent || !formChild) {
            toast.error("Selecciona Matriz y Filial.");
            return;
        }
        if (formParent === formChild) {
            toast.error("La Matriz y la Filial no pueden ser la misma entidad.");
            return;
        }
        const pct = parseFloat(formPct);
        if (isNaN(pct) || pct < 0 || pct > 100) {
            toast.error("El porcentaje debe estar entre 0 y 100.");
            return;
        }

        setIsSaving(true);
        try {
            const payload = {
                parent_company_id: formParent,
                child_company_id: formChild,
                ownership_pct: pct,
                relationship_type: formType,
                notes: formNotes || null,
            };

            const url = editingItem
                ? `/api/masters/participations/${editingItem.id}`
                : "/api/masters/participations";
            const method = editingItem ? "PATCH" : "POST";

            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            const result = await res.json();

            if (!result.success) throw new Error(result.error);

            toast.success(editingItem ? "Relación actualizada." : "Relación creada.");
            setIsFormOpen(false);
            fetchParticipations();
        } catch (err: any) {
            toast.error(err.message || "Error al guardar.");
        } finally {
            setIsSaving(false);
        }
    };

    // ─── Delete ──────────────────────────────────────────────────────
    const handleConfirmDelete = async () => {
        if (!deleteTarget) return;
        setIsDeleting(true);
        try {
            const res = await fetch(`/api/masters/participations/${deleteTarget.id}`, {
                method: "DELETE",
            });
            const result = await res.json();
            if (!result.success) throw new Error(result.error);
            toast.success("Participación eliminada.");
            setDeleteTarget(null);
            fetchParticipations();
        } catch (err: any) {
            toast.error(err.message || "Error al eliminar.");
        } finally {
            setIsDeleting(false);
        }
    };

    // ─── Helpers ─────────────────────────────────────────────────────
    const getCompanyName = (id: string) => companies.find(c => c.id === id)?.name || "—";
    const getInitial = (name: string) => (name || "?").charAt(0).toUpperCase();

    // ─── RENDER ──────────────────────────────────────────────────────
    return (
        <div className="space-y-6">
            {/* ── Header ── */}
            <div className="flex items-center justify-between">
                <div className="space-y-1">
                    <h2 className="text-xl font-black text-slate-800 dark:text-white uppercase italic tracking-tighter">
                        Estructura de Capital
                    </h2>
                    <p className="text-[10px] text-slate-500 dark:text-white/30 uppercase tracking-widest font-bold">
                        Mapa de consolidación corporativa • {participations.length} relacion{participations.length !== 1 ? "es" : ""}
                    </p>
                </div>
                {isLevel9 && (
                    <button
                        onClick={openCreateForm}
                        className="h-12 px-8 bg-white text-black font-black uppercase text-[10px] tracking-widest rounded-2xl hover:bg-violet-500 hover:text-white transition-all duration-500 shadow-2xl shadow-white/5 flex items-center gap-2.5"
                    >
                        <Plus className="h-4 w-4" /> Añadir Relación
                    </button>
                )}
            </div>

            {/* ── LOADING ── */}
            {loading ? (
                <div className="flex items-center justify-center py-20">
                    <Loader2 className="h-6 w-6 text-violet-500 animate-spin" />
                    <span className="ml-3 text-[10px] font-black text-slate-500 dark:text-white/20 uppercase tracking-widest">
                        Cargando estructura...
                    </span>
                </div>
            ) : participations.length === 0 ? (
                /* ── EMPTY STATE ── */
                <div className="flex flex-col items-center justify-center py-20 text-center">
                    <div className="relative mb-10">
                        <div className="h-28 w-28 rounded-[2rem] bg-violet-600/10 border border-violet-500/15 flex items-center justify-center">
                            <Network className="h-14 w-14 text-violet-500" />
                        </div>
                        <div className="absolute inset-0 bg-violet-500/15 blur-[60px] rounded-full pointer-events-none" />
                    </div>
                    <h3 className="text-2xl font-black text-slate-800 dark:text-white uppercase italic tracking-tighter mb-2">
                        Mapa de Consolidación
                    </h3>
                    <p className="text-sm text-white/25 max-w-md leading-relaxed mb-8">
                        Define las relaciones societarias entre las entidades del grupo:
                        matrices, filiales, asociadas y joint ventures con sus porcentajes de control.
                    </p>
                    {isLevel9 && (
                        <button
                            onClick={openCreateForm}
                            className="h-12 px-8 bg-violet-600 hover:bg-violet-500 text-white font-black uppercase text-[10px] tracking-[0.2em] rounded-2xl shadow-lg shadow-violet-600/25 transition-all flex items-center gap-2.5"
                        >
                            <Plus className="h-4 w-4" /> Configurar Relaciones
                        </button>
                    )}
                </div>
            ) : (
                /* ── DATA VIEW ── */
                <>
                    {/* Column Headers */}
                    <div className="grid grid-cols-[1fr_60px_1fr_140px_100px] items-center px-5 py-3">
                        <span className="text-[8px] font-black text-white/15 uppercase tracking-[0.3em]">Matriz</span>
                        <span />
                        <span className="text-[8px] font-black text-white/15 uppercase tracking-[0.3em]">Filial</span>
                        <span className="text-[8px] font-black text-white/15 uppercase tracking-[0.3em] text-center">Tipo</span>
                        <span className="text-[8px] font-black text-white/15 uppercase tracking-[0.3em] text-right">
                            {isLevel9 ? "Acciones" : ""}
                        </span>
                    </div>

                    {/* List Container */}
                    <div
                        className="rounded-3xl border border-white/[0.04] overflow-hidden"
                        style={{ maxHeight: "calc(100vh - 420px)" }}
                    >
                        <div
                            className="overflow-y-auto"
                            style={{ maxHeight: "calc(100vh - 420px)", scrollbarWidth: "thin", scrollbarColor: "rgba(139,92,246,0.15) transparent" }}
                        >
                            {participations.map((p, idx) => {
                                const parentName = p.parent?.name || getCompanyName(p.parent_company_id);
                                const childName = p.child?.name || getCompanyName(p.child_company_id);
                                const parentLogo = p.parent?.logo_url;
                                const childLogo = p.child?.logo_url;
                                const typeLabel = RELATIONSHIP_TYPES.find(t => t.value === p.relationship_type)?.label || p.relationship_type;

                                return (
                                    <div
                                        key={p.id}
                                        className={cn(
                                            "group grid grid-cols-[1fr_60px_1fr_140px_100px] items-center px-5 py-4 transition-all duration-200 hover:bg-slate-800/50",
                                            idx < participations.length - 1 && "border-b border-white/[0.04]"
                                        )}
                                    >
                                        {/* ── Parent Company ── */}
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div className="h-10 w-10 rounded-xl shrink-0 flex items-center justify-center overflow-hidden border border-white/[0.06] bg-white/[0.03]">
                                                {parentLogo ? (
                                                    <img src={parentLogo} alt={parentName} className="h-full w-full object-cover rounded-xl" />
                                                ) : (
                                                    <span className="text-sm font-black italic text-slate-500 dark:text-white/20">{getInitial(parentName)}</span>
                                                )}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-sm font-bold text-slate-800 dark:text-white truncate">{parentName}</p>
                                                <p className="text-[9px] text-slate-500 dark:text-white/20 font-medium">{p.parent?.cif || "—"}</p>
                                            </div>
                                        </div>

                                        {/* ── Arrow + Percentage ── */}
                                        <div className="flex items-center justify-center">
                                            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-violet-500/10 border border-violet-500/20">
                                                <span className="text-[9px] font-black text-violet-400">{p.ownership_pct}%</span>
                                                <ArrowRight className="h-3 w-3 text-violet-400" />
                                            </div>
                                        </div>

                                        {/* ── Child Company ── */}
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div className="h-10 w-10 rounded-xl shrink-0 flex items-center justify-center overflow-hidden border border-white/[0.06] bg-white/[0.03]">
                                                {childLogo ? (
                                                    <img src={childLogo} alt={childName} className="h-full w-full object-cover rounded-xl" />
                                                ) : (
                                                    <span className="text-sm font-black italic text-slate-500 dark:text-white/20">{getInitial(childName)}</span>
                                                )}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-sm font-bold text-slate-800 dark:text-white truncate">{childName}</p>
                                                <p className="text-[9px] text-slate-500 dark:text-white/20 font-medium">{p.child?.cif || "—"}</p>
                                            </div>
                                        </div>

                                        {/* ── Type Badge ── */}
                                        <div className="flex items-center justify-center">
                                            <span className="px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.06] text-[8px] font-black text-slate-500 dark:text-white/40 uppercase tracking-[0.15em]">
                                                {typeLabel}
                                            </span>
                                        </div>

                                        {/* ── Actions ── */}
                                        <div className="flex items-center justify-end gap-1">
                                            {isLevel9 && (
                                                <>
                                                    <button
                                                        onClick={() => openEditForm(p)}
                                                        className="h-9 w-9 rounded-xl bg-transparent hover:bg-white/[0.06] flex items-center justify-center text-slate-500 dark:text-white/20 hover:text-white transition-all"
                                                        title="Editar"
                                                    >
                                                        <Pencil className="h-3.5 w-3.5" />
                                                    </button>
                                                    <button
                                                        onClick={() => setDeleteTarget(p)}
                                                        className="h-9 w-9 rounded-xl bg-transparent hover:bg-red-500/10 flex items-center justify-center text-red-500/40 hover:text-red-500 transition-all"
                                                        title="Eliminar"
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </>
            )}

            {/* ═══════════════════════════════════════════════════════════
                CREATE / EDIT MODAL
               ═══════════════════════════════════════════════════════════ */}
            <AnimatePresence>
                {isFormOpen && (
                    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-white dark:bg-black/70 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 10 }}
                            transition={{ duration: 0.2 }}
                            className="w-full max-w-lg bg-white dark:bg-slate-900 border border-white/[0.06] rounded-3xl shadow-2xl p-8"
                        >
                            {/* Header */}
                            <div className="flex items-center justify-between mb-8">
                                <div>
                                    <h3 className="text-lg font-black text-slate-800 dark:text-white uppercase italic tracking-tight">
                                        {editingItem ? "Editar Relación" : "Nueva Relación"}
                                    </h3>
                                    <p className="text-[10px] text-slate-500 dark:text-white/20 font-bold uppercase tracking-widest mt-1">
                                        Estructura de capital corporativo
                                    </p>
                                </div>
                                <button onClick={() => setIsFormOpen(false)} className="h-9 w-9 rounded-xl hover:bg-white/[0.06] flex items-center justify-center text-slate-500 dark:text-white/30 hover:text-white transition-all">
                                    <X className="h-4 w-4" />
                                </button>
                            </div>

                            {/* Form */}
                            <div className="space-y-5">
                                {/* Parent */}
                                <div className="space-y-2">
                                    <label className="text-[9px] font-black text-slate-500 dark:text-white/30 uppercase tracking-[0.3em]">Empresa Matriz</label>
                                    <select
                                        value={formParent}
                                        onChange={e => setFormParent(e.target.value)}
                                        className="w-full h-11 bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 text-[11px] font-bold text-slate-800 dark:text-white focus:border-violet-500/50 focus:outline-none transition-colors appearance-none"
                                    >
                                        <option value="" className="bg-white dark:bg-slate-900">Seleccionar matriz...</option>
                                        {companies.map(c => (
                                            <option key={c.id} value={c.id} className="bg-white dark:bg-slate-900">{c.name}</option>
                                        ))}
                                    </select>
                                </div>

                                {/* Child */}
                                <div className="space-y-2">
                                    <label className="text-[9px] font-black text-slate-500 dark:text-white/30 uppercase tracking-[0.3em]">Empresa Filial</label>
                                    <select
                                        value={formChild}
                                        onChange={e => setFormChild(e.target.value)}
                                        className="w-full h-11 bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 text-[11px] font-bold text-slate-800 dark:text-white focus:border-violet-500/50 focus:outline-none transition-colors appearance-none"
                                    >
                                        <option value="" className="bg-white dark:bg-slate-900">Seleccionar filial...</option>
                                        {companies.map(c => (
                                            <option key={c.id} value={c.id} className="bg-white dark:bg-slate-900">{c.name}</option>
                                        ))}
                                    </select>
                                </div>

                                {/* Row: Percentage + Type */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-[9px] font-black text-slate-500 dark:text-white/30 uppercase tracking-[0.3em]">% Participación</label>
                                        <div className="relative">
                                            <input
                                                type="number"
                                                min="0"
                                                max="100"
                                                step="0.01"
                                                value={formPct}
                                                onChange={e => setFormPct(e.target.value)}
                                                className="w-full h-11 bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 pr-8 text-[11px] font-bold text-slate-800 dark:text-white focus:border-violet-500/50 focus:outline-none transition-colors"
                                            />
                                            <Percent className="absolute right-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-white/15" />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[9px] font-black text-slate-500 dark:text-white/30 uppercase tracking-[0.3em]">Tipo Relación</label>
                                        <select
                                            value={formType}
                                            onChange={e => setFormType(e.target.value)}
                                            className="w-full h-11 bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 text-[11px] font-bold text-slate-800 dark:text-white focus:border-violet-500/50 focus:outline-none transition-colors appearance-none"
                                        >
                                            {RELATIONSHIP_TYPES.map(t => (
                                                <option key={t.value} value={t.value} className="bg-white dark:bg-slate-900">{t.label}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                {/* Notes */}
                                <div className="space-y-2">
                                    <label className="text-[9px] font-black text-slate-500 dark:text-white/30 uppercase tracking-[0.3em]">Notas (Opcional)</label>
                                    <textarea
                                        value={formNotes}
                                        onChange={e => setFormNotes(e.target.value)}
                                        placeholder="Notas adicionales sobre la relación societaria..."
                                        rows={2}
                                        className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3 text-[11px] font-medium text-white placeholder:text-slate-400 dark:placeholder:text-white/15 focus:border-violet-500/50 focus:outline-none transition-colors resize-none"
                                    />
                                </div>
                            </div>

                            {/* Footer */}
                            <div className="flex items-center gap-3 mt-8">
                                <button
                                    onClick={() => setIsFormOpen(false)}
                                    disabled={isSaving}
                                    className="flex-1 h-12 rounded-2xl border border-slate-300 dark:border-white/10 text-slate-500 dark:text-white/40 hover:text-white hover:border-white/20 text-[10px] font-black uppercase tracking-[0.2em] transition-all"
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={handleSave}
                                    disabled={isSaving}
                                    className="flex-1 h-12 rounded-2xl bg-violet-600 hover:bg-violet-500 text-white text-[10px] font-black uppercase tracking-[0.2em] shadow-lg shadow-violet-600/25 transition-all flex items-center justify-center gap-2"
                                >
                                    {isSaving ? (
                                        <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Guardando...</>
                                    ) : (
                                        <><Save className="h-3.5 w-3.5" /> {editingItem ? "Guardar Cambios" : "Crear Relación"}</>
                                    )}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* ═══════════════════════════════════════════════════════════
                DELETE CONFIRMATION MODAL
               ═══════════════════════════════════════════════════════════ */}
            <AnimatePresence>
                {deleteTarget && (
                    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-white dark:bg-black/70 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 10 }}
                            transition={{ duration: 0.2 }}
                            className="w-full max-w-md bg-white dark:bg-slate-900 border border-white/[0.06] rounded-3xl shadow-2xl shadow-red-900/10 p-8"
                        >
                            <div className="flex justify-center mb-6">
                                <div className="h-16 w-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center">
                                    <AlertTriangle className="h-7 w-7 text-red-500" />
                                </div>
                            </div>

                            <h3 className="text-center text-lg font-black text-slate-800 dark:text-white uppercase italic tracking-tight mb-2">
                                Eliminar Participación
                            </h3>
                            <p className="text-center text-[11px] text-slate-500 dark:text-white/30 font-medium leading-relaxed mb-6">
                                ¿Eliminar la participación del holding entre{" "}
                                <span className="text-slate-800 dark:text-white font-bold">{deleteTarget.parent?.name || "Matriz"}</span>
                                {" "}y{" "}
                                <span className="text-slate-800 dark:text-white font-bold">{deleteTarget.child?.name || "Filial"}</span>?
                            </p>

                            <div className="p-4 rounded-2xl bg-red-500/[0.04] border border-red-500/10 mb-8">
                                <p className="text-[10px] text-red-400/70 font-bold uppercase tracking-wider text-center leading-relaxed">
                                    ⚠ Esta acción eliminará permanentemente el registro de participación societaria.
                                </p>
                            </div>

                            <div className="flex items-center gap-3">
                                <button
                                    onClick={() => setDeleteTarget(null)}
                                    disabled={isDeleting}
                                    className="flex-1 h-12 rounded-2xl border border-slate-300 dark:border-white/10 text-slate-500 dark:text-white/40 hover:text-white hover:border-white/20 text-[10px] font-black uppercase tracking-[0.2em] transition-all"
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={handleConfirmDelete}
                                    disabled={isDeleting}
                                    className="flex-1 h-12 rounded-2xl bg-red-600 hover:bg-red-500 text-white text-[10px] font-black uppercase tracking-[0.2em] shadow-lg shadow-red-600/25 transition-all flex items-center justify-center gap-2"
                                >
                                    {isDeleting ? (
                                        <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Eliminando...</>
                                    ) : (
                                        <><Trash2 className="h-3.5 w-3.5" /> Confirmar</>
                                    )}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
