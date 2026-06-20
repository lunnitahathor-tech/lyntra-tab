"use client";

import React, { useState } from "react";
import { WorkInProgressModal } from "@/components/ui/WorkInProgressModal";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

interface PlaceholderModulePageProps {
    title: string;
    description?: string;
}

export function PlaceholderModulePage({ title, description }: PlaceholderModulePageProps) {
    const [isOpen, setIsOpen] = useState(true);
    const router = useRouter();

    const handleClose = () => {
        setIsOpen(false);
        // Optionally redirect back or just show empty state
        // router.back(); 
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-8 animate-in fade-in zoom-in duration-500">
            <h1 className="text-3xl font-black uppercase tracking-tighter italic text-muted-foreground/30 mb-4">{title}</h1>
            <p className="text-sm font-bold text-muted-foreground uppercase opacity-50 mb-8 max-w-md">
                {description || "Este módulo forma parte de la suite Elite V2 y estará disponible próximamente."}
            </p>
            <Button variant="outline" onClick={() => router.back()} className="gap-2">
                <ArrowLeft className="h-4 w-4" />
                Volver
            </Button>

            <WorkInProgressModal
                isOpen={isOpen}
                onClose={handleClose}
                featureName={title}
            />
        </div>
    );
}
