"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { TrendingUp, CreditCard, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

interface GlobalKPIsProps {
    kpis: {
        totalBalance: number;
        accountCount: number;
        lastUpdate: string | null;
    } | null;
}

export function GlobalKPIs({ kpis }: GlobalKPIsProps) {
    if (!kpis) return null;

    return (
        <div className="grid gap-6 md:grid-cols-3">
            {[
                {
                    title: "Liquidez Global Consolidada",
                    value: kpis.totalBalance,
                    isCurrency: true,
                    icon: TrendingUp,
                    desc: "Posición neta en tiempo real",
                    color: kpis.totalBalance >= 0 ? "text-emerald-500" : "text-rose-500"
                },
                {
                    title: "Nodos Bancarios Activos",
                    value: kpis.accountCount,
                    isCurrency: false,
                    icon: CreditCard,
                    desc: "Cuentas vinculadas al Core",
                    color: "text-indigo-400"
                },
                {
                    title: "Última Sincronización",
                    value: kpis.lastUpdate,
                    isDate: true,
                    icon: RefreshCw,
                    desc: "Último movimiento registrado",
                    color: "text-slate-400"
                }
            ].map((kpi, i) => (
                <Card key={i} className="bg-card/60 border-border backdrop-blur-md rounded-[2rem] hover:border-accent transition-all shadow-2xl">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                        <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
                            {kpi.title}
                        </CardTitle>
                        <kpi.icon className={cn("h-4 w-4 opacity-40", kpi.color)} />
                    </CardHeader>
                    <CardContent>
                        <div className={cn("text-2xl font-black italic tracking-tighter mb-1", kpi.color)}>
                            {kpi.isCurrency && new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" }).format(kpi.value as number)}
                            {kpi.isDate && (kpi.value ? format(new Date(kpi.value as string), "dd MMM, HH:mm", { locale: es }) : "N/A")}
                            {!kpi.isCurrency && !kpi.isDate && kpi.value}
                        </div>
                        <p className="text-[9px] font-bold text-slate-600 uppercase tracking-widest">{kpi.desc}</p>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}