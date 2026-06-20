import React from "react";
import { T } from "./tokens";

interface KpiCardProps {
    label: string;
    value: string | React.ReactNode;
    sub: string;
    accent: string;
}

export function KpiCard({ label, value, sub, accent }: KpiCardProps) {
    return (
        <div style={{
            background: `linear-gradient(135deg, color-mix(in srgb, ${accent} 12%, var(--bg-card)) 0%, color-mix(in srgb, var(--violet) 4%, var(--bg-card)) 100%)`,
            backdropFilter: "blur(8px)",
            borderTop: "0.5px solid color-mix(in srgb, var(--violet), transparent 60%)",
            borderRight: "0.5px solid color-mix(in srgb, var(--violet), transparent 60%)",
            borderBottom: "0.5px solid color-mix(in srgb, var(--violet), transparent 60%)",
            borderLeft: `3px solid ${accent}`,
            borderRadius: 16,
            padding: "20px 22px",
            display: "flex",
            flexDirection: "column",
            gap: 8,
            position: "relative",
            overflow: "hidden",
            transition: "all 200ms ease",
            boxShadow: "var(--card-shadow)",
        }} className="kpi-card-v2">
            {/* Subtle accent glow top-left */}
            <div style={{ position: "absolute", top: -20, left: -20, width: 80, height: 80, borderRadius: "50%", background: `color-mix(in srgb, ${accent} 12%, transparent)`, filter: "blur(24px)", pointerEvents: "none" }} />
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.15em", color: "white", opacity: 0.8, position: "relative", zIndex: 1 }}>{label}</span>
            <div style={{ fontFamily: "var(--font-display, 'Syne', 'Inter', sans-serif)", fontWeight: 800, fontSize: 30, letterSpacing: "-0.05em", color: "white", lineHeight: 1, position: "relative", zIndex: 1, margin: "4px 0" }}>{value}</div>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "white", opacity: 0.5, textTransform: "uppercase", letterSpacing: "0.08em", position: "relative", zIndex: 1 }}>{sub}</span>
        </div>
    );
}
