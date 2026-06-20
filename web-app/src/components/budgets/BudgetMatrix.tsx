"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { 
    Save, 
    RefreshCw, 
    MoreHorizontal, 
    ChevronLeft, 
    ChevronRight,
    Search,
    Plus,
    FileSpreadsheet,
    Zap,
    AlertCircle,
    Tag,
    ShieldCheck,
    BarChart3,
    TrendingUp,
    ArrowRightLeft
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
    BudgetLine, 
    BudgetPeriod, 
    BudgetAllocation, 
    BudgetScenario,
    BudgetVersion,
    BudgetVersionStatus,
    BudgetLineConsumptionSummary,
    BudgetControlPolicy
} from '@/lib/brain/contracts';
import { BudgetVarianceService } from '@/lib/brain/budget-variance.service';
import { BudgetReserveTransferDialog } from './BudgetReserveTransferDialog';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface BudgetMatrixProps {
    lines: BudgetLine[];
    periods: BudgetPeriod[];
    allocations: BudgetAllocation[];
    consumption?: BudgetLineConsumptionSummary[];
    scenarioId: string;
    onSave: (allocations: Partial<BudgetAllocation>[]) => Promise<void>;
    saving?: boolean;
    readonly?: boolean;
    currency?: string;
    policy?: BudgetControlPolicy;
    version?: BudgetVersion;
}

export function BudgetMatrix({ 
    lines, 
    periods, 
    allocations, 
    consumption = [],
    scenarioId, 
    onSave, 
    saving,
    readonly,
    currency = "€",
    policy,
    version
}: BudgetMatrixProps) {
    // Estado local para la edición rápida
    const [localValues, setLocalValues] = useState<Record<string, number>>({});
    const [dirtyKeys, setDirtyKeys] = useState<Set<string>>(new Set());
    const [viewMode, setViewMode] = useState<'PLANNED' | 'REAL' | 'VARIANCE'>('PLANNED');
    
    // Estados para gestión de reservas
    const [isTransferDialogOpen, setIsTransferDialogOpen] = useState(false);
    const [activeTargetLine, setActiveTargetLine] = useState<BudgetLine | null>(null);

    const reserveLines = useMemo(() => lines.filter(l => l.line_type === 'RESERVE'), [lines]);

    // Mapeo de consumo para acceso rápido
    const consumptionMap = useMemo(() => {
        const map: Record<string, BudgetLineConsumptionSummary> = {};
        consumption.forEach(c => {
            map[`${c.line_id}:${c.period_id}`] = c;
        });
        return map;
    }, [consumption]);

    // Inicializar valores locales desde las alocaciones existentes del escenario actual
    useEffect(() => {
        const values: Record<string, number> = {};
        allocations.forEach(alloc => {
            if (alloc.scenario_id === scenarioId) {
                values[`${alloc.line_id}:${alloc.period_id}`] = Number(alloc.amount);
            }
        });
        setLocalValues(values);
        setDirtyKeys(new Set());
    }, [allocations, scenarioId]);

    const handleInputChange = (lineId: string, periodId: string, value: string) => {
        const numValue = parseFloat(value.replace(',', '.')) || 0;
        const key = `${lineId}:${periodId}`;
        
        setLocalValues(prev => ({
            ...prev,
            [key]: numValue
        }));
        
        setDirtyKeys(prev => {
            const next = new Set(prev);
            next.add(key);
            return next;
        });
    };

    // Cálculos de Totales en Caliente
    const totalsPerLine = useMemo(() => {
        const totals: Record<string, { planned: number, real: number, ic: number }> = {};
        lines.forEach(line => {
            let pSum = 0;
            let rSum = 0;
            let iSum = 0;
            periods.forEach(period => {
                const key = `${line.id}:${period.id}`;
                pSum += localValues[key] || 0;
                rSum += consumptionMap[key]?.accrued || 0;
                iSum += consumptionMap[key]?.intercompany_impact || 0;
            });
            totals[line.id] = { planned: pSum, real: rSum, ic: iSum };
        });
        return totals;
    }, [lines, periods, localValues, consumptionMap]);

    const grandTotalPlanned = useMemo(() => {
        return Object.values(totalsPerLine).reduce((acc, curr) => acc + curr.planned, 0);
    }, [totalsPerLine]);

    const grandTotalReal = useMemo(() => {
        return Object.values(totalsPerLine).reduce((acc, curr) => acc + curr.real, 0);
    }, [totalsPerLine]);

    const handleSave = async () => {
        if (dirtyKeys.size === 0) {
            toast.info("No hay cambios pendientes");
            return;
        }

        const updates: Partial<BudgetAllocation>[] = Array.from(dirtyKeys).map(key => {
            const [lineId, periodId] = key.split(':');
            return {
                line_id: lineId,
                period_id: periodId,
                scenario_id: scenarioId,
                amount: localValues[key]
            };
        });

        try {
            await onSave(updates);
            setDirtyKeys(new Set());
        } catch (err) {
            // Error manejado en el hook
        }
    };

    if (lines.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-20 bg-slate-50 dark:bg-white/[0.02] border border-dashed border-slate-300 dark:border-white/10 rounded-[3rem]">
                <div className="p-4 bg-slate-100 dark:bg-white/5 rounded-full mb-4">
                    <Zap className="h-8 w-8 text-indigo-500 opacity-50" />
                </div>
                <h3 className="text-xl font-black text-slate-800 dark:text-white italic tracking-tighter uppercase">Sin líneas de presupuesto</h3>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-2">Añade tu primera línea para empezar a planificar</p>
            </div>
        );
    }
    const getUsageStatus = (pVal: number, rVal: number, pol?: BudgetControlPolicy) => {
        if (!pol || pVal <= 0) return 'normal' as const;
        const ratio = rVal / pVal;
        if (ratio > 1.0) return 'exceeded' as const;
        if (ratio >= (pol.critical_threshold || 0.95)) return 'critical' as const;
        if (ratio >= (pol.warning_threshold || 0.8)) return 'warning' as const;
        return 'normal' as const;
    };

    return (
        <div className="flex flex-col h-full bg-white dark:bg-[#050505] rounded-[3rem] border border-slate-200 dark:border-white/5 overflow-hidden shadow-2xl relative">
            {/* Cabecera de la Matriz con Totales */}
            <div className="p-8 border-b border-slate-200 dark:border-white/5 bg-white/[0.01] flex justify-between items-center">
                <div className="flex items-center gap-10">
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Presupuesto {viewMode === 'PLANNED' ? 'Proyectado' : 'Ejecutado'}</p>
                        <h4 className="text-4xl font-black text-slate-800 dark:text-white italic tracking-tighter">
                            {(viewMode === 'PLANNED' ? grandTotalPlanned : grandTotalReal).toLocaleString()} <span className="text-lg opacity-40">{currency}</span>
                        </h4>
                    </div>

                    <div className="flex bg-slate-100 dark:bg-white/5 p-1 rounded-2xl border border-slate-200 dark:border-white/5">
                        <button 
                            onClick={() => setViewMode('PLANNED')}
                            className={cn(
                                "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                                viewMode === 'PLANNED' ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/20" : "text-slate-500 hover:text-white"
                            )}
                        >
                            Planificación
                        </button>
                        <button 
                            onClick={() => setViewMode('REAL')}
                            className={cn(
                                "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                                viewMode === 'REAL' ? "bg-emerald-600 text-white shadow-lg shadow-emerald-500/20" : "text-slate-500 hover:text-white"
                            )}
                        >
                            Consumo Real
                        </button>
                        <button 
                            onClick={() => setViewMode('VARIANCE')}
                            className={cn(
                                "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                                viewMode === 'VARIANCE' ? "bg-amber-600 text-white shadow-lg shadow-amber-500/20" : "text-slate-500 hover:text-white"
                            )}
                        >
                            Variaciones
                        </button>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    {policy && (
                        <div className="flex items-center gap-2 bg-slate-100 dark:bg-white/5 px-3 py-2 rounded-2xl border border-slate-200 dark:border-white/5 mr-4">
                            <ShieldCheck className="h-3.5 w-3.5 text-indigo-400" />
                            <div className="flex flex-col">
                                <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Hard Stop</span>
                                <span className="text-[10px] font-bold text-slate-800 dark:text-white uppercase">{policy.hard_stop_enabled ? 'Activado' : 'Desactivado'}</span>
                            </div>
                        </div>
                    )}
                    {dirtyKeys.size > 0 && viewMode === 'PLANNED' && (
                        <Badge className="bg-amber-500/10 text-amber-500 border-none px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest animate-pulse">
                            {dirtyKeys.size} cambios sin guardar
                        </Badge>
                    )}
                    <Button 
                        onClick={handleSave}
                        disabled={saving || readonly || dirtyKeys.size === 0 || viewMode === 'REAL'}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl h-12 px-6 font-black uppercase tracking-widest flex items-center gap-2"
                    >
                        {saving ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                        {viewMode === 'REAL' ? "Modo Consulta Real" : (readonly ? "Solo Lectura" : "Guardar Matriz")}
                    </Button>
                </div>
            </div>

            {/* Grid Container */}
            <div className="flex-1 overflow-auto custom-scrollbar">
                <table className="w-full border-collapse">
                    <thead className="sticky top-0 z-20 bg-white dark:bg-[#050505] shadow-sm">
                        <tr>
                            <th className="sticky left-0 z-30 bg-white dark:bg-[#050505] p-6 text-left border-b border-r border-slate-200 dark:border-white/5 min-w-[300px]">
                                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Líneas y Conceptos</span>
                            </th>
                            {periods.map(period => (
                                <th key={period.id} className="p-4 border-b border-slate-200 dark:border-white/5 border-r min-w-[140px] text-center bg-white/[0.01]">
                                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-700 dark:text-white/80">{period.label}</p>
                                    <p className="text-[8px] font-bold text-slate-600 uppercase tracking-tighter mt-0.5">Periodo Operativo</p>
                                </th>
                            ))}
                            <th className="sticky right-0 z-30 bg-white dark:bg-[#080808] p-4 border-b border-slate-200 dark:border-white/5 min-w-[160px] text-center shadow-sm dark:shadow-[-4px_0_8px_rgba(0,0,0,0.5)]">
                                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-400">Total Línea</span>
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {lines.map((line, lIdx) => (
                            <tr key={line.id} className="group hover:bg-slate-50 dark:bg-white/[0.02] transition-colors">
                                <td className={cn(
                                    "p-4 border-b border-r border-slate-200 dark:border-white/5 sticky left-0 z-20 bg-white dark:bg-[#080808] group-hover:bg-[#0a0a0a] transition-all",
                                    line.line_type === 'RESERVE' && "border-l-4 border-l-indigo-600 bg-indigo-600/[0.02]"
                                )}>
                                    <div className="flex items-start justify-between">
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2">
                                                <p className={cn(
                                                    "text-[11px] font-black uppercase tracking-tight",
                                                    line.line_type === 'RESERVE' ? "text-indigo-400" : "text-slate-800 dark:text-white"
                                                )}>
                                                    {line.name}
                                                </p>
                                                {line.line_type === 'RESERVE' && (
                                                    <Badge className="bg-indigo-600/10 text-indigo-500 border-none text-[8px] h-4 rounded-md">Reserva</Badge>
                                                )}
                                            </div>
                                            <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">{line.code || 'NO-CODE'} • {line.line_type}</p>
                                        </div>
                                        
                                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            {!readonly && line.line_type !== 'RESERVE' && (
                                                <Button 
                                                    variant="ghost" 
                                                    size="icon" 
                                                    className="h-7 w-7 rounded-lg hover:bg-indigo-600/20 text-slate-500 hover:text-indigo-400"
                                                    title="Solicitar refuerzo de reserva"
                                                    onClick={() => {
                                                        setActiveTargetLine(line);
                                                        setIsTransferDialogOpen(true);
                                                    }}
                                                >
                                                    <Zap className="h-3.5 w-3.5" />
                                                </Button>
                                            )}
                                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 text-slate-500">
                                                <MoreHorizontal className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                </td>
                                {periods.map(period => {
                                    const key = `${line.id}:${period.id}`;
                                    const isDirty = dirtyKeys.has(key);
                                    const pVal = localValues[key] || 0;
                                    const cItem = consumptionMap[key];
                                    const rVal = cItem?.accrued || 0;
                                    const boost = cItem?.funding_boost || 0;
                                    const icImpact = cItem?.intercompany_impact || 0;
                                    
                                    // Disponibilidad: Planificado + Boost - Real - Impacto Intercompany
                                    const diff = (pVal + boost) - (rVal + icImpact); 
                                    const isOverspent = diff < 0;
                                    
                                    const usageStatus = getUsageStatus(pVal + boost, rVal + icImpact, policy);
                                    const statusColors = {
                                        exceeded: "text-rose-500",
                                        critical: "text-amber-500",
                                        warning: "text-yellow-400",
                                        normal: "text-emerald-400"
                                    };

                                    const isForecast = version?.version_type === 'FORECAST';
                                    const periodMonth = new Date(period.start_date).getUTCMonth() + 1;
                                    const isPast = isForecast && version?.forecast_month && periodMonth <= version.forecast_month;
                                    
                                    // Blending: En Forecast, si es pasado, usamos el valor Real (rVal)
                                    const currentVal = isPast ? rVal : pVal;
                                    const totalPlanned = pVal + boost;


                                    return (
                                        <td key={period.id} className={cn(
                                            "p-2 border-b border-r border-slate-200 dark:border-white/5 focus-within:bg-indigo-600/5 transition-colors relative",
                                            isPast && "bg-emerald-500/[0.03]"
                                        )}>
                                            {viewMode === 'PLANNED' ? (
                                                <div className="relative">
                                                    <Input 
                                                        type="text"
                                                        disabled={readonly || isPast}
                                                        value={currentVal.toLocaleString('es-ES')}
                                                        onChange={(e) => handleInputChange(line.id, period.id, e.target.value)}
                                                        className={cn(
                                                            "w-full bg-transparent border-none text-right font-black italic tracking-tighter text-sm h-10 focus-visible:ring-0 px-3 transition-all",
                                                            isPast ? "text-emerald-400" : (isDirty ? "text-amber-500" : (boost > 0 ? "text-indigo-400" : "text-slate-800 dark:text-white group-hover:text-indigo-200")),
                                                            (readonly || isPast) && "cursor-not-allowed opacity-60"
                                                        )}
                                                    />
                                                    {isDirty && <div className="absolute top-1 right-1 w-1 h-1 rounded-full bg-amber-500 animate-pulse" />}
                                                    {isPast && <div className="absolute top-1 left-2 text-[6px] font-black uppercase text-emerald-500/50">Actual</div>}
                                                    {boost > 0 && !isPast && (
                                                        <div className="absolute -top-1 right-2 flex items-center gap-0.5" title={`Refuerzo de reserva: +${boost.toLocaleString()}€`}>
                                                            <div className="w-1 h-1 rounded-full bg-indigo-500" />
                                                            <span className="text-[7px] font-black text-indigo-500">+{boost.toLocaleString()}</span>
                                                        </div>
                                                    )}
                                                    {icImpact !== 0 && (
                                                        <div className="absolute -bottom-1 left-2 flex items-center gap-0.5" title={`Impacto Intercompany: ${icImpact > 0 ? '-' : '+'}${Math.abs(icImpact).toLocaleString()}€`}>
                                                            <ArrowRightLeft className={cn("h-2 w-2", icImpact > 0 ? "text-amber-500" : "text-emerald-500")} />
                                                            <span className={cn("text-[7px] font-black", icImpact > 0 ? "text-amber-500" : "text-emerald-500")}>
                                                                {icImpact > 0 ? `-${icImpact.toLocaleString()}` : `+${Math.abs(icImpact).toLocaleString()}`}
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>
                                            ) : viewMode === 'REAL' ? (
                                                <div className="p-1 px-3 min-h-[40px] flex flex-col items-end justify-center cursor-help group/cell relative" title={usageStatus !== 'normal' ? `Estado: ${usageStatus.toUpperCase()}` : "Gasto controlado"}>
                                                    <p className={cn(
                                                        "text-sm font-black italic tracking-tighter transition-colors",
                                                        statusColors[usageStatus]
                                                    )}>
                                                        {rVal.toLocaleString()}
                                                    </p>
                                                    <p className={cn(
                                                        "text-[9px] font-bold uppercase tracking-tighter",
                                                        isOverspent ? "text-rose-500" : "text-slate-600"
                                                    )}>
                                                        {isOverspent ? `Exceso: ${Math.abs(diff).toLocaleString()}` : `Disp: ${diff.toLocaleString()}`}
                                                    </p>
                                                    {usageStatus !== 'normal' && (
                                                        <div className={cn(
                                                            "absolute top-2 left-1 w-1 h-3 rounded-full",
                                                            usageStatus === 'exceeded' ? "bg-rose-500" :
                                                            usageStatus === 'critical' ? "bg-amber-500" : "bg-yellow-400"
                                                        )} />
                                                    )}
                                                </div>
                                            ) : (
                                                <div className={cn(
                                                    "p-1 px-3 min-h-[40px] flex flex-col items-end justify-center transition-all",
                                                    BudgetVarianceService.getStatusBg(
                                                        BudgetVarianceService.calculateVariance(rVal + icImpact, totalPlanned, policy).status,
                                                        Math.min(Math.abs(BudgetVarianceService.calculateVariance(rVal + icImpact, totalPlanned, policy).percentage_delta) / 100, 0.4)
                                                    )
                                                )}>
                                                    <p className={cn(
                                                        "text-sm font-black italic tracking-tighter",
                                                        BudgetVarianceService.getStatusColor(BudgetVarianceService.calculateVariance(rVal + icImpact, totalPlanned, policy).status)
                                                    )}>
                                                        {BudgetVarianceService.formatPercentage(BudgetVarianceService.calculateVariance(rVal + icImpact, totalPlanned, policy).percentage_delta)}
                                                    </p>
                                                    <p className="text-[8px] font-bold text-slate-500 dark:text-white/40 uppercase tracking-widest">
                                                        {BudgetVarianceService.calculateVariance(rVal + icImpact, totalPlanned, policy).absolute_delta.toLocaleString()} {currency}
                                                    </p>
                                                </div>
                                            )}
                                        </td>
                                    );
                                })}
                                <td className="sticky right-0 z-10 bg-white dark:bg-[#080808] p-4 border-b border-slate-200 dark:border-white/5 text-right shadow-sm dark:shadow-[-4px_0_8px_rgba(0,0,0,0.5)]">
                                    <div className="flex flex-col items-end">
                                        <p className={cn(
                                            "text-[12px] font-black italic tracking-tighter",
                                            viewMode === 'PLANNED' ? "text-indigo-400" : "text-emerald-400"
                                        )}>
                                            {(viewMode === 'PLANNED' ? totalsPerLine[line.id].planned : (totalsPerLine[line.id].real + totalsPerLine[line.id].ic)).toLocaleString()} 
                                            <span className="text-[9px] opacity-40 ml-1">{currency}</span>
                                        </p>
                                        {viewMode === 'REAL' && (
                                            <p className={cn(
                                                "text-[8px] font-bold uppercase",
                                                totalsPerLine[line.id].planned - (totalsPerLine[line.id].real + totalsPerLine[line.id].ic) < 0 ? "text-rose-500" : "text-slate-600"
                                            )}>
                                                Var: {(totalsPerLine[line.id].planned - (totalsPerLine[line.id].real + totalsPerLine[line.id].ic)).toLocaleString()}
                                            </p>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                    <tfoot className="sticky bottom-0 z-20 bg-white dark:bg-[#0a0a0a] shadow-sm dark:shadow-[0_-4px_8px_rgba(0,0,0,0.5)]">
                        <tr className="bg-indigo-600/5">
                            <td className="sticky left-0 z-10 bg-white dark:bg-[#0a0a0a] p-6 border-t border-r border-slate-300 dark:border-white/10">
                                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-500">Total Periodo</span>
                            </td>
                            {periods.map(period => {
                                let currentPeriodPlanned = 0;
                                let currentPeriodReal = 0;
                                lines.forEach(l => {
                                    const key = `${l.id}:${period.id}`;
                                    const cItem = consumptionMap[key];
                                    const boost = cItem?.funding_boost || 0;
                                    const pVal = localValues[key] || 0;

                                    currentPeriodPlanned += pVal + boost; 
                                    currentPeriodReal += (cItem?.accrued || 0) + (cItem?.intercompany_impact || 0);
                                });

                                return (
                                    <td key={period.id} className="p-4 border-t border-r border-slate-300 dark:border-white/10 text-right">
                                        <p className={cn(
                                            "text-[11px] font-black italic tracking-tighter",
                                            viewMode === 'PLANNED' ? "text-emerald-400" : "text-indigo-300"
                                        )}>
                                            {(viewMode === 'PLANNED' ? currentPeriodPlanned : currentPeriodReal).toLocaleString()}
                                        </p>
                                    </td>
                                );
                            })}
                            <td className="sticky right-0 z-10 bg-indigo-950 p-4 border-t border-indigo-500/20 text-right">
                                <p className="text-[14px] font-black italic tracking-tighter text-slate-800 dark:text-white">
                                    {(viewMode === 'PLANNED' ? grandTotalPlanned : grandTotalReal).toLocaleString()} <span className="text-[10px] opacity-50">{currency}</span>
                                </p>
                            </td>
                        </tr>
                    </tfoot>
                </table>
            </div>

            {/* Diálogo de Transferencia de Reserva */}
            <BudgetReserveTransferDialog 
                open={isTransferDialogOpen}
                onOpenChange={setIsTransferDialogOpen}
                targetLine={activeTargetLine}
                periods={periods}
                reserveLines={reserveLines}
                companyId={version?.company_id || ""}
                onSuccess={() => {
                    // Refrescar al devolver el control al parent
                    window.location.reload(); 
                }}
            />
        </div>
    );
}
