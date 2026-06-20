"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    BudgetDashboardService 
} from '@/lib/brain/budget-dashboard.service';
import { 
    BudgetExecutiveSummary, 
    BudgetTrendPoint, 
    BudgetRiskAlert, 
    BudgetDashboardScope 
} from '@/lib/brain/contracts';
import { BudgetKpiStrip } from './BudgetKpiStrip';
import { BudgetTrendChart } from './BudgetTrendChart';
import { BudgetCapexOpexBreakdown } from './BudgetCapexOpexBreakdown';
import { BudgetRiskPanel } from './BudgetRiskPanel';
import { 
    Select, 
    SelectContent, 
    SelectItem, 
    SelectTrigger, 
    SelectValue 
} from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import { Building2, Landmark, Briefcase, Filter, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface BudgetExecutiveDashboardProps {
    versionId: string;
    companyId: string;
    onDrilldown?: (entityId: string) => void;
}

/**
 * Dashboard Ejecutivo de Presupuestos (Fase 12).
 * Componente principal que orquestra la visualización de KPIs, tendencias y riesgos.
 */
export function BudgetExecutiveDashboard({ versionId, companyId, onDrilldown }: BudgetExecutiveDashboardProps) {
    const [scope, setScope] = useState<BudgetDashboardScope>('COMPANY');
    const [scopeId, setScopeId] = useState<string | null>(companyId);
    
    const [summary, setSummary] = useState<BudgetExecutiveSummary | null>(null);
    const [trendData, setTrendData] = useState<BudgetTrendPoint[]>([]);
    const [riskAlerts, setRiskAlerts] = useState<BudgetRiskAlert[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadData() {
            setLoading(true);
            try {
                const [sum, trend, risk] = await Promise.all([
                    BudgetDashboardService.getExecutiveSummary(scope, scopeId, versionId),
                    BudgetDashboardService.getTrendAnalysis(scope, scopeId, versionId),
                    BudgetDashboardService.getRiskAnalysis(scope, scopeId, versionId)
                ]);

                setSummary(sum);
                setTrendData(trend);
                setRiskAlerts(risk);
            } catch (err: any) {
                console.error(err);
                toast.error("Error cargando dashboard ejecutivo");
            } finally {
                setLoading(false);
            }
        }

        loadData();
    }, [scope, scopeId, versionId]);

    return (
        <div className="space-y-10 p-4 lg:p-10 max-w-[1700px] mx-auto min-h-screen">
            {/* Header Control Panel */}
            <div className="flex flex-col xl:flex-row items-center justify-between gap-8 bg-white dark:bg-[#0a0a0a]/50 backdrop-blur-3xl border border-slate-200 dark:border-white/5 p-10 rounded-[3rem] shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                
                <div className="relative z-10 text-center xl:text-left">
                    <h2 className="text-4xl md:text-5xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase flex flex-col md:flex-row items-center gap-4">
                        <div className="p-4 bg-indigo-600/10 rounded-[2rem] border border-indigo-500/20">
                            <Filter className="h-8 w-8 text-indigo-500" />
                        </div>
                        Executive Board
                    </h2>
                    <p className="text-[11px] font-bold text-slate-500 uppercase tracking-[0.4em] mt-3 ml-1">Presupuesto · Control · Forecast · Grupo</p>
                </div>

                <div className="flex flex-wrap justify-center items-center gap-6 relative z-10">
                    <div className="flex items-center gap-2 bg-white dark:bg-black/40 p-2 rounded-[1.5rem] border border-slate-200 dark:border-white/5 backdrop-blur-md">
                        <button 
                            onClick={() => { setScope('GROUP'); setScopeId(null); }}
                            className={cn(
                                "flex items-center gap-3 px-6 py-3 rounded-xl text-[10px] font-black uppercase transition-all duration-500",
                                scope === 'GROUP' ? "bg-indigo-600 text-white shadow-xl shadow-indigo-600/20 scale-105" : "text-slate-500 hover:text-white"
                            )}
                        >
                            <Landmark className="h-4 w-4" />
                            Global
                        </button>
                        <button 
                            onClick={() => { setScope('COMPANY'); setScopeId(companyId); }}
                            className={cn(
                                "flex items-center gap-3 px-6 py-3 rounded-xl text-[10px] font-black uppercase transition-all duration-500",
                                scope === 'COMPANY' ? "bg-indigo-600 text-white shadow-xl shadow-indigo-600/20 scale-105" : "text-slate-500 hover:text-white"
                            )}
                        >
                            <Building2 className="h-4 w-4" />
                            Entity
                        </button>
                    </div>

                    <div className="h-12 w-px bg-slate-100 dark:bg-white/5 hidden xl:block" />

                    <Select value={scope} onValueChange={(val: any) => setScope(val)}>
                        <SelectTrigger className="w-[220px] bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/5 rounded-2xl h-14 text-[10px] font-black uppercase tracking-[0.2em] focus:ring-indigo-500/20 transition-all hover:bg-slate-200 dark:bg-white/10">
                            <div className="flex items-center gap-3">
                                {loading && <Loader2 className="h-3 w-3 animate-spin text-indigo-500" />}
                                <SelectValue placeholder="Análisis por..." />
                            </div>
                        </SelectTrigger>
                        <SelectContent className="bg-white dark:bg-[#0a0a0a] border-slate-300 dark:border-white/10 rounded-2xl overflow-hidden backdrop-blur-3xl">
                            <SelectItem value="COMPANY" className="text-[10px] font-black uppercase py-4 hover:bg-indigo-600/10 transition-colors">Sociedad Actual</SelectItem>
                            <SelectItem value="DEPARTMENT" className="text-[10px] font-black uppercase py-4 hover:bg-indigo-600/10 transition-colors">Departamentos</SelectItem>
                            <SelectItem value="COST_CENTER" className="text-[10px] font-black uppercase py-4 hover:bg-indigo-600/10 transition-colors">Centros de Coste</SelectItem>
                            <SelectItem value="PROJECT" className="text-[10px] font-black uppercase py-4 hover:bg-indigo-600/10 transition-colors">Proyectos</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <AnimatePresence mode="wait">
                {loading && !summary ? (
                    <motion.div
                        key="loading"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="space-y-8 animate-pulse"
                    >
                        <div className="grid grid-cols-6 gap-6 h-32 bg-slate-100 dark:bg-white/5 rounded-[3rem]" />
                        <div className="grid grid-cols-12 gap-8">
                            <div className="col-span-8 h-[450px] bg-slate-100 dark:bg-white/5 rounded-[3rem]" />
                            <div className="col-span-4 h-[450px] bg-slate-100 dark:bg-white/5 rounded-[3rem]" />
                        </div>
                    </motion.div>
                ) : (
                    <motion.div
                        key={`${scope}-${scopeId}`}
                        initial={{ opacity: 0, scale: 0.98, y: 30 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 1.02, y: -30 }}
                        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                        className="space-y-10"
                    >
                        {/* Summary Ribbon */}
                        {summary && <BudgetKpiStrip summary={summary} />}

                        {/* Central Intelligence Layer */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                            <div className="lg:col-span-8 flex flex-col gap-10">
                                <BudgetTrendChart data={trendData} />
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-10">
                                    {summary && <BudgetCapexOpexBreakdown summary={summary} />}
                                    <Card className="bg-white dark:bg-[#0a0a0a] border-slate-200 dark:border-white/5 rounded-[3rem] overflow-hidden p-12 flex flex-col justify-center items-center text-center relative group">
                                        <div className="absolute inset-0 bg-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                                        <div className="w-24 h-24 bg-indigo-500/10 rounded-[2rem] flex items-center justify-center mb-6 border border-indigo-500/20 group-hover:rotate-12 transition-transform duration-500">
                                            <Briefcase className="h-10 w-10 text-indigo-500" />
                                        </div>
                                        <h4 className="text-2xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase mb-3 relative z-10">Pipeline de Proyectos</h4>
                                        <p className="text-[11px] font-bold text-slate-500 uppercase tracking-[0.2em] max-w-[250px] leading-relaxed relative z-10">Análisis detallado de ejecución por hito y centro de beneficio</p>
                                        <button className="mt-8 px-8 py-3 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:bg-white/10 rounded-full text-[9px] font-black uppercase tracking-widest text-slate-500 dark:text-white/70 hover:text-slate-800 dark:text-white transition-all border border-slate-200 dark:border-white/5 relative z-10">
                                            Configurar Vista
                                        </button>
                                    </Card>
                                </div>
                            </div>

                            <div className="lg:col-span-4">
                                <BudgetRiskPanel alerts={riskAlerts} onDrilldown={onDrilldown} />
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
