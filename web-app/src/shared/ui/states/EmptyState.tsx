"use client";

import React from "react";
import { Inbox } from "lucide-react";

interface EmptyStateProps {
    title?: string;
    description?: string;
}

export function EmptyState({ title = "No hay datos", description = "No se han encontrado registros en esta sección." }: EmptyStateProps) {
    return (
        <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
            <div className="w-20 h-20 rounded-[2rem] bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 flex items-center justify-center mb-6">
                <Inbox className="h-10 w-10 text-slate-500 dark:text-white/10" />
            </div>
            <h3 className="text-lg font-semibold text-foreground/60 mb-2">{title}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
                {description}
            </p>
        </div>
    );
}
