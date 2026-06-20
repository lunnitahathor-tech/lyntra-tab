"use client";

import React, { useState } from "react";
import {
    History,
    ShieldCheck,
    Search,
    Filter,
    Download,
    Eye,
    Zap,
    Settings,
    ShieldAlert
} from "lucide-react";
import { AuditLogTable } from "@/components/settings/AuditLogTable";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { menuRegistry } from "@/lib/menuRegistry";
import { cn } from "@/lib/utils";

export default function AuditSettingsPage() {
    const [search, setSearch] = useState("");

    const auditLogs = [
        { id: '1', timestamp: '2026-02-17 14:22:01', user: 'Admin User', module: 'Security', action: 'SECURITY' as const, details: 'Cambio de política MFA a Requerido', ip: '192.168.1.1' },
        { id: '2', timestamp: '2026-02-17 13:45:12', user: 'Analista 1', module: 'Banks', action: 'CREATE' as const, details: 'Nueva cuenta bancaria: ES88 2100...', ip: '192.168.1.45' },
        { id: '3', timestamp: '2026-02-17 12:10:55', user: 'System', module: 'OCR', action: 'UPDATE' as const, details: 'Procesamiento automático lote #443', ip: 'internal' },
        { id: '4', timestamp: '2026-02-17 11:30:00', user: 'Master Admin', module: 'RBAC', action: 'SECURITY' as const, details: 'Permisos elevados para Usuario #3', ip: '10.0.0.1' },
        { id: '5', timestamp: '2026-02-17 10:05:22', user: 'Analista 2', module: 'Kanban', action: 'DELETE' as const, details: 'Eliminación de tablero: Proyectos Q1', ip: '192.168.1.22' },
    ];

    const modules = menuRegistry
        .filter(m => m.resourceKey !== 'settings')
        .map(m => ({ key: m.resourceKey, label: m.label }));

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
                {/* Audit Settings (Toggles) */}
                <div className="xl:col-span-1 space-y-6">
                    <Card className="rounded-[2.5rem] border-border bg-card shadow-xl overflow-hidden">
                        <div className="p-8 border-b border-border bg-muted/20">
                            <h3 className="text-sm font-black uppercase tracking-widest text-foreground flex items-center gap-3">
                                <Settings className="h-4 w-4 text-accent" /> Control de Trazabilidad
                            </h3>
                            <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest mt-1">Activa o desactiva el log por módulo</p>
                        </div>
                        <CardContent className="p-6 space-y-2">
                            <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/10 mb-4">
                                <p className="text-[8px] font-black uppercase text-amber-600 leading-tight">
                                    * La auditoría de seguridad (permisos, logins, maestros) es inmutable e imperativa.
                                </p>
                            </div>
                            <div className="space-y-1">
                                {modules.map((m) => (
                                    <div key={m.key} className="flex items-center justify-between p-3 rounded-xl hover:bg-muted/30 transition-colors">
                                        <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{m.label}</span>
                                        <Switch defaultChecked className="data-[state=checked]:bg-accent" />
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Audit Logs Table */}
                <div className="xl:col-span-3 space-y-6">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-4 px-2">
                        <div className="relative w-full md:w-96">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/40" />
                            <Input
                                placeholder="Filtrar logs por operador o acción..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pl-9 h-11 rounded-xl bg-muted/30 border-border text-[10px] font-bold uppercase tracking-widest italic"
                            />
                        </div>
                        <div className="flex items-center gap-2">
                            <Button variant="outline" className="h-11 px-4 rounded-xl border-border bg-card text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                                <Filter className="h-3.5 w-3.5" /> Periodo
                            </Button>
                            <Button variant="outline" className="h-11 px-4 rounded-xl border-border bg-card text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                                <Download className="h-3.5 w-3.5" /> Exportar CSV
                            </Button>
                        </div>
                    </div>

                    <AuditLogTable logs={auditLogs} />
                </div>
            </div>
        </div>
    );
}
