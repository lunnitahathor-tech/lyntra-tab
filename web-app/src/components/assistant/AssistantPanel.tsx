"use client";

import React, { useState } from "react";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetDescription,
} from "@/components/ui/sheet";
import { useAssistant } from "@/contexts/AssistantContext";
import {
    Search,
    Zap,
    HelpCircle,
    MessageSquare,
    FileText,
    TrendingUp,
    ArrowRight,
    X
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function AssistantPanel() {
    const { isAssistantOpen, closeAssistant, personality } = useAssistant();
    const [searchQ, setSearchQ] = useState("");

    const quickActions = [
        { title: "Buscar atajos", icon: Search },
        { title: "Cómo usar Cash Flow", icon: TrendingUp },
        { title: "Crear movimiento bancario", icon: Zap },
        { title: "Documentación API", icon: FileText },
    ];

    return (
        <Sheet open={isAssistantOpen} onOpenChange={(open) => !open && closeAssistant()}>
            <SheetContent
                side="right"
                className="w-full sm:max-w-[520px] p-0 border-l border-border bg-background/95 backdrop-blur-2xl flex flex-col group"
            >
                <SheetHeader className="p-8 border-b border-border/50 bg-muted/20">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="h-8 w-8 rounded-xl bg-primary flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/20">
                            <HelpCircle className="h-4 w-4" strokeWidth={3} />
                        </div>
                        <SheetTitle className="text-xl font-black uppercase tracking-tighter italic">
                            Centro de Ayuda — Lyntra
                        </SheetTitle>
                    </div>
                    <SheetDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60 leading-relaxed">
                        Sistema de asistencia {personality} activo. ¿En qué podemos ayudarte hoy?
                    </SheetDescription>
                </SheetHeader>

                <div className="flex-1 overflow-y-auto custom-scrollbar p-8 space-y-10">
                    {/* Search Section */}
                    <div className="space-y-4">
                        <div className="relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground opacity-50" />
                            <Input
                                placeholder="Escribe tu duda aquí..."
                                className="h-14 pl-12 rounded-2xl bg-muted/30 border-border focus:ring-primary/20 transition-all font-medium"
                                value={searchQ}
                                onChange={(e) => setSearchQ(e.target.value)}
                            />
                        </div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40 px-2 italic">
                            Asistente optimizado para toma de decisiones tácticas.
                        </p>
                    </div>

                    {/* Quick actions */}
                    <div className="space-y-6">
                        <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/50 px-2">Acciones Rápidas</h4>
                        <div className="grid grid-cols-1 gap-3">
                            {quickActions.map((action, i) => (
                                <Button
                                    key={i}
                                    variant="outline"
                                    className="h-16 justify-between px-6 rounded-2xl border-border bg-card/50 hover:bg-muted hover:border-primary/20 transition-all group/btn"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center text-muted-foreground group-hover/btn:bg-primary/10 group-hover/btn:text-primary transition-colors">
                                            <action.icon className="h-4 w-4" />
                                        </div>
                                        <span className="text-sm font-bold tracking-tight text-foreground truncate">{action.title}</span>
                                    </div>
                                    <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover/btn:opacity-100 group-hover/btn:translate-x-1 transition-all" />
                                </Button>
                            ))}
                        </div>
                    </div>

                    {/* Coming Soon / Context */}
                    <div className="p-8 rounded-[2rem] border border-primary/10 bg-primary/5 space-y-4 relative overflow-hidden">
                        <div className="absolute top-0 right-0 h-32 w-32 bg-primary/10 blur-3xl -translate-y-1/2 translate-x-1/2 rounded-full" />
                        <div className="relative z-10 flex flex-col gap-2">
                            <div className="h-1.5 w-8 bg-primary rounded-full mb-2" />
                            <h5 className="text-sm font-black uppercase tracking-tighter flex items-center gap-2">
                                <Zap className="h-3 w-3 text-primary fill-primary" />
                                Próximamente: Lyntra AI v3
                            </h5>
                            <p className="text-xs font-bold text-muted-foreground leading-relaxed">
                                Chat directo con el núcleo de datos para predicciones de flujo de caja en tiempo real.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="p-8 border-t border-border bg-muted/10">
                    <div className="flex items-center justify-between">
                        <div className="flex gap-4">
                            <MessageSquare className="h-5 w-5 text-muted-foreground/30" />
                            <HelpCircle className="h-5 w-5 text-muted-foreground/30" />
                        </div>
                        <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground/50 italic">
                            LYNTRA CORE — OS V2.0.4
                        </span>
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
}
