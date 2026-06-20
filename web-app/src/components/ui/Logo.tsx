"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface LogoProps {
    className?: string;
    width?: number;
    height?: number;
    size?: number; // compatibilidad
    withText?: boolean;
}

export function Logo({ className, width, height, size = 32, withText = false }: LogoProps) {
    const w = width || size;
    const h = height || size;

    return (
        <div className={cn("flex items-center gap-3", className)}>
            <div
                className="relative flex items-center justify-center shrink-0"
                style={{ width: w, height: h }}
            >
                <svg
                    viewBox="0 0 100 100"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-full h-full drop-shadow-[0_0_12px_rgba(196,72,250,0.4)]"
                >
                    <defs>
                        <linearGradient id="lyntra-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#C448FA" />
                            <stop offset="50%" stopColor="#7DA2E1" />
                            <stop offset="100%" stopColor="#39C7A5" />
                        </linearGradient>
                    </defs>

                    {/* Connection Lines (Symmetric Star) */}
                    <path
                        d="M50 20 V80 M20 50 H80 M30 30 L70 70 M30 70 L70 30"
                        stroke="url(#lyntra-gradient)"
                        strokeWidth="3"
                        strokeLinecap="round"
                        className="opacity-40"
                    />

                    {/* Main Nodes (8-point structure) */}
                    <circle cx="50" cy="50" r="12" fill="url(#lyntra-gradient)" className="animate-pulse" />

                    {/* Cardinal Nodes */}
                    <circle cx="50" cy="20" r="5" fill="#C448FA" className="animate-bounce" style={{ animationDuration: '3s' }} />
                    <circle cx="50" cy="80" r="5" fill="#39C7A5" className="animate-bounce" style={{ animationDuration: '4s' }} />
                    <circle cx="20" cy="50" r="5" fill="#7DA2E1" />
                    <circle cx="80" cy="50" r="5" fill="#C448FA" />

                    {/* Diagonal Nodes */}
                    <circle cx="30" cy="30" r="4" fill="#7DA2E1" className="opacity-70" />
                    <circle cx="70" cy="70" r="4" fill="#39C7A5" className="opacity-70" />
                    <circle cx="70" cy="30" r="4" fill="#C448FA" className="opacity-70" />
                    <circle cx="30" cy="70" r="4" fill="#7DA2E1" className="opacity-70" />

                    {/* Outer Orbit */}
                    <circle
                        cx="50" cy="50" r="40"
                        stroke="url(#lyntra-gradient)"
                        strokeWidth="1"
                        strokeDasharray="2 6"
                        className="animate-[spin_20s_linear_infinite] origin-center opacity-20"
                    />
                </svg>
            </div>

            {withText && (
                <div className="flex flex-col items-start translate-y-[1px]">
                    <span className="text-xl font-black tracking-tighter uppercase text-foreground leading-none">
                        LYNTRA
                    </span>
                    <span className="text-[7px] font-bold uppercase tracking-[0.2em] text-[#9F7AEA] leading-none mt-1 ml-0.5">
                        tesorería inteligente
                    </span>
                </div>
            )}
        </div>
    );
}

// LogoText se mantiene por compatibilidad si se usa en otros sitios, 
// o se puede deprecated a favor de Logo con withText={true}
export function LogoText({ className }: { className?: string }) {
    return <Logo withText={true} size={24} className={className} />;
}
