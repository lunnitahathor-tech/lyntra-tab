"use client";

import { useEffect, useState } from "react";
import {
    Activity,
    Zap,
    ShieldCheck,
    ArrowUpRight,
    User,
    Database,
    AlertCircle
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";

interface ActivityLog {
    id: string;
    type: "KANBAN" | "TREASURY" | "AI" | "SECURITY";
    action: string;
    user: string;
    target: string;
    timestamp: Date;
    severity: "low" | "medium" | "high";
}

export function NeuralActivityFeed({ companyId }: { companyId: string }) {
    const [logs, setLogs] = useState<ActivityLog[]>([]);
    const [loading, setLoading] = useState(true);

    // Simulación de carga de logs estratégicos
    useEffect(() => {
        const fetchLogs = async () => {
            // En producción: const res = await fetch(`/api/logs/${companyId}`);
            // Simulamos datos para la arquitectura visual:
            const mockLogs: ActivityLog[] = [
                {
                    id: "1",
                    type: "TREASURY",
                    action: "Ajuste manual de saldo consolidado",
                    user: "Elizabeth Admin",
                    target: "BBVA Principal (EUR)",
                    timestamp: new Date(Date.now() - 1000 * 60 * 5),
                    severity: "high"
                },
                {
                    id: "2",
                    type: "AI",
                    action: "Análisis predictivo de flujo de caja completado",
                    user: "Lyntra AI",
                    target: "Cashflow Proj. Q2",
                    timestamp: new Date(Date.now() - 1000 * 60 * 22),
                    severity: "low"
                },
                {
                    id: "3",
                    type: "KANBAN",
                    action: "Tarea migrada a Pendiente de Aprobación",
                    user: "Sistemas Core",
                    target: "Auditoría Anual",
                    timestamp: new Date(Date.now() - 1000 * 60 * 45),
                    severity: "medium"
                },
                {
                    id: "4",
                    type: "SECURITY",
                    action: "Acceso denegado a nodo restringido",
                    user: "IP 192.168.1.45",
                    target: "Vault_01",
                    timestamp: new Date(Date.now() - 1000 * 60 * 120),
                    severity: "high"
                }
            ];
            setLogs(mockLogs);
            setLoading(false);
        };

        fetchLogs();
    }, [companyId]);

    const typeConfig = {
        KANBAN: { icon: Activity, color: "text-blue-500", bg: "bg-blue-500/10" },
        TREASURY: { icon: Database, color: "text-emerald-500", bg: "bg-emerald-500/10" },
        AI: { icon: Zap, color: "text-fuchsia-500", bg: "bg-fuchsia-500/10" },
        SECURITY: { icon: AlertCircle, color: "text-rose-500", bg: "bg-rose-500/10" }
    };

    return (
        <ScrollArea className="h-[600px] pr-4">
            <div className="space-y-6">
                {logs.map((log) => {
                    const Config = typeConfig[log.type];
                    return (
                        <div key={log.id} className="relative group">
                            {/* Línea conectora de Timeline */}
                            <div className="absolute left-[19px] top-10 bottom-[-24px] w-[1px] bg-slate-100 dark:bg-white/5 group-last:hidden" />

                            <div className="flex gap-4">
                                {/* Icono del Nodo */}
                                <div className={cn(
                                    "relative h-10 w-10 shrink-0 rounded-xl border border-border flex items-center justify-center transition-all duration-500 group-hover:scale-110 group-hover:border-accent",
                                    Config.bg
                                )}>
                                    <Config.icon size={16} className={Config.color} />
                                    {log.severity === 'high' && (
                                        <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-rose-500 animate-ping" />
                                    )}
                                </div>

                                {/* Contenido del Log */}
                                <div className="flex flex-col flex-1 pt-1">
                                    <div className="flex items-center justify-between mb-1">
                                        <span className="text-[10px] font-black text-slate-800 dark:text-white uppercase tracking-widest italic">
                                            {log.type}
                                        </span>
                                        <span className="text-[9px] font-bold text-slate-600 uppercase">
                                            {formatDistanceToNow(log.timestamp, { addSuffix: true, locale: es })}
                                        </span>
                                    </div>

                                    <p className="text-xs text-slate-500 dark:text-white/70 font-medium leading-relaxed mb-2">
                                        <span className="text-indigo-400 font-bold">{log.user}</span> {log.action.toLowerCase()} en <span className="text-slate-800 dark:text-white">{log.target}</span>
                                    </p>

                                    <div className="flex items-center gap-3">
                                        <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-muted border border-border">
                                            <ShieldCheck size={10} className="text-emerald-500/50" />
                                            <span className="text-[8px] font-black text-slate-500 uppercase tracking-tighter">Verified</span>
                                        </div>
                                        <button className="text-[8px] font-black text-indigo-500 uppercase tracking-widest hover:text-slate-800 dark:text-white transition-colors flex items-center gap-1 group/btn">
                                            Detalles <ArrowUpRight size={10} className="group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}

                {loading && (
                    <div className="space-y-8">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="flex gap-4 animate-pulse">
                                <div className="h-10 w-10 rounded-xl bg-slate-100 dark:bg-white/5" />
                                <div className="flex-1 space-y-3">
                                    <div className="h-2 w-24 bg-slate-100 dark:bg-white/5 rounded" />
                                    <div className="h-3 w-full bg-slate-100 dark:bg-white/5 rounded" />
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </ScrollArea>
    );
}