"use client";

import React from "react";
import { usePathname, useRouter } from "next/navigation";
import { ChevronRight, ArrowLeft, Home } from "lucide-react";
import { cn } from "@/lib/utils";

export function Breadcrumbs() {
    const pathname = usePathname();
    const router = useRouter();
    const [status, setStatus] = React.useState<"stable" | "error">("stable");

    const segments = pathname === "/" ? [] : pathname.split("/").filter(Boolean);

    const segmentMap: Record<string, string> = {
        "settings": "Ajustes",
        "profile": "Perfil",
        "security": "Seguridad",
        "billing": "Facturación",
        "notifications": "Notificaciones",
        "dashboard": "Dashboard",
        "treasury": "Tesorería",
        "banks": "Bancos",
        "cash-pooling": "Cash Pooling",
        "forecast": "Proyecciones",
        "users": "Usuarios",
        "team": "Equipo",
        "master": "Tablas Maestras",
        "audit": "Auditoría",
        "integrations": "Integraciones",
        "backups": "Bóveda",
    };

    return (
        <div className="w-full bg-background/50 backdrop-blur-md border-b border-border/40 px-8 py-3 flex items-center justify-between sticky top-0 z-30">
            <div className="flex items-center gap-4">
                <button
                    onClick={() => router.back()}
                    disabled={pathname === "/"}
                    className={cn(
                        "h-8 w-8 rounded-xl bg-muted/40 border border-border/50 flex items-center justify-center transition-all group",
                        pathname === "/" ? "opacity-20 cursor-not-allowed" : "hover:bg-primary/10 hover:text-primary active:scale-90"
                    )}
                >
                    <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" strokeWidth={2.5} />
                </button>

                <nav className="flex items-center gap-2">
                    <button
                        onClick={() => router.push("/")}
                        className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 hover:text-primary transition-colors flex items-center gap-2"
                    >
                        <Home className="h-3 w-3" />
                        Lyntra OS
                    </button>

                    {segments.map((segment, index) => {
                        const href = `/${segments.slice(0, index + 1).join("/")}`;
                        const isLast = index === segments.length - 1;
                        const label = segmentMap[segment] || segment;

                        return (
                            <React.Fragment key={href}>
                                <ChevronRight className="h-3 w-3 text-muted-foreground/30" strokeWidth={3} />
                                <button
                                    onClick={() => !isLast && router.push(href)}
                                    disabled={isLast}
                                    className={cn(
                                        "text-[10px] font-black uppercase tracking-widest transition-all",
                                        isLast
                                            ? "text-foreground cursor-default"
                                            : "text-muted-foreground/60 hover:text-primary cursor-pointer"
                                    )}
                                >
                                    {label}
                                </button>
                            </React.Fragment>
                        );
                    })}
                </nav>
            </div>

            <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full bg-muted/30 border border-border/50">
                <div className={cn(
                    "h-1.5 w-1.5 rounded-full animate-pulse",
                    status === "stable" ? "bg-emerald-500 shadow-sm dark:shadow-[0_0_8px_rgba(16,185,129,0.8)]" : "bg-rose-500 shadow-sm dark:shadow-[0_0_8px_rgba(244,63,94,0.8)]"
                )} />
                <span className={cn(
                    "text-[8px] font-black uppercase tracking-widest italic",
                    status === "stable" ? "text-emerald-500" : "text-rose-500"
                )}>
                    {status === "stable" ? "Sesión Segura Activa" : "Error de Conexión"}
                </span>
            </div>
        </div>
    );
}
