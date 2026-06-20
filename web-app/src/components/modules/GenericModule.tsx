"use client";
import React from "react";
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { Badge } from "@/components/ui/badge";

export default function GenericModulePage({ title = "Módulo en Configuración" }) {
    return (
        <div className="flex flex-col h-full bg-background">
            <DashboardHeader />
            <div className="p-8 flex items-center justify-center h-[calc(100vh-200px)]">
                <div className="text-center space-y-4">
                    <div className="h-16 w-16 bg-primary/10 rounded-3xl mx-auto flex items-center justify-center text-primary animate-pulse">
                        <span className="text-2xl font-black italic">OS</span>
                    </div>
                    <h2 className="text-xl font-black text-foreground uppercase tracking-tighter italic">{title}</h2>
                    <Badge className="bg-emerald-500/10 text-emerald-500 border-none rounded-lg text-[10px] font-black tracking-widest px-4 py-2 uppercase">Infraestructura Funcional Activa</Badge>
                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest max-w-sm">Esta sección ha sido integrada en la jerarquía del sistema. Los datos específicos de este módulo se sincronizarán en la próxima fase de implementación.</p>
                </div>
            </div>
        </div>
    );
}
