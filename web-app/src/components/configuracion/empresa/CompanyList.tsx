"use client";

import React, { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Pencil,
    Trash2,
    Loader2,
    AlertTriangle,
    Building2,
    Plus,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useUser } from "@/contexts/UserContext";
import { useCompany } from "@/contexts/CompanyContext";
import { toast } from "sonner";

// ─────────────────────────────────────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────────────────────────────────────

interface Company {
    id: string;
    name: string;
    legal_name?: string | null;
    cif?: string | null;
    code?: string | null;
    logo_url?: string | null;
    is_active?: boolean | null;
    tax_regime?: string | null;
    // Extended fields (may not exist in DB yet, handled gracefully)
    legal_form?: string | null;
    address?: string | null;
    phone?: string | null;
    email?: string | null;
}

interface CompanyListProps {
    companies: Company[];
    loading: boolean;
    onEdit: (company: Company) => void;
    onDelete: (companyId: string) => Promise<void>;
    onNewCompany: () => void;
    onRefresh: () => void;
    canManage?: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────────────────────

export default function CompanyList({
    companies,
    loading,
    onEdit,
    onDelete,
    onNewCompany,
    onRefresh,
    canManage = true,
}: CompanyListProps) {
    const { activeCompanyId } = useCompany();

    // Delete confirmation
    const [deleteTarget, setDeleteTarget] = useState<Company | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const handleConfirmDelete = useCallback(async () => {
        if (!deleteTarget) return;
        setIsDeleting(true);
        try {
            await onDelete(deleteTarget.id);
            toast.success(`"${deleteTarget.name}" eliminada correctamente.`);
            setDeleteTarget(null);
            onRefresh();
        } catch (err: any) {
            toast.error(err.message || "Error al eliminar la entidad.");
        } finally {
            setIsDeleting(false);
        }
    }, [deleteTarget, onDelete, onRefresh]);

    return (
        <div className="space-y-6">
            {/* ── Header ── */}
            <div className="flex items-center justify-between">
                <div className="space-y-1">
                    <h2 className="text-xl font-black text-slate-800 dark:text-white uppercase italic tracking-tighter">
                        Entidades del Sistema
                    </h2>
                    <p className="text-[10px] text-slate-500 dark:text-white/30 uppercase tracking-widest font-bold">
                        {companies.length} sociedad{companies.length !== 1 ? "es" : ""} registrada{companies.length !== 1 ? "s" : ""} • Gestión centralizada
                    </p>
                </div>
                <button
                    onClick={onNewCompany}
                    className="h-12 px-8 bg-white text-black font-black uppercase text-[10px] tracking-widest rounded-2xl hover:bg-violet-500 hover:text-white transition-all duration-500 shadow-2xl shadow-white/5 flex items-center gap-2.5"
                >
                    <Plus className="h-4 w-4" /> Nueva Entidad
                </button>
            </div>

            {/* ── Column Headers ── */}
            <div className="grid grid-cols-[1fr_120px_100px] md:grid-cols-[1fr_160px_100px] items-center px-5 py-3">
                <span className="text-[8px] font-black text-white/15 uppercase tracking-[0.3em]">Entidad</span>
                <span className="text-[8px] font-black text-white/15 uppercase tracking-[0.3em] text-center">Estado</span>
                <span className="text-[8px] font-black text-white/15 uppercase tracking-[0.3em] text-right">
                    {canManage ? "Acciones" : ""}
                </span>
            </div>

            {/* ── Financial Index List ── */}
            <div
                className="rounded-3xl border border-white/[0.04] overflow-hidden"
                style={{ maxHeight: "calc(100vh - 380px)" }}
            >
                <div className="overflow-y-auto" style={{ maxHeight: "calc(100vh - 380px)", scrollbarWidth: "thin", scrollbarColor: "rgba(139,92,246,0.15) transparent" }}>
                    {loading ? (
                        <div className="flex items-center justify-center py-20">
                            <Loader2 className="h-6 w-6 text-violet-500 animate-spin" />
                            <span className="ml-3 text-[10px] font-black text-slate-500 dark:text-white/20 uppercase tracking-widest">
                                Cargando entidades...
                            </span>
                        </div>
                    ) : companies.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-24 text-center">
                            <div className="h-20 w-20 rounded-3xl bg-white/[0.03] border border-white/[0.05] flex items-center justify-center mb-6">
                                <Building2 className="h-8 w-8 text-slate-500 dark:text-white/10" />
                            </div>
                            <p className="text-sm font-bold text-slate-500 dark:text-white/20 italic">No hay entidades registradas</p>
                            <p className="text-[10px] text-slate-500 dark:text-white/10 font-bold uppercase tracking-widest mt-1">
                                Crea tu primera sociedad para comenzar
                            </p>
                        </div>
                    ) : (
                        companies.map((company, idx) => {
                            const isCurrent = activeCompanyId === company.id;
                            const isActive = company.is_active !== false;
                            const initial = (company.name || "?").charAt(0).toUpperCase();

                            return (
                                <div
                                    key={company.id}
                                    className={cn(
                                        "group grid grid-cols-[1fr_120px_100px] md:grid-cols-[1fr_160px_100px] items-center px-5 py-4 transition-all duration-200",
                                        idx < companies.length - 1 && "border-b border-white/[0.04]",
                                        isCurrent
                                            ? "bg-violet-600/[0.06] ring-1 ring-inset ring-violet-500/30"
                                            : "hover:bg-slate-800/50"
                                    )}
                                >
                                    {/* ── Col 1: Avatar + Info ── */}
                                    <div className="flex items-center gap-4 min-w-0">
                                        {/* Avatar */}
                                        <div className={cn(
                                            "h-12 w-12 rounded-2xl shrink-0 flex items-center justify-center overflow-hidden border transition-colors",
                                            isCurrent
                                                ? "border-violet-500/40 bg-violet-500/10"
                                                : "border-white/[0.06] bg-white/[0.03] group-hover:border-slate-300 dark:border-white/10"
                                        )}>
                                            {company.logo_url ? (
                                                <img
                                                    src={company.logo_url}
                                                    alt={company.name}
                                                    className="h-full w-full object-cover rounded-2xl"
                                                />
                                            ) : (
                                                <span className={cn(
                                                    "text-lg font-black italic",
                                                    isCurrent ? "text-violet-400" : "text-slate-500 dark:text-white/20"
                                                )}>
                                                    {initial}
                                                </span>
                                            )}
                                        </div>

                                        {/* Stacked Info */}
                                        <div className="min-w-0 space-y-0.5">
                                            {/* Line 1: Name */}
                                            <h3 className={cn(
                                                "text-sm font-bold truncate",
                                                isCurrent ? "text-white" : "text-slate-700 dark:text-white/90"
                                            )}>
                                                {company.name}
                                            </h3>

                                            {/* Line 2: Code • CIF • Legal Form */}
                                            <div className="flex items-center gap-1.5 text-[10px] text-slate-500 dark:text-white/30 font-medium truncate">
                                                {company.code && (
                                                    <>
                                                        <span className="px-1.5 py-0.5 rounded bg-white/[0.04] text-[8px] font-black text-white/25 uppercase tracking-wider">
                                                            {company.code}
                                                        </span>
                                                        <span className="text-slate-500 dark:text-white/10">•</span>
                                                    </>
                                                )}
                                                {company.cif && (
                                                    <>
                                                        <span>{company.cif}</span>
                                                        <span className="text-slate-500 dark:text-white/10">•</span>
                                                    </>
                                                )}
                                                <span>{company.legal_name || "—"}</span>
                                            </div>

                                            {/* Line 3: Address • Phone • Email */}
                                            <div className="flex items-center gap-1.5 text-[9px] text-white/15 font-medium truncate">
                                                {company.address && (
                                                    <>
                                                        <span className="truncate max-w-[200px]">{company.address}</span>
                                                        {(company.phone || company.email) && <span className="text-white/8">•</span>}
                                                    </>
                                                )}
                                                {company.phone && (
                                                    <>
                                                        <span>{company.phone}</span>
                                                        {company.email && <span className="text-white/8">•</span>}
                                                    </>
                                                )}
                                                {company.email && <span className="truncate">{company.email}</span>}
                                                {!company.address && !company.phone && !company.email && (
                                                    <span className="italic">Sin datos de contacto</span>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* ── Col 2: Status ── */}
                                    <div className="flex items-center justify-center">
                                        {isCurrent ? (
                                            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20">
                                                <div className="h-2 w-2 rounded-full bg-violet-500 shadow-sm dark:shadow-[0_0_8px_rgba(139,92,246,0.6)] animate-pulse" />
                                                <span className="text-[8px] font-black text-violet-400 uppercase tracking-[0.2em]">
                                                    Activa
                                                </span>
                                            </div>
                                        ) : isActive ? (
                                            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/[0.06] border border-emerald-500/10">
                                                <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                                <span className="text-[8px] font-black text-emerald-400/70 uppercase tracking-[0.2em]">
                                                    Operativa
                                                </span>
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-50 dark:bg-white/[0.02] border border-white/[0.04]">
                                                <div className="h-1.5 w-1.5 rounded-full bg-white/20" />
                                                <span className="text-[8px] font-black text-slate-500 dark:text-white/20 uppercase tracking-[0.2em]">
                                                    Inactiva
                                                </span>
                                            </div>
                                        )}
                                    </div>

                                    {/* ── Col 3: Actions (only Level 9) ── */}
                                    <div className="flex items-center justify-end gap-1">
                                        {canManage && (
                                            <>
                                                <button
                                                    onClick={() => onEdit(company)}
                                                    className="h-9 w-9 rounded-xl bg-transparent hover:bg-white/[0.06] flex items-center justify-center text-slate-500 dark:text-white/20 hover:text-white transition-all"
                                                    title="Editar"
                                                >
                                                    <Pencil className="h-3.5 w-3.5" />
                                                </button>
                                                <button
                                                    onClick={() => setDeleteTarget(company)}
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
                        })
                    )}
                </div>
            </div>

            {/* ── Delete Confirmation Modal ── */}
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
                            {/* Warning icon */}
                            <div className="flex justify-center mb-6">
                                <div className="h-16 w-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center">
                                    <AlertTriangle className="h-7 w-7 text-red-500" />
                                </div>
                            </div>

                            <h3 className="text-center text-lg font-black text-slate-800 dark:text-white uppercase italic tracking-tight mb-2">
                                Eliminar Entidad
                            </h3>
                            <p className="text-center text-[11px] text-slate-500 dark:text-white/30 font-medium leading-relaxed mb-2">
                                Estás a punto de eliminar permanentemente:
                            </p>
                            <p className="text-center text-sm font-black text-slate-800 dark:text-white uppercase italic tracking-tight mb-6">
                                "{deleteTarget.name}"
                            </p>

                            <div className="p-4 rounded-2xl bg-red-500/[0.04] border border-red-500/10 mb-8">
                                <p className="text-[10px] text-red-400/70 font-bold uppercase tracking-wider text-center leading-relaxed">
                                    ⚠ Esta acción es irreversible. Se eliminarán todos los datos,
                                    movimientos y configuraciones asociados a la entidad.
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
                                        <>
                                            <Loader2 className="h-3.5 w-3.5 animate-spin" /> Eliminando...
                                        </>
                                    ) : (
                                        <>
                                            <Trash2 className="h-3.5 w-3.5" /> Confirmar
                                        </>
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

// Named re-export so both `import { CompanyList }` and `import CompanyList` work
export { CompanyList };
