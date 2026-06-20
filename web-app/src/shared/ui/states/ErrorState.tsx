"use client";

import React from "react";
import { AlertCircle, RefreshCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ErrorStateProps {
    message?: string;
    onRetry?: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
    return (
        <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
            <div className="mx-auto w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mb-6">
                <AlertCircle className="h-8 w-8 text-[#FF6B6B]" />
            </div>
            <h3 className="text-lg font-semibold text-[#FF6B6B] mb-2">Error de Conexión</h3>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs mb-8">
                {message || "Ha ocurrido un error al intentar recuperar la telemetría de este módulo. Por favor, verifique su sesión."}
            </p>
            {onRetry && (
                <Button
                    onClick={onRetry}
                    className="bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:bg-white/10 border border-slate-300 dark:border-white/10 text-slate-800 dark:text-white rounded-xl h-11 px-8 font-semibold text-sm flex items-center gap-2"
                >
                    <RefreshCcw className="h-4 w-4" />
                    Reintentar Protocolo
                </Button>
            )}
        </div>
    );
}
