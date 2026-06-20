import React from "react";
import { T } from "./tokens";

interface ShellProps {
    children: React.ReactNode;
    accent?: string;
    className?: string;
    onClick?: () => void;
}

export function Shell({ children, accent, className, onClick }: ShellProps) {
    return (
        <div
            className={className}
            onClick={onClick}
            style={{
                background: accent
                    ? `linear-gradient(135deg, color-mix(in srgb, ${accent} 12%, var(--bg-card)) 0%, color-mix(in srgb, var(--violet) 4%, var(--bg-card)) 100%)`
                    : "var(--bg-card)",
                backdropFilter: "blur(8px)",
                borderTop: "0.5px solid color-mix(in srgb, var(--violet), transparent 40%)",
                borderRight: "0.5px solid color-mix(in srgb, var(--violet), transparent 40%)",
                borderBottom: "0.5px solid color-mix(in srgb, var(--violet), transparent 40%)",
                borderLeft: accent ? `3px solid ${accent}` : "0.5px solid color-mix(in srgb, var(--violet), transparent 40%)",
                borderRadius: 16,
                boxShadow: "var(--card-shadow)",
                overflow: "hidden",
                transition: "all 200ms ease",
            }}
        >
            {children}
        </div>
    );
}
