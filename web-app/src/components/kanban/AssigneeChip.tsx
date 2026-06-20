"use client";

import React, { useMemo } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useTeamMembers } from "@/contexts/TeamMembersContext";
import { cn } from "@/lib/utils";

interface AssigneeChipProps {
    userId: string;
    size?: "sm" | "md" | "lg";
    showName?: boolean;
    className?: string;
}

const sizeMap: Record<NonNullable<AssigneeChipProps["size"]>, string> = {
    sm: "h-6 w-6 text-[9px]",
    md: "h-8 w-8 text-[10px]",
    lg: "h-10 w-10 text-[11px]",
};

function safeInitials(fullName?: string | null) {
    const name = (fullName ?? "").trim();
    if (!name) return "??";
    const parts = name.split(/\s+/).filter(Boolean);
    const initials = parts
        .map((p) => p[0])
        .slice(0, 2)
        .join("")
        .toUpperCase();
    return initials || "??";
}

// Valida un color CSS básico (hex/rgb/hsl/named). Si es raro, usa gris.
function safeColor(input?: string | null, fallback = "#6b7280") {
    const v = (input ?? "").trim();
    if (!v) return fallback;

    // Heurística simple para no meter basura en style.
    // Si quieres validación fuerte: usar CSS.supports en navegador.
    if (typeof window !== "undefined" && "CSS" in window && (window as any).CSS?.supports) {
        try {
            if ((window as any).CSS.supports("color", v)) return v;
        } catch {
            // ignore
        }
    } else {
        // Fallback SSR/edge: aceptar hex y rgb/hsl simples
        if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(v)) return v;
        if (/^(rgb|rgba|hsl|hsla)\(/.test(v)) return v;
    }

    return fallback;
}

export function AssigneeChip({ userId, size = "md", showName = false, className }: AssigneeChipProps) {
    const { getMember, loading } = useTeamMembers();

    // Si userId está vacío, no intentes resolver nada.
    const member = userId ? getMember(userId) : null;

    // IMPORTANT: Hooks must be called unconditionally (Rules of Hooks)
    const initials = useMemo(() => safeInitials(member?.full_name), [member?.full_name]);
    const accentColor = useMemo(() => safeColor(member?.accent_color, "#6b7280"), [member?.accent_color]);

    // Skeleton si carga o no existe
    if (loading || !member) {
        return <div className={cn("rounded-full bg-muted animate-pulse", sizeMap[size], className)} />;
    }

    const displayName = (member.full_name ?? "").trim() || "Usuario";
    const roleLabel = (member.role ?? "Miembro").trim() || "Miembro";
    const levelLabel = Number.isFinite(Number(member.security_level)) ? `L${member.security_level}` : "L?";

    return (
        // Ideal: tener 1 TooltipProvider a nivel Layout. Aquí lo dejo por compatibilidad.
        <TooltipProvider>
            <Tooltip delayDuration={300}>
                <TooltipTrigger asChild>
                    <div
                        className={cn("flex items-center gap-2 group cursor-pointer", className)}
                        aria-label={`Asignado a ${displayName}`}
                        role="group"
                    >
                        <div
                            className={cn(
                                "relative rounded-full border-2 border-background shadow-sm transition-transform group-hover:scale-105",
                                sizeMap[size]
                            )}
                            style={{ borderColor: accentColor }}
                        >
                            <Avatar className="h-full w-full">
                                {member.avatar_url ? (
                                    <AvatarImage
                                        src={member.avatar_url}
                                        alt={displayName}
                                        loading="lazy"
                                        referrerPolicy="no-referrer"
                                    />
                                ) : null}

                                <AvatarFallback
                                    className="font-bold"
                                    style={{
                                        backgroundColor: accentColor,
                                        color: "#ffffff",
                                    }}
                                >
                                    {initials}
                                </AvatarFallback>
                            </Avatar>
                        </div>

                        {showName && (
                            <span className="text-xs font-medium text-foreground truncate max-w-[140px]">
                                {displayName}
                            </span>
                        )}
                    </div>
                </TooltipTrigger>

                <TooltipContent className="bg-popover text-popover-foreground border-border text-xs rounded-lg px-3 py-1.5 font-medium shadow-xl">
                    <p>{displayName}</p>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider mt-0.5">
                        {roleLabel} • {levelLabel}
                    </p>
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
    );
}