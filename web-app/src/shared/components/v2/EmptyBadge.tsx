import React from "react";
import { Ban } from "lucide-react";
import { T } from "./tokens";

interface EmptyBadgeProps {
    label?: string;
    tooltip?: string;
}

export function EmptyBadge({ label = "SIN DATOS", tooltip }: EmptyBadgeProps) {
    return (
        <div style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 8px", borderRadius: 6, background: "var(--border-subtle)", border: "0.5px solid var(--border-normal)" }} title={tooltip}>
            <Ban size={10} style={{ color: T.hint }} />
            <span style={{ fontFamily: "var(--font-mono, 'DM Mono')", fontSize: 9, fontWeight: 600, color: T.muted, textTransform: "uppercase", letterSpacing: "0.08em" }}>{label}</span>
        </div>
    );
}
