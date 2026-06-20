"use client";

import React from "react";
import {
    Clock,
    User,
    Zap,
    Shield,
    AlertCircle,
    ArrowRight
} from "lucide-react";
import { cn } from "@/lib/utils";

interface AuditEntry {
    id: string;
    timestamp: string;
    user: string;
    module: string;
    action: "CREATE" | "UPDATE" | "DELETE" | "SECURITY";
    details: string;
    ip?: string;
}

interface AuditLogTableProps {
    logs: AuditEntry[];
}

export function AuditLogTable({ logs }: AuditLogTableProps) {
    const actionStyles = {
        CREATE: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
        UPDATE: "bg-blue-500/10 text-blue-500 border-blue-500/20",
        DELETE: "bg-rose-500/10 text-rose-500 border-rose-500/20",
        SECURITY: "bg-amber-500/10 text-amber-500 border-amber-500/20",
    };

    return (
        <div className="rounded-[2.5rem] border border-border bg-card shadow-xl overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-muted/30 border-b border-border">
                            <th className="p-6 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/60">Marca Temporal</th>
                            <th className="p-6 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/60">Operador</th>
                            <th className="p-6 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/60">Módulo</th>
                            <th className="p-6 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/60">Acción</th>
                            <th className="p-6 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/60">Detalles Operativos</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border/50">
                        {logs.map((log) => (
                            <tr key={log.id} className="hover:bg-muted/20 transition-colors group">
                                <td className="p-6 whitespace-nowrap">
                                    <div className="flex items-center gap-3">
                                        <Clock className="h-3.5 w-3.5 text-muted-foreground/40" />
                                        <span className="text-[10px] font-bold text-foreground font-mono">{log.timestamp}</span>
                                    </div>
                                </td>
                                <td className="p-6">
                                    <div className="flex items-center gap-3">
                                        <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center">
                                            <User className="h-3.5 w-3.5 text-muted-foreground" />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black uppercase tracking-tight text-foreground">{log.user}</p>
                                            <p className="text-[8px] font-bold text-muted-foreground/50 uppercase">{log.ip}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="p-6">
                                    <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground group-hover:text-foreground transition-colors">
                                        {log.module}
                                    </span>
                                </td>
                                <td className="p-6">
                                    <span className={cn(
                                        "px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-tighter border",
                                        actionStyles[log.action]
                                    )}>
                                        {log.action}
                                    </span>
                                </td>
                                <td className="p-6">
                                    <p className="text-[10px] font-bold text-foreground/80 tracking-tight flex items-center gap-2">
                                        {log.details}
                                        <ArrowRight className="h-3 w-3 text-muted-foreground/30 opacity-0 group-hover:opacity-100 transition-opacity" />
                                    </p>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
