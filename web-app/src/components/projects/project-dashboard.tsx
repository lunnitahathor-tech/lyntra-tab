"use client";

import React from "react";
import {
    TrendingUp,
    Flame,
    Coins,
    Timer,
    Plus,
    Workflow,
    FileDown,
    ExternalLink,
    ChevronRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface ProjectCost {
    id: string;
    description: string;
    amount: number;
    category: string;
    date: string;
    ocr_url?: string;
}

interface ProjectData {
    id: string;
    name: string;
    project_code: string;
    budget: number;
    actual_cost: number;
    roi: number;
    margin: number;
    burn_rate: number;
    payback: number;
    costs: ProjectCost[];
}

export function ProjectDashboard({ project }: { project: ProjectData }) {
    const budgetProgress = (project.actual_cost / project.budget) * 100;

    return (
        <div className="flex flex-col space-y-10 pb-16 animate-in fade-in slide-in-from-bottom-4 duration-700">

            {/* Header & Controls */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <span className="px-3 py-1 bg-muted text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] rounded-full border border-border">
                            Análisis Financiero v2.0
                        </span>
                        <div className="h-1 w-1 bg-border rounded-full" />
                        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{project.project_code}</span>
                    </div>
                    <h1 className="text-4xl font-black text-foreground tracking-tighter leading-tight flex items-center gap-4">
                        {project.name}
                    </h1>
                </div>

                <div className="flex flex-wrap gap-3">
                    <Button variant="outline" className="h-12 px-6 rounded-2xl border-border font-bold gap-2 text-muted-foreground hover:bg-muted transition-all active:scale-95">
                        <Workflow className="h-4 w-4" />
                        Simular Escenario
                    </Button>
                    <Button variant="outline" className="h-12 px-6 rounded-2xl border-border font-bold gap-2 text-muted-foreground hover:bg-muted transition-all active:scale-95">
                        <FileDown className="h-4 w-4" />
                        Exportar PDF
                    </Button>
                    <Button className="h-12 px-8 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground font-black gap-2 shadow-xl transition-all active:scale-95">
                        <Plus className="h-4 w-4" strokeWidth={3} />
                        Nuevo Proyecto
                    </Button>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <KPICard
                    title="ROI Estimado"
                    value={`${project.roi}%`}
                    icon={<TrendingUp className="h-5 w-5" />}
                    color="text-emerald-500"
                    bg="bg-emerald-50 dark:bg-emerald-500/10"
                    description="Retorno sobre inversión"
                />
                <KPICard
                    title="Margen Operativo"
                    value={`${project.margin}%`}
                    icon={<Coins className="h-5 w-5" />}
                    color="text-indigo-500"
                    bg="bg-indigo-50 dark:bg-indigo-500/10"
                    description="Rentabilidad del proyecto"
                />
                <KPICard
                    title="Burn Rate"
                    value={`${(project.burn_rate / 1000).toFixed(1)}k €`}
                    icon={<Flame className="h-5 w-5" />}
                    color="text-amber-500"
                    bg="bg-amber-50 dark:bg-amber-500/10"
                    description="Gasto mensual actual"
                />
                <KPICard
                    title="Payback Period"
                    value={`${project.payback} m`}
                    icon={<Timer className="h-5 w-5" />}
                    color="text-rose-500"
                    bg="bg-rose-50 dark:bg-rose-500/10"
                    description="Meses para recuperación"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Comparison Chart Component */}
                <Card className="lg:col-span-1 border-none shadow-sm bg-card backdrop-blur-md rounded-[2.5rem] overflow-hidden">
                    <CardHeader className="p-8 pb-4">
                        <CardTitle className="text-xl font-black text-foreground leading-tight">Presupuesto vs Real</CardTitle>
                        <CardDescription className="font-medium text-muted-foreground">Ejecución financiera acumulada</CardDescription>
                    </CardHeader>
                    <CardContent className="p-8 pt-4 flex flex-col justify-center items-center space-y-10 h-[320px]">
                        <div className="relative w-48 h-48 flex items-center justify-center">
                            <svg className="w-full h-full -rotate-90">
                                <circle
                                    cx="96" cy="96" r="80"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="12"
                                    className="text-muted/40"
                                />
                                <circle
                                    cx="96" cy="96" r="80"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="12"
                                    strokeDasharray={`${(budgetProgress * 502) / 100} 502`}
                                    strokeLinecap="round"
                                    className="text-primary transition-all duration-1000"
                                />
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                                <span className="text-4xl font-black text-foreground tracking-tighter">
                                    {Math.round(budgetProgress)}%
                                </span>
                                <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-1">Ejecutado</span>
                            </div>
                        </div>

                        <div className="w-full flex justify-between gap-10">
                            <div className="flex flex-col">
                                <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Ptas. Presupuesto</span>
                                <span className="text-xl font-black text-foreground">{(project.budget / 1000).toFixed(0)}k €</span>
                            </div>
                            <div className="flex flex-col text-right">
                                <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Gasto Real</span>
                                <span className="text-xl font-black text-primary">{(project.actual_cost / 1000).toFixed(1)}k €</span>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Costs Table */}
                <Card className="lg:col-span-2 border-none shadow-sm bg-card backdrop-blur-md rounded-[2.5rem] overflow-hidden flex flex-col">
                    <CardHeader className="p-8 pb-4 flex flex-row items-center justify-between">
                        <div>
                            <CardTitle className="text-xl font-black text-foreground leading-tight">Centro de Costes</CardTitle>
                            <CardDescription className="font-medium text-muted-foreground">Movimientos vinculados y auditoría OCR</CardDescription>
                        </div>
                        <div className="h-10 w-10 bg-muted rounded-xl flex items-center justify-center border border-border text-muted-foreground">
                            <span className="text-xs font-black">{project.costs.length}</span>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0 flex-1 overflow-hidden">
                        <div className="overflow-x-auto overflow-y-auto max-h-[350px] custom-scrollbar">
                            <table className="w-full text-left border-collapse">
                                <thead className="sticky top-0 bg-card/80 backdrop-blur-md z-10 border-b border-border">
                                    <tr>
                                        <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Descripción</th>
                                        <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Categoría</th>
                                        <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Fecha</th>
                                        <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground text-right">Importe</th>
                                        <th className="p-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground text-center">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {project.costs.map((cost) => (
                                        <tr key={cost.id} className="group hover:bg-muted/10 transition-colors">
                                            <td className="p-6">
                                                <span className="font-bold text-foreground group-hover:text-primary transition-colors">
                                                    {cost.description}
                                                </span>
                                            </td>
                                            <td className="p-6">
                                                <span className="px-3 py-1 bg-muted text-[10px] font-bold text-muted-foreground rounded-lg group-hover:bg-background transition-all">
                                                    {cost.category}
                                                </span>
                                            </td>
                                            <td className="p-6">
                                                <span className="text-sm font-medium text-muted-foreground">
                                                    {new Date(cost.date).toLocaleDateString()}
                                                </span>
                                            </td>
                                            <td className="p-6 text-right">
                                                <span className="font-black text-foreground">
                                                    {cost.amount.toLocaleString()} €
                                                </span>
                                            </td>
                                            <td className="p-6">
                                                <div className="flex justify-center">
                                                    <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl hover:bg-primary/10 text-muted-foreground hover:text-primary transition-all">
                                                        <ExternalLink className="h-4 w-4" />
                                                    </Button>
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
        <Card className="border-none shadow-sm bg-card backdrop-blur-md rounded-[2.5rem] overflow-hidden group hover:shadow-lg hover:-translate-y-1 transition-all duration-500">
            <CardContent className="p-8">
                <div className="flex justify-between items-start mb-6">
                    <div className={cn("p-4 rounded-2xl transition-all duration-500 group-hover:scale-110", bg, color)}>
                        {icon}
                    </div>
                    <div className="flex items-center gap-1 text-[10px] font-black text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded-full border border-emerald-500/20">
                        +12%
                    </div>
                </div>
                <div className="space-y-1">
                    <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{title}</h3>
                    <p className="text-4xl font-black text-foreground tracking-tighter tabular-nums">
                        {value}
                    </p>
                    <p className="text-sm font-medium text-muted-foreground pt-2 leading-relaxed">
                        {description}
                    </p>
                </div>
                <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                    <ChevronRight className="h-5 w-5 text-muted" />
                </div>
            </CardContent>
        </Card>
    );
}
