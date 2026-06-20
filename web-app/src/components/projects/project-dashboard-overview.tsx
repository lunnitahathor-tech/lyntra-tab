"use client";

import React, { useState, useMemo } from "react";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip as ReTooltip,
    ResponsiveContainer,
    Cell
} from "recharts";
import {
    TrendingUp,
    Coins,
    Timer,
    Plus,
    FileDown,
    ExternalLink,
    ChevronRight,
    Filter,
    Search,
    Flame
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import Link from "next/link";

interface ProjectDashboardOverviewProps {
    projects: any[];
    stats: {
        totalBudget: number;
        totalActual: number;
        avgROI: string;
        avgMargin: string;
        totalBurn: number;
        projectCount: number;
    };
}

export function ProjectDashboardOverview({ projects, stats }: ProjectDashboardOverviewProps) {
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    const filteredProjects = useMemo(() => {
        return projects.filter(p => {
            const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                p.project_code.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesStatus = statusFilter === "all" || p.status === statusFilter;
            return matchesSearch && matchesStatus;
        });
    }, [projects, searchTerm, statusFilter]);

    // Chart data: Budget vs Real for top 5 projects
    const chartData = useMemo(() => {
        return projects.slice(0, 5).map(p => ({
            name: p.project_code,
            Presupuesto: Number(p.budget),
            Real: Number(p.actual_cost),
            fullName: p.name
        }));
    }, [projects]);

    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">

            {/* Control Bar */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="flex gap-4">
                    {/* Summary badges could go here if needed */}
                </div>

                <div className="flex flex-wrap gap-3">
                    <Button variant="outline" className="h-12 px-6 rounded-2xl border-slate-200 dark:border-slate-800 font-bold gap-2 text-slate-600 hover:bg-slate-50 transition-all active:scale-95 shadow-sm">
                        <FileDown className="h-4 w-4" />
                        Exportar PDF
                    </Button>
                    <Button className="h-12 px-8 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black gap-2 shadow-xl shadow-emerald-100 dark:shadow-none transition-all active:scale-95">
                        <Plus className="h-4 w-4" strokeWidth={3} />
                        Nuevo Proyecto
                    </Button>
                </div>
            </div>

            {/* KPI Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <KPICard
                    title="Avg ROI"
                    value={`${stats.avgROI}%`}
                    icon={<TrendingUp className="h-5 w-5" />}
                    color="text-emerald-500"
                    bg="bg-emerald-50 dark:bg-emerald-500/10"
                    description="Retorno medio proyectado"
                />
                <KPICard
                    title="Avg Margen"
                    value={`${stats.avgMargin}%`}
                    icon={<Coins className="h-5 w-5" />}
                    color="text-indigo-500"
                    bg="bg-indigo-50 dark:bg-indigo-500/10"
                    description="Nivel de rentabilidad neta"
                />
                <KPICard
                    title="Total Burn"
                    value={`${(stats.totalBurn / 1000).toFixed(1)}k €`}
                    icon={<Flame className="h-5 w-5" />}
                    color="text-amber-500"
                    bg="bg-amber-50 dark:bg-amber-500/10"
                    description="Gasto operativo mensual"
                />
                <KPICard
                    title="Payback Medio"
                    value={`14.2 m`}
                    icon={<Timer className="h-5 w-5" />}
                    color="text-rose-500"
                    bg="bg-rose-50 dark:bg-rose-500/10"
                    description="Periodos de recuperación"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Comparative Chart */}
                <Card className="lg:col-span-1 border-none shadow-sm dark:shadow-[0_8px_30px_rgba(0,0,0,0.04)] dark:bg-slate-900/50 backdrop-blur-md rounded-[2.5rem] overflow-hidden p-6">
                    <CardHeader className="p-2 pb-6">
                        <CardTitle className="text-xl font-black text-slate-800 dark:text-slate-100 uppercase tracking-tighter">Comparativa Presupuestaria</CardTitle>
                        <CardDescription className="text-sm font-medium text-slate-500">Presupuesto vs Real (Top 5 Proyectos)</CardDescription>
                    </CardHeader>
                    <div className="h-[300px] w-full mt-4">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" opacity={0.5} />
                                <XAxis
                                    dataKey="name"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }}
                                />
                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }}
                                />
                                <ReTooltip
                                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}
                                />
                                <Bar dataKey="Presupuesto" fill="#cbd5e1" radius={[4, 4, 0, 0]} barSize={20} />
                                <Bar dataKey="Real" fill="#10b981" radius={[4, 4, 0, 0]} barSize={20} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                {/* Projects List/Table */}
                <Card className="lg:col-span-2 border-none shadow-sm dark:shadow-[0_8px_30px_rgba(0,0,0,0.04)] dark:bg-slate-900/50 backdrop-blur-md rounded-[2.5rem] overflow-hidden flex flex-col">
                    <CardHeader className="p-8 pb-4">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 w-full">
                            <div>
                                <CardTitle className="text-xl font-black text-slate-800 dark:text-slate-100">Cartera de Proyectos</CardTitle>
                                <CardDescription className="font-medium text-slate-500">Gestión de rentabilidad y seguimiento real</CardDescription>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 dark:text-white/70" />
                                    <Input
                                        placeholder="Buscar proyecto..."
                                        className="h-10 pl-9 w-[200px] bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-sm font-medium"
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                    />
                                </div>
                                <div className="flex bg-slate-50 dark:bg-slate-800 p-1 rounded-xl">
                                    {['all', 'active', 'closed'].map((status) => (
                                        <button
                                            key={status}
                                            onClick={() => setStatusFilter(status)}
                                            className={cn(
                                                "px-3 py-1.5 text-[10px] font-black uppercase tracking-wider rounded-lg transition-all",
                                                statusFilter === status
                                                    ? "bg-white dark:bg-slate-700 shadow-sm text-emerald-600"
                                                    : "text-slate-500 dark:text-white/70 hover:text-slate-600"
                                            )}
                                        >
                                            {status === 'all' ? 'T' : status.charAt(0).toUpperCase()}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0 flex-1 overflow-hidden">
                        <div className="overflow-x-auto h-[380px] custom-scrollbar">
                            <table className="w-full text-left border-separate border-spacing-0">
                                <thead className="sticky top-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md z-10 border-b border-slate-100 dark:border-slate-800">
                                    <tr>
                                        <th className="p-6 text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-white/70">Código & Nombre</th>
                                        <th className="p-6 text-[10px] font-black uppercase tracking-widest text-slate-400">ROI</th>
                                        <th className="p-6 text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-white/70 text-center">Estado</th>
                                        <th className="p-6 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Ejecución</th>
                                        <th className="p-6 text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-white/70 text-center">Detalle</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                                    {filteredProjects.map((p) => (
                                        <tr key={p.id} className="group hover:bg-emerald-50/10 dark:hover:bg-emerald-900/5 transition-all cursor-pointer">
                                            <td className="p-6">
                                                <div className="flex flex-col">
                                                    <span className="text-[10px] font-black text-slate-500 dark:text-white/70 mb-1">{p.project_code}</span>
                                                    <span className="font-bold text-slate-700 dark:text-slate-200 group-hover:text-emerald-600 transition-colors">
                                                        {p.name}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="p-6">
                                                <span className="font-black text-slate-900 dark:text-slate-100">{p.roi}%</span>
                                            </td>
                                            <td className="p-6 text-center">
                                                <span className={cn(
                                                    "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                                                    p.status === 'active' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' :
                                                        p.status === 'on_hold' ? 'bg-amber-50 text-amber-600 border border-amber-100' :
                                                            'bg-slate-50 text-slate-600 border border-slate-100'
                                                )}>
                                                    {p.status === 'active' ? 'Activo' : 'Cerrado'}
                                                </span>
                                            </td>
                                            <td className="p-6 text-right">
                                                <div className="flex flex-col items-end gap-1.5">
                                                    <span className="font-black text-slate-900 dark:text-slate-100">
                                                        {((Number(p.actual_cost) / Number(p.budget)) * 100).toFixed(0)}%
                                                    </span>
                                                    <div className="w-20 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                                        <div
                                                            className="h-full bg-emerald-500 rounded-full transition-all duration-1000"
                                                            style={{ width: `${(Number(p.actual_cost) / Number(p.budget)) * 100}%` }}
                                                        />
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-6">
                                                <div className="flex justify-center">
                                                    <Link href={`/projects/${p.id}`}>
                                                        <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-emerald-50 dark:hover:bg-emerald-900/30 text-slate-300 hover:text-emerald-600 transition-all">
                                                            <ChevronRight className="h-5 w-5" />
                                                        </Button>
                                                    </Link>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

function KPICard({ title, value, icon, color, bg, description }: any) {
    return (
        <Card className="border-none shadow-sm dark:shadow-[0_8px_30px_rgba(0,0,0,0.04)] dark:bg-slate-900/50 backdrop-blur-md rounded-[2.5rem] overflow-hidden group hover:shadow-[0_15px_40px_rgba(0,0,0,0.08)] hover:-translate-y-1 transition-all duration-500">
            <CardContent className="p-8">
                <div className="flex justify-between items-start mb-6">
                    <div className={cn("p-4 rounded-2xl transition-all duration-500 group-hover:rotate-12", bg, color)}>
                        {icon}
                    </div>
                    <div className="h-6 w-6 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center">
                        <ChevronRight className="h-3 w-3 text-slate-500 dark:text-white/70" />
                    </div>
                </div>
                <div className="space-y-1">
                    <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-white/70">{title}</h3>
                    <p className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter tabular-nums">
                        {value}
                    </p>
                    <p className="text-xs font-semibold text-slate-500 dark:text-white/70 pt-2 leading-relaxed">
                        {description}
                    </p>
                </div>
            </CardContent>
        </Card>
    );
}
