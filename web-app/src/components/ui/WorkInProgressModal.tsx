"use client";

import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Construction, BellRing, Rocket } from "lucide-react";
import { useToast } from "@/contexts/ToastContext";

interface WorkInProgressModalProps {
    isOpen: boolean;
    onClose: () => void;
    featureName: string;
}

export function WorkInProgressModal({ isOpen, onClose, featureName }: WorkInProgressModalProps) {
    const { toast } = useToast();

    const handleNotify = () => {
        toast(`Te notificaremos cuando el módulo "${featureName}" esté activo.`, "success");
        onClose();
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[425px] border-border bg-card/95 backdrop-blur-xl shadow-2xl rounded-[2rem] p-0 overflow-hidden">
                <div className="relative h-32 bg-accent/10 flex items-center justify-center overflow-hidden">
                    <div className="absolute inset-0 bg-grid-white/10 [mask-image:linear-gradient(0deg,white,transparent)]" />
                    <Construction className="h-16 w-16 text-accent animate-pulse" />
                </div>

                <div className="p-8 space-y-6">
                    <DialogHeader className="space-y-3 text-center sm:text-left">
                        <DialogTitle className="text-xl font-black uppercase tracking-tight text-foreground flex items-center gap-2 justify-center sm:justify-start">
                            <Rocket className="h-5 w-5 text-accent" />
                            Módulo en Desarrollo
                        </DialogTitle>
                        <DialogDescription className="text-sm text-muted-foreground font-medium">
                            La funcionalidad <span className="font-bold text-foreground mx-1">"{featureName}"</span> está siendo implementada en la versión Elite V2.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="bg-muted/30 rounded-2xl p-4 border border-border/50">
                        <p className="text-xs text-muted-foreground leading-relaxed">
                            Estamos integrando los protocolos de seguridad y validación para esta característica. Estará disponible en el próximo despliegue (ETA: <span className="font-bold">Q1 2026</span>).
                        </p>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 pt-2">
                        <Button variant="outline" onClick={onClose} className="rounded-xl font-bold h-11 flex-1">
                            Cerrar
                        </Button>
                        <Button onClick={handleNotify} className="rounded-xl font-black h-11 bg-accent text-accent-foreground flex-1 gap-2 shadow-lg shadow-accent/20">
                            <BellRing className="h-4 w-4" />
                            Notificarme
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
