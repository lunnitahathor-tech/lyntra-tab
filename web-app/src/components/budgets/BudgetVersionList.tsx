"use client";

import React from 'react';
import { 
    FileText, 
    ArrowLeft, 
    Lock, 
    Unlock, 
    Eye, 
    Edit3, 
    History,
    CheckCircle,
    AlertCircle,
    MoreHorizontal,
    Calculator
} from 'lucide-react';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BudgetPlan, BudgetVersion } from '@/lib/brain/contracts';
import { cn } from '@/lib/utils';

interface BudgetVersionListProps {
    plan: BudgetPlan;
    versions: BudgetVersion[];
    onBack: () => void;
    onSelectVersion: (version: BudgetVersion) => void;
    onCreateVersion: () => void;
    onCreateForecast?: (version: BudgetVersion) => void;
    loading?: boolean;
}

export function BudgetVersionList({ plan, versions, onBack, onSelectVersion, onCreateVersion, onCreateForecast, loading }: BudgetVersionListProps) {
    if (loading) {
        return (
            <div className="space-y-6 animate-pulse">
                <div className="h-20 bg-slate-100 dark:bg-white/5 rounded-3xl" />
                <div className="space-y-4">
                    {[1, 2].map(i => <div key={i} className="h-16 bg-slate-100 dark:bg-white/5 rounded-2xl" />)}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in slide-in-from-right duration-500">
            {/* Header con navegación atrás */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="flex items-center gap-4">
                    <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={onBack}
                        className="rounded-full bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:bg-white/10 text-slate-500 dark:text-white/70"
                    >
                        <ArrowLeft className="h-4 w-4" />
                    </Button>
                    <div>
                        <div className="flex items-center gap-2 text-indigo-500 font-black uppercase tracking-[0.2em] text-[9px]">
                            <History className="h-3 w-3" />
                            <span>Control de Versiones</span>
                        </div>
                        <h2 className="text-2xl font-black text-slate-800 dark:text-white italic tracking-tighter uppercase leading-tight">
                            {plan.name} <span className="text-indigo-600">/ Historial</span>
                        </h2>
                    </div>
                </div>
                <Button 
                    onClick={onCreateVersion}
                    className="h-11 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:bg-white/10 text-slate-800 dark:text-white border border-slate-300 dark:border-white/10 rounded-xl px-5 text-[10px] font-black uppercase tracking-widest transition-all"
                >
                    Nueva Versión
                </Button>
            </div>

            {/* Lista de Versiones */}
            <div className="space-y-4">
                {versions.length === 0 ? (
                    <div className="p-8 text-center bg-white/[0.01] border border-slate-200 dark:border-white/5 rounded-[2rem] border-dashed">
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 italic">No hay versiones registradas aún</p>
                    </div>
                ) : (
                    versions.sort((a, b) => b.version_number - a.version_number).map((version) => (
                        <Card 
                            key={version.id}
                            className="bg-slate-50 dark:bg-white/[0.02] border-slate-200 dark:border-white/5 rounded-3xl hover:bg-white/[0.04] transition-all overflow-hidden border-l-4 border-l-indigo-600"
                        >
                            <CardContent className="p-6 flex flex-col md:flex-row items-center justify-between gap-6">
                                <div className="flex items-center gap-5 flex-1 w-full">
                                    <div className="h-12 w-12 bg-slate-100 dark:bg-white/5 rounded-2xl flex items-center justify-center shrink-0">
                                        <FileText className="h-5 w-5 text-indigo-400" />
                                    </div>
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-3">
                                            <h4 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-tight">
                                                Versión {version.version_number}: {version.label}
                                            </h4>
                                            <Badge className={cn(
                                                "rounded flex items-center gap-1 text-[8px] font-black uppercase tracking-widest border-none px-2",
                                                version.status === 'APPROVED' ? "bg-emerald-500/10 text-emerald-500" :
                                                version.status === 'REVIEW' ? "bg-indigo-500/10 text-indigo-500" :
                                                "bg-slate-500/10 text-slate-500"
                                            )}>
                                                {version.status === 'APPROVED' ? <CheckCircle className="h-2.5 w-2.5" /> : <AlertCircle className="h-2.5 w-2.5" />}
                                                {version.status}
                                            </Badge>
                                        </div>
                                        <div className="flex items-center gap-4 text-[9px] text-slate-500 font-bold uppercase tracking-widest">
                                            <span className="flex items-center gap-1">
                                                {version.is_locked ? <Lock className="h-3 w-3 text-rose-500" /> : <Unlock className="h-3 w-3 text-emerald-500" />}
                                                {version.is_locked ? "Bloqueada" : "Editable"}
                                            </span>
                                            <span>•</span>
                                            <span>Creada: {new Date(version.created_at).toLocaleDateString()}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 w-full md:w-auto">
                                    <Button 
                                        variant="ghost" 
                                        size="sm"
                                        onClick={() => onSelectVersion(version)}
                                        className="flex-1 md:flex-none h-10 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:bg-white/10 text-slate-800 dark:text-white rounded-xl px-4 text-[9px] font-black uppercase tracking-widest"
                                    >
                                        <Eye className="mr-2 h-3.5 w-3.5" /> Ver Matriz
                                    </Button>
                                    {version.status === 'APPROVED' && version.version_type !== 'FORECAST' && (
                                        <Button 
                                            variant="ghost" 
                                            size="sm"
                                            onClick={() => onCreateForecast?.(version)}
                                            className="flex-1 md:flex-none h-10 bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 rounded-xl px-4 text-[9px] font-black uppercase tracking-widest"
                                        >
                                            <Calculator className="mr-2 h-3.5 w-3.5" /> Forecast
                                        </Button>
                                    )}
                                    {version.status !== 'APPROVED' && (
                                        <Button 
                                            disabled={version.is_locked}
                                            variant="ghost" 
                                            size="sm"
                                            className="flex-1 md:flex-none h-10 bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 rounded-xl px-4 text-[9px] font-black uppercase tracking-widest disabled:opacity-20"
                                            onClick={() => onSelectVersion(version)}
                                        >
                                            <Edit3 className="mr-2 h-3.5 w-3.5" /> Editar
                                        </Button>
                                    )}
                                    <Button variant="ghost" size="icon" className="h-10 w-10 text-slate-600">
                                        <MoreHorizontal className="h-4 w-4" />
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))
                )}
            </div>
        </div>
    );
}
