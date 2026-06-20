"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Search } from "lucide-react";

// --- KPI CARD COMPONENT ---
export function KpiCard({ title, value, icon: Icon, trend, subLabel, color = "#8B5CF6", chart: Chart }: any) {
    return (
        <motion.div
            whileHover={{ y: -5, scale: 1.01 }}
            className={cn(
                "group relative transition-all duration-300",
                "shadow-[var(--card-shadow)]"
            )}
            style={{
                background: `linear-gradient(135deg, color-mix(in srgb, ${color} 12%, var(--color-card-bg)) 0%, color-mix(in srgb, var(--violet) 4%, var(--color-card-bg)) 100%)`,
                backdropFilter: "blur(8px)",
                borderTop: "0.5px solid color-mix(in srgb, var(--violet), transparent 40%)",
                borderRight: "0.5px solid color-mix(in srgb, var(--violet), transparent 40%)",
                borderBottom: "0.5px solid color-mix(in srgb, var(--violet), transparent 40%)",
                borderLeft: `3px solid ${color}`,
                borderRadius: 16,
                padding: "20px 22px",
            }}
        >
            {/* Ambient Glow */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--violet-glow)] rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-[var(--violet-dim)] transition-colors" />
            
            <div className="flex items-start justify-between mb-4 relative z-10">
                <div className="p-3 rounded-2xl bg-[var(--bg-surface2)] border border-[var(--border-subtle)] shadow-inner">
                    <Icon size={20} style={{ color }} />
                </div>
                {trend && (
                    <div className={cn(
                        "flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter",
                        trend.positive ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"
                    )}>
                        {trend.value}%
                    </div>
                )}
            </div>

            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/80 mb-1 relative z-10">{title}</p>
            <h3 className="text-[28px] font-black text-white tracking-[-0.05em] mb-2 relative z-10 drop-shadow-sm" style={{ fontFamily: "var(--font-display, 'Syne', sans-serif)" }}>{value}</h3>
            
            {subLabel && (
                <p className="text-[9px] font-bold text-white/40 uppercase tracking-widest relative z-10">
                    <span className="text-emerald-400 italic mr-1">{subLabel.prefix}</span> {subLabel.text}
                </p>
            )}

            {/* Sparkline Space */}
            <div className="absolute bottom-0 left-0 w-full h-12 opacity-30 group-hover:opacity-50 transition-opacity">
                {Chart}
            </div>
        </motion.div>
    );
}

// --- PANORAMIC SECTION COMPONENT ---
export function PanoramicSection({ title, children, className, accent = "var(--violet)" }: any) {
    return (
        <div 
            className={cn("overflow-hidden relative group/pano transition-all duration-300 shadow-[var(--card-shadow)]", className)}
            style={{
                background: `linear-gradient(135deg, color-mix(in srgb, ${accent} 4%, var(--color-card-bg)) 0%, var(--color-card-bg) 100%)`,
                backdropFilter: "blur(8px)",
                borderTop: "0.5px solid color-mix(in srgb, var(--violet), transparent 60%)",
                borderRight: "0.5px solid color-mix(in srgb, var(--violet), transparent 60%)",
                borderBottom: "0.5px solid color-mix(in srgb, var(--violet), transparent 60%)",
                borderLeft: `3px solid ${accent}`,
                borderRadius: 20,
                padding: "24px 28px",
            }}
        >
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[var(--violet-glow)] rounded-full blur-[120px] -mr-64 -mt-64 pointer-events-none" />
            <h3 className="text-[11px] font-black text-white uppercase tracking-[0.5em] mb-8 border-b border-white/10 pb-4">{title}</h3>
            <div className="relative z-10">
                {children}
            </div>
        </div>
    );
}

// --- CHART CONTAINER ---
export function ChartContainer({ title, children, legend, accent = "var(--violet)" }: any) {
    return (
        <div 
            className="group/chart transition-all duration-300 shadow-[var(--card-shadow)]"
            style={{
                background: `linear-gradient(135deg, color-mix(in srgb, ${accent} 4%, var(--color-card-bg)) 0%, var(--color-card-bg) 100%)`,
                backdropFilter: "blur(8px)",
                borderTop: "0.5px solid color-mix(in srgb, var(--violet), transparent 60%)",
                borderRight: "0.5px solid color-mix(in srgb, var(--violet), transparent 60%)",
                borderBottom: "0.5px solid color-mix(in srgb, var(--violet), transparent 60%)",
                borderLeft: `3px solid ${accent}`,
                borderRadius: 20,
                padding: "24px 28px",
            }}
        >
            <div className="flex items-center justify-between mb-8">
                <h3 className="text-sm font-black text-white uppercase tracking-[0.3em] italic">{title}</h3>
                {legend && (
                    <div className="flex items-center gap-6">
                        {legend.map((item: any, i: number) => (
                            <div key={i} className="flex items-center gap-2">
                                <div className="w-2.5 h-2.5 rounded-full shadow-sm" style={{ backgroundColor: item.color }} />
                                <span className="text-[9px] font-black text-white/60 uppercase tracking-widest">{item.label}</span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
            <div className="h-64 w-full relative z-10">
                {children}
            </div>
        </div>
    );
}

// --- SEARCH PILL ---
export function SearchPill() {
    return (
        <div className="relative group max-w-2xl w-full">
            <div className="absolute -inset-1 bg-gradient-to-r from-[var(--violet)] to-cyan-400/20 rounded-full blur opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
            <div className="relative bg-[var(--bg-surface)] border border-[var(--border-normal)] rounded-full h-14 flex items-center px-6 backdrop-blur-3xl">
                <div className="p-2.5 rounded-xl bg-[var(--bg-surface2)] mr-4">
                    <Search className="h-4 w-4 text-[var(--violet)]" />
                </div>
                <input 
                    type="text" 
                    placeholder="Lyntra Brain AI · Pregunte en lenguaje natural..." 
                    className="bg-transparent border-none outline-none text-[11px] font-bold text-[var(--text-primary)] placeholder:text-[var(--text-muted)] w-full uppercase tracking-widest"
                />
                <div className="ml-auto flex items-center gap-2">
                    <span className="text-[9px] font-black text-[var(--text-muted)] bg-[var(--bg-surface2)] px-2 py-1 rounded-lg border border-[var(--border-subtle)] tracking-tighter uppercase italic">⌘+K</span>
                </div>
            </div>
        </div>
    );
}
