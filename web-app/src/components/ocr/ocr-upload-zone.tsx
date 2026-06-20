"use client";

import { useState } from "react";
import { Upload, Loader2, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils"; // Verifica que esta ruta sea correcta en tu proyecto
import { toast } from "sonner";

export function OcrUploadZone() {
    const [dragActive, setDragActive] = useState(false);
    const [processing, setProcessing] = useState(false);

    const handleUpload = async (files: FileList | null) => {
        if (!files || files.length === 0) return;

        setProcessing(true);
        toast.info("Iniciando escaneo neural...");

        // Simulación de procesamiento de IA
        setTimeout(() => {
            setProcessing(false);
            toast.success("Documento procesado por la IA");
        }, 3500);
    };

    return (
        <div
            onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => { e.preventDefault(); setDragActive(false); handleUpload(e.dataTransfer.files); }}
            className={cn(
                "relative h-72 border-2 border-dashed rounded-[3rem] transition-all duration-700 flex flex-col items-center justify-center gap-4 group overflow-hidden",
                dragActive ? "border-primary bg-primary/10 scale-95" : "border-border bg-muted/20 hover:border-primary/50",
                processing && "pointer-events-none"
            )}
        >
            {processing ? (
                <div className="flex flex-col items-center gap-4 z-10">
                    <Loader2 className="h-12 w-12 text-primary animate-spin" />
                    <span className="text-[10px] font-black text-foreground uppercase tracking-[0.4em] animate-pulse">Analizando Pixeles...</span>
                </div>
            ) : (
                <>
                    <div className="p-5 bg-muted rounded-2xl group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-500">
                        <Upload className="h-6 w-6 text-muted-foreground group-hover:text-primary-foreground" />
                    </div>
                    <div className="text-center px-8">
                        <p className="text-[11px] font-black text-foreground uppercase tracking-[0.2em] mb-2">Cargar Documento</p>
                        <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest leading-relaxed">
                            Arrastra facturas o recibos para extracción automática
                        </p>
                    </div>
                </>
            )}

            {/* Efecto de Escáner Láser - Asegúrate de añadir la animación en globals.css */}
            {processing && (
                <div className="absolute inset-0 z-0 pointer-events-none">
                    <div className="w-full h-[3px] bg-primary shadow-sm dark:shadow-[0_0_20px_var(--primary)] absolute top-0 animate-scanner-line" />
                </div>
            )}
        </div>
    );
}