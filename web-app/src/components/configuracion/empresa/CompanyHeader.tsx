'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Save, X, History, Building2, BadgeCheck } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { CompanySettings } from '@/hooks/configuracion/use-company-settings';

interface CompanyHeaderProps {
    data: CompanySettings | null;
    isDirty: boolean;
    isSaving: boolean;
    onSave: () => void;
    onCancel: () => void;
    onViewAudit: () => void;
}

export function CompanyHeader({
    data,
    isDirty,
    isSaving,
    onSave,
    onCancel,
    onViewAudit
}: CompanyHeaderProps) {
    if (!data) return null;

    return (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
            <div className="space-y-2">
                <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-2xl bg-[#C448FA]/10 flex items-center justify-center border border-[#C448FA]/20 shadow-2xl shadow-sm dark:shadow-[#C448FA]/10">
                        <Building2 className="h-6 w-6 text-[#C448FA]" />
                    </div>
                    <div className="space-y-1">
                        <h1 className="text-4xl font-black text-slate-800 dark:text-white uppercase italic tracking-tighter leading-none">Empresa</h1>
                        <div className="flex items-center gap-2">
                            <span className="text-[10px] font-black text-slate-500 dark:text-white/30 uppercase tracking-[0.2em]">{data.general.name} • CIF: {data.general.tax_id}</span>
                            <div className={cn(
                                "px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest border",
                                data.general.is_active
                                    ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500"
                                    : "bg-amber-500/10 border-amber-500/20 text-amber-500"
                            )}>
                                {data.general.is_active ? "Activa" : "Inactiva"}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex items-center gap-3">
                <Button
                    variant="ghost"
                    onClick={onViewAudit}
                    className="h-12 px-6 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-slate-500 dark:text-white/40 hover:bg-slate-200 dark:bg-white/10 hover:text-white transition-all font-black text-[9px] uppercase tracking-widest flex items-center gap-2"
                >
                    <History className="h-4 w-4" />
                    Auditoría
                </Button>
                <Button
                    variant="ghost"
                    onClick={onCancel}
                    disabled={!isDirty || isSaving}
                    className="h-12 px-6 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-slate-500 dark:text-white/40 hover:bg-slate-200 dark:bg-white/10 hover:text-white transition-all font-black text-[9px] uppercase tracking-widest"
                >
                    Cancelar
                </Button>
                <Button
                    onClick={onSave}
                    disabled={!isDirty || isSaving}
                    className={cn(
                        "h-12 px-8 rounded-xl font-black text-[9px] uppercase tracking-widest transition-all shadow-2xl relative overflow-hidden flex items-center gap-3",
                        isDirty
                            ? "bg-[#C448FA] text-white shadow-sm dark:shadow-[0_15px_45px_rgba(196,72,250,0.4)] hover:scale-105 active:scale-95"
                            : "bg-slate-100 dark:bg-white/5 text-white/20 cursor-not-allowed border border-slate-200 dark:border-white/5"
                    )}
                >
                    <Save className="h-4 w-4" />
                    {isSaving ? "Sincronizando..." : "Sincronizar Cambios"}
                </Button>
            </div>
        </div>
    );
}
