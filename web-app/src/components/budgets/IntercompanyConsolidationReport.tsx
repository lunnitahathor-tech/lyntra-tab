"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { 
    LayoutGrid, 
    PieChart, 
    TrendingUp, 
    ArrowRightLeft,
    Building2,
    ShieldAlert,
    CheckCircle2,
    Activity
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BudgetIntercompanyService } from '@/lib/brain/budget-intercompany.service';
import { lyntraSupabase } from '@/lib/supabase';
import { cn } from '@/lib/utils';

interface IntercompanyConsolidationReportProps {
    companyId: string;
}

export function IntercompanyConsolidationReport({ companyId }: IntercompanyConsolidationReportProps) {
    const [exposureData, setExposureData] = useState<any[]>([]);
    const [companies, setCompanies] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function load() {
            setLoading(true);
            try {
                // En un entorno multi-empresa real, aquí cargaríamos las filiales del holding
                const { data: cos } = await lyntraSupabase.from('eth_companies').select('id, name');
                const cosIds = cos?.map(c => c.id) || [];
                
                const data = await BudgetIntercompanyService.getConsolidatedExposure(cosIds);
                setExposureData(data || []);
                setCompanies(cos || []);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        }
        load();
    }, [companyId]);

    const stats = useMemo(() => {
        const totalVolume = exposureData.reduce((acc, curr) => acc + Number(curr.amount), 0);
        const count = exposureData.length;
        return { totalVolume, count };
    }, [exposureData]);

    if (loading) return <div className="space-y-4 animate-pulse">
        <div className="h-32 bg-slate-100 dark:bg-white/5 rounded-3xl" />
        <div className="grid grid-cols-3 gap-4">
            <div className="h-40 bg-slate-100 dark:bg-white/5 rounded-3xl" />
            <div className="h-40 bg-slate-100 dark:bg-white/5 rounded-3xl" />
            <div className="h-40 bg-slate-100 dark:bg-white/5 rounded-3xl" />
        </div>
    </div>;

    return (
        <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <Card className="bg-indigo-600/10 border-indigo-500/20 rounded-[2rem] overflow-hidden">
                    <CardHeader className="pb-2">
                        <CardDescription className="text-[10px] font-black uppercase text-indigo-400 tracking-widest">Volumen Intercompany</CardDescription>
                        <CardTitle className="text-4xl font-black italic tracking-tighter uppercase text-slate-800 dark:text-white">
                            {stats.totalVolume.toLocaleString()} €
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-[10px] font-bold text-indigo-300 uppercase tracking-widest">{stats.count} Transacciones Pendientes</p>
                    </CardContent>
                </Card>

                <Card className="bg-white dark:bg-[#0c0c0c] border-slate-200 dark:border-white/5 rounded-[2rem] overflow-hidden">
                    <CardHeader className="pb-2">
                        <CardDescription className="text-[10px] font-black uppercase text-emerald-500 tracking-widest">Ahorro Administrativo</CardDescription>
                        <CardTitle className="text-4xl font-black italic tracking-tighter uppercase text-slate-800 dark:text-white">Automático</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Motor de Reparto Activo</p>
                    </CardContent>
                </Card>

                <Card className="bg-white dark:bg-[#0c0c0c] border-slate-200 dark:border-white/5 rounded-[2rem] overflow-hidden">
                    <CardHeader className="pb-2">
                        <CardDescription className="text-[10px] font-black uppercase text-amber-500 tracking-widest">Consolidación</CardDescription>
                        <CardTitle className="text-4xl font-black italic tracking-tighter uppercase text-slate-800 dark:text-white">Neteado</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Eliminación de duplicidades OK</p>
                    </CardContent>
                </Card>
            </div>

            <Card className="bg-white dark:bg-[#0a0a0a] border-slate-200 dark:border-white/5 rounded-[2.5rem] overflow-hidden">
                <CardHeader className="flex flex-row items-center justify-between border-b border-slate-200 dark:border-white/5 pb-6">
                    <div>
                        <CardTitle className="text-2xl font-black italic tracking-tighter uppercase flex items-center gap-3">
                            <Activity className="h-6 w-6 text-indigo-500" />
                            Mapa de Exposición Intercompany
                        </CardTitle>
                        <CardDescription className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">Resumen de cargos cruzados entre entidades del grupo</CardDescription>
                    </div>
                    <Badge className="bg-indigo-600/10 text-indigo-500 border-none px-4 py-1 rounded-full text-[9px] font-black uppercase">Fase 11 Activa</Badge>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-slate-200 dark:border-white/5 bg-white/[0.01]">
                                    <th className="p-4 text-left text-[9px] font-black text-slate-500 uppercase tracking-widest">Emisor (Holding/Global)</th>
                                    <th className="p-4 text-center text-[9px] font-black text-slate-500 uppercase tracking-widest">Distribución</th>
                                    <th className="p-4 text-right text-[9px] font-black text-slate-500 uppercase tracking-widest">Receptor (Filial)</th>
                                    <th className="p-4 text-right text-[9px] font-black text-slate-500 uppercase tracking-widest">Importe Bruto</th>
                                    <th className="p-4 text-center text-[9px] font-black text-slate-500 uppercase tracking-widest">Estado</th>
                                </tr>
                            </thead>
                            <tbody>
                                {exposureData.map((charge, i) => (
                                    <tr key={i} className="border-b border-slate-200 dark:border-white/5 hover:bg-slate-50 dark:bg-white/[0.02] transition-colors group">
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                <Building2 className="h-4 w-4 text-indigo-400" />
                                                <p className="text-[11px] font-black uppercase text-slate-800 dark:text-white">
                                                    {companies.find(c => c.id === charge.source_line?.company_id)?.name || 'Holding Group'}
                                                </p>
                                            </div>
                                        </td>
                                        <td className="p-4 text-center">
                                            <div className="flex justify-center">
                                                <div className="w-20 h-0.5 bg-indigo-500/20 relative">
                                                    <ArrowRightLeft className="h-3 w-3 text-indigo-500 absolute -top-1.5 left-1/2 -translate-x-1/2 bg-white dark:bg-[#0a0a0a] px-0.5" />
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4 text-right">
                                            <p className="text-[11px] font-black uppercase text-slate-500 dark:text-white/70">
                                                {companies.find(c => c.id === charge.target_company_id)?.name || 'Filial Local'}
                                            </p>
                                        </td>
                                        <td className="p-4 text-right">
                                            <p className="text-[13px] font-black italic tracking-tighter text-slate-800 dark:text-white">
                                                {Number(charge.amount).toLocaleString()} €
                                            </p>
                                        </td>
                                        <td className="p-4 text-center">
                                            <Badge className="bg-amber-500/10 text-amber-500 border-none text-[8px] font-black uppercase tracking-widest">
                                                {charge.status}
                                            </Badge>
                                        </td>
                                    </tr>
                                ))}
                                {exposureData.length === 0 && (
                                    <tr>
                                        <td colSpan={5} className="p-12 text-center">
                                            <ShieldAlert className="h-8 w-8 text-slate-600 mx-auto mb-3" />
                                            <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest">No hay cargos intercompany generados actualmente</p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
