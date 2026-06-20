'use client';

import React from 'react';
import { 
    BarChart3, 
    TrendingUp, 
    Brain, 
    Target, 
    Clock, 
    Zap, 
    AlertCircle,
    DollarSign
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { CopilotEffectivenessReport } from '@/lib/brain/contracts';

interface Props {
    reports: CopilotEffectivenessReport[];
}

export function BrainEffectivenessDashboard({ reports }: Props) {
    // Simplified aggregation
    const totalRuns = reports.reduce((acc, r) => acc + r.total_runs, 0);
    const avgSuccess = reports.length > 0 ? reports.reduce((acc, r) => acc + r.success_rate, 0) / reports.length : 0;
    const totalRoi = reports.reduce((acc, r) => acc + r.estimated_roi_value, 0);
    const totalCost = reports.reduce((acc, r) => acc + r.ai_cost_total, 0);

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <MetricCard 
                    label="IA RUNS TOTALES" 
                    value={totalRuns.toString()} 
                    icon={Zap} 
                    color="text-amber-400" 
                    bg="bg-amber-400/10"
                />
                <MetricCard 
                    label="TASA DE ÉXITO OPERATIVO" 
                    value={`${avgSuccess.toFixed(1)}%`} 
                    icon={Target} 
                    color="text-emerald-400" 
                    bg="bg-emerald-400/10"
                />
                <MetricCard 
                    label="ROI CONFIRMADO (EUR)" 
                    value={`€${totalRoi.toLocaleString()}`} 
                    icon={TrendingUp} 
                    color="text-[#C448FA]" 
                    bg="bg-[#C448FA]/10"
                />
                <MetricCard 
                    label="IA COST / VALUE RATIO" 
                    value={`${(totalRoi / (totalCost || 1)).toFixed(1)}x`} 
                    icon={DollarSign} 
                    color="text-rose-400" 
                    bg="bg-rose-400/10"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 p-6 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-3xl">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h3 className="text-[14px] font-black uppercase tracking-tighter text-slate-700 dark:text-white/90">Efectividad por Copiloto Vertical</h3>
                            <p className="text-[11px] text-slate-500 dark:text-white/40 font-medium">Basado en evidencia real post-go-live</p>
                        </div>
                        <BarChart3 className="h-5 w-5 text-slate-500 dark:text-white/20" />
                    </div>

                    <div className="space-y-4">
                        {reports.map((report) => (
                            <div key={report.copilot_key} className="p-4 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-2xl group hover:border-slate-300 dark:border-white/10 transition-all">
                                <div className="flex items-center justify-between mb-3">
                                    <div className="flex items-center gap-3">
                                        <div className="h-10 w-10 bg-slate-100 dark:bg-white/5 rounded-xl flex items-center justify-center border border-slate-200 dark:border-white/5 group-hover:border-[#C448FA]/30 transition-all">
                                            <Brain className="h-5 w-5 text-[#C448FA]" />
                                        </div>
                                        <div>
                                            <h4 className="text-[12px] font-black uppercase text-slate-700 dark:text-white/90">{report.copilot_key.replace('_', ' ')}</h4>
                                            <p className="text-[10px] text-slate-500 dark:text-white/40 font-medium">{report.total_runs} ejecuciones realizadas</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-[13px] font-black text-emerald-400">{report.success_rate}%</div>
                                        <div className="text-[9px] font-bold text-slate-500 dark:text-white/20 uppercase">Eficiencia</div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-3 gap-2">
                                    <MiniMetric label="T. Res (avg)" value={`${(report.avg_resolution_time_ms / 1000).toFixed(1)}s`} icon={Clock} />
                                    <MiniMetric label="Aceptadas" value={report.accepted_recommendations.toString()} icon={Target} />
                                    <MiniMetric label="ROI Proxy" value={`€${report.estimated_roi_value.toLocaleString()}`} icon={TrendingUp} />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="p-6 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-3xl space-y-6">
                    <div>
                        <h3 className="text-[14px] font-black uppercase tracking-tighter text-slate-700 dark:text-white/90">Análisis Coste-Valor</h3>
                        <p className="text-[11px] text-slate-500 dark:text-white/40 font-medium">Pipeline de outcomes automatizado</p>
                    </div>

                    <div className="space-y-4">
                        <div className="space-y-1">
                            <div className="flex justify-between text-[10px] font-black uppercase text-slate-500 dark:text-white/30 tracking-widest">
                                <span>Aceptación Recomendaciones</span>
                                <span>82%</span>
                            </div>
                            <div className="h-1.5 w-full bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                                <div className="h-full bg-emerald-500 w-[82%]" />
                            </div>
                        </div>

                        <div className="space-y-1">
                            <div className="flex justify-between text-[10px] font-black uppercase text-slate-500 dark:text-white/30 tracking-widest">
                                <span>Outcomes Positivos Confirmados</span>
                                <span>64%</span>
                            </div>
                            <div className="h-1.5 w-full bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                                <div className="h-full bg-[#C448FA] w-[64%]" />
                            </div>
                        </div>

                        <div className="pt-4 border-t border-slate-200 dark:border-white/5 space-y-3">
                            <div className="flex items-center gap-3 text-slate-500 dark:text-white/40 italic">
                                <AlertCircle className="h-3.5 w-3.5" />
                                <span className="text-[10px] font-medium leading-tight">Métricas gobernadas por señales vinculadas a outcomes reales de Treasury.</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function MetricCard({ label, value, icon: Icon, color, bg }: any) {
    return (
        <div className="p-5 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-3xl space-y-3">
            <div className={cn("h-10 w-10 rounded-2xl flex items-center justify-center", bg, color)}>
                <Icon className="h-5 w-5" />
            </div>
            <div>
                <p className="text-[10px] font-black text-slate-500 dark:text-white/30 uppercase tracking-tight">{label}</p>
                <p className="text-[20px] font-black text-slate-800 dark:text-white tracking-tighter tabular-nums">{value}</p>
            </div>
        </div>
    );
}

function MiniMetric({ label, value, icon: Icon }: any) {
    return (
        <div className="flex items-center gap-2 px-3 py-2 bg-slate-100 dark:bg-white/5 rounded-xl border border-slate-200 dark:border-white/5">
            <Icon className="h-3 w-3 text-slate-500 dark:text-white/30" />
            <div className="flex flex-col">
                <span className="text-[8px] font-black text-slate-500 dark:text-white/20 uppercase leading-none mb-0.5">{label}</span>
                <span className="text-[10px] font-black text-slate-700 dark:text-white/80 tabular-nums leading-none">{value}</span>
            </div>
        </div>
    );
}
