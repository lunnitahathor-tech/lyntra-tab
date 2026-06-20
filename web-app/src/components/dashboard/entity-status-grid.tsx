"use client";

import { useEffect, useState } from "react";
import {
    Building2,
    ArrowUpRight,
    Layers,
    CheckCircle2,
    AlertTriangle,
    ChevronRight,
    Globe
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";

interface Entity {
    id: string;
    name: string;
    code: string;
    balance: number;
    taskProgress: number;
    status: "active" | "warning" | "critical";
    lastSync: string;
}

export function EntityStatusGrid({ companyId }: { companyId: string }) {
    const [entities, setEntities] = useState<Entity[]>([]);

    useEffect(() => {
        // Simulación de datos de nodos empresariales
        const mockEntities: Entity[] = [
            {
                id: "e1",
                name: "Lyntra Europe Ltd",
                code: "EU-NODE",
                balance: 125400.50,
                taskProgress: 78,
                status: "active",
                lastSync: "2 min ago"
            },
            {
                id: "e2",
                name: "Lyntra Americas Corp",
                code: "AM-NODE",
                balance: 84200.00,
                taskProgress: 45,
                status: "warning",
                lastSync: "14 min ago"
            },
            {
                id: "e3",
                name: "Lyntra Asia Pacific",
                code: "AP-NODE",
                balance: -1240.20,
                taskProgress: 12,
                status: "critical",
                lastSync: "1 min ago"
            }
        ];
        setEntities(mockEntities);
    }, [companyId]);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between px-2">
                <h3 className="text-[10px] font-black text-slate-800 dark:text-white uppercase tracking-[0.4em] flex items-center gap-3">
                    <Globe size={14} className="text-indigo-500" />
                    Entidades Vinculadas
                </h3>
                <button className="text-[9px] font-black text-slate-500 uppercase tracking-widest hover:text-slate-800 dark:text-white transition-colors">
                    Ver Mapa Global
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {entities.map((entity) => (
                    <div
                        key={entity.id}
                        className="group relative bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-[2.5rem] p-6 transition-all duration-500 hover:bg-white/[0.04] hover:border-slate-300 dark:border-white/10 hover:shadow-2xl hover:-translate-y-1 overflow-hidden"
                    >
                        {/* Indicador de Status Lateral */}
                        <div className={cn(
                            "absolute left-0 top-0 bottom-0 w-1.5",
                            entity.status === 'active' ? 'bg-emerald-500' :
                                entity.status === 'warning' ? 'bg-amber-500' : 'bg-rose-500'
                        )} />

                        <div className="flex justify-between items-start mb-6">
                            <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                    <span className="text-[9px] font-black text-indigo-500 uppercase tracking-widest italic">{entity.code}</span>
                                    {entity.status === 'critical' && <AlertTriangle size={10} className="text-rose-500 animate-pulse" />}
                                </div>
                                <h4 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-tighter truncate w-40">
                                    {entity.name}
                                </h4>
                            </div>
                            <div className="p-2 bg-white dark:bg-black/40 rounded-xl border border-slate-200 dark:border-white/5 group-hover:border-indigo-500/30 transition-colors">
                                <Building2 size={16} className="text-slate-500 group-hover:text-indigo-500" />
                            </div>
                        </div>

                        <div className="space-y-6">
                            {/* Liquidez */}
                            <div className="flex justify-between items-end">
                                <div className="space-y-1">
                                    <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Liquidez Nodo</span>
                                    <div className={cn(
                                        "text-lg font-black italic tracking-tighter",
                                        entity.balance >= 0 ? "text-slate-800 dark:text-white" : "text-rose-500"
                                    )}>
                                        {new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" }).format(entity.balance)}
                                    </div>
                                </div>
                                <div className="flex flex-col items-end">
                                    <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Sync</span>
                                    <span className="text-[9px] font-bold text-slate-500 dark:text-white/70">{entity.lastSync}</span>
                                </div>
                            </div>

                            {/* Progreso Operativo (Monday Style) */}
                            <div className="space-y-2">
                                <div className="flex justify-between text-[8px] font-black uppercase tracking-widest text-slate-600">
                                    <span>Ejecución Kanban</span>
                                    <span>{entity.taskProgress}%</span>
                                </div>
                                <div className="h-1 w-full bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                                    <div
                                        className={cn(
                                            "h-full transition-all duration-1000",
                                            entity.taskProgress > 70 ? "bg-emerald-500" : "bg-indigo-500"
                                        )}
                                        style={{ width: `${entity.taskProgress}%` }}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Footer de Card Accionable */}
                        <div className="mt-6 pt-4 border-t border-slate-200 dark:border-white/5 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity">
                            <span className="text-[8px] font-black text-slate-500 uppercase tracking-[0.2em]">Acceder al Nodo</span>
                            <ChevronRight size={14} className="text-indigo-500" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}