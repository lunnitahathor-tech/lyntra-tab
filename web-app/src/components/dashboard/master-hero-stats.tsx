"use client";

import { useMemo } from "react";
import {
    TrendingUp,
    Users,
    Receipt,
    Layers,
    ArrowUpRight,
    ArrowDownRight,
    Zap
} from "lucide-react";
import { cn } from "@/lib/utils";

interface MasterHeroStatsProps {
    companyData: any;
    isAdmin: boolean;
}

export function MasterHeroStats({ companyData, isAdmin }: MasterHeroStatsProps) {
    // Cálculo de métricas estratégicas (Simulado basándose en data real de Prisma)
    const stats = useMemo(() => [
        {
            label: "Liquidez Proyectada",
            value: "€428.5k",
            trend: "+12.5%",
            trendUp: true,
            icon: TrendingUp,
            description: "Flujo neto a 30 días",
            color: "from-blue-600 to-indigo-600",
            glow: "shadow-indigo-500/20"
        },
        {
            label: "Nodos de Ejecución",
            value: companyData?._count?.kanban_boards || "0",
            trend: "Activos",
            trendUp: true,
            icon: Layers,
            description: "Tableros de control",
            color: "from-fuchsia-600 to-purple-600",
            glow: "shadow-fuchsia-500/20"
        },
        {
            label: "Carga Operativa",
            value: companyData?._count?.kanban_cards || "0",
            trend: "+4.2%",
            trendUp: false,
            icon: Receipt,
            description: "Tareas registradas",
            color: "from-orange-600 to-rose-600",
            glow: "shadow-rose-500/20"
        },
        {
            label: "Capital Humano",
            value: companyData?._count?.memberships || "0",
            trend: "Consolidado",
            trendUp: true,
            icon: Users,
            description: "Equipo vinculado",
            color: "from-emerald-600 to-teal-600",
            glow: "shadow-emerald-500/20"
        }
    ], [companyData]);

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, i) => (
                <div
                    key={i}
                    className={cn(
                        "relative group p-6 bg-card border border-border rounded-[2.5rem] backdrop-blur-xl transition-all duration-500 hover:bg-muted/40 hover:border-primary overflow-hidden",
                        "shadow-sm hover:shadow-lg hover:-translate-y-1"
                    )}
                >
                    {/* Background Accent Glow */}
                    <div className={cn(
                        "absolute -right-4 -top-4 w-24 h-24 bg-gradient-to-br opacity-5 blur-2xl transition-opacity group-hover:opacity-20",
                        stat.color
                    )} />

                    <div className="flex flex-col h-full space-y-4">
                        <div className="flex items-center justify-between">
                            <div className={cn(
                                "p-3 rounded-2xl bg-gradient-to-br border border-slate-300 dark:border-white/10",
                                stat.color
                            )}>
                                <stat.icon className="h-5 w-5 text-slate-800 dark:text-white" />
                            </div>

                            <div className={cn(
                                "flex items-center gap-1 px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest",
                                stat.trendUp ? "bg-emerald-500/10 text-emerald-500" : "bg-rose-500/10 text-rose-500"
                            )}>
                                {stat.trendUp ? <ArrowUpRight size={10} /> : <ArrowDownRight size={10} />}
                                {stat.trend}
                            </div>
                        </div>

                        <div className="space-y-1">
                            <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] italic">
                                {stat.label}
                            </h3>
                            <div className="flex items-baseline gap-2">
                                <span className="text-3xl font-black text-foreground tracking-tighter italic">
                                    {stat.value}
                                </span>
                                {i === 0 && <Zap size={14} className="text-amber-500 animate-pulse" />}
                            </div>
                        </div>

                        <div className="pt-2 border-t border-border">
                            <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest leading-none">
                                {stat.description}
                            </p>
                        </div>
                    </div>

                    {/* Barra de acento inferior decorativa */}
                    <div className={cn(
                        "absolute bottom-0 left-6 right-6 h-[2px] rounded-full bg-gradient-to-r opacity-30 group-hover:opacity-100 transition-opacity",
                        stat.color
                    )} />
                </div>
            ))}
        </div>
    );
}