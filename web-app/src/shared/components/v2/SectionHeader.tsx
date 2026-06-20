import React from "react";
import { T } from "./tokens";

interface SectionHeaderProps {
    label: string;
    icon: any;
    color: string;
}

export function SectionHeader({ label, icon: Icon, color }: SectionHeaderProps) {
    return (
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 16px", borderBottom: `0.5px solid var(--border-subtle)` }}>
            <div style={{ width: 22, height: 22, borderRadius: 6, background: `color-mix(in srgb, ${color} 12%, transparent)`, border: `0.5px solid color-mix(in srgb, ${color} 25%, transparent)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon size={11} style={{ color }} />
            </div>
            <span style={{ fontFamily: "var(--font-mono, 'DM Mono')", fontSize: 9, textTransform: "uppercase", letterSpacing: "0.15em", color: "white" }}>{label}</span>
        </div>
    );
}
