"use client";

import React from "react";
import { 
    LayoutGrid, BarChart3, Wallet, Briefcase, CreditCard, 
    AlertTriangle, FileText, FileSpreadsheet, Activity,
    Filter, Calendar, Building2, List
} from "lucide-react";
import { cn } from "@/lib/utils";

const TABS = [
    { id: "hub", label: "Hub Estratégico", icon: LayoutGrid },
    { id: "cashflow", label: "Cash Flow", icon: BarChart3 },
    { id: "liquidez", label: "Liquidez", icon: Wallet },
    { id: "capital-circulante", label: "Circulante", icon: Briefcase },
    { id: "deuda", label: "Deuda Viva", icon: CreditCard },
    { id: "riesgo", label: "Riesgos", icon: AlertTriangle },
    { id: "reporting", label: "Reporting", icon: FileText },
    { id: "presupuestos", label: "Presupuestos", icon: FileSpreadsheet },
];

interface AnalisisDashboardContainerProps {
    children: React.ReactNode;
    activeTab: string;
    onTabChange: (tabId: string) => void;
    dateRange: { from: string; to: string };
    onDateRangeChange: (range: { from: string; to: string }) => void;
}

export function AnalisisDashboardContainer({ 
    children, activeTab, onTabChange, dateRange, onDateRangeChange 
}: AnalisisDashboardContainerProps) {
    return (
        <div className="space-y-6 animate-in fade-in duration-700">
            {/* Navigation & Global Filters */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6" style={{
                background: "linear-gradient(135deg, color-mix(in srgb, var(--violet), transparent 82%) 0%, color-mix(in srgb, var(--sidebar), transparent 88%) 100%)",
                backdropFilter: "blur(12px)",
                border: "0.5px solid color-mix(in srgb, var(--violet), var(--color-card-border) 40%)",
                borderRadius: 18,
                padding: "20px 28px",
                boxShadow: "var(--card-shadow)",
            }}>
                <div className="relative flex-1 max-w-full lg:max-w-[70%]">
                    <nav className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-glass snap-x snap-mandatory">
                        {TABS.map((tab) => {
                            const Icon = tab.icon;
                            const isActive = activeTab === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => onTabChange(tab.id)}
                                    style={{
                                        flexShrink: 0,
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 8,
                                        padding: "10px 14px",
                                        fontFamily: "var(--font-mono)",
                                        fontSize: 10,
                                        fontWeight: 700,
                                        textTransform: "uppercase",
                                        letterSpacing: "0.08em",
                                        transition: "all 200ms",
                                        position: "relative",
                                        background: "none",
                                        border: "none",
                                        cursor: "pointer",
                                        borderRadius: 8,
                                        color: isActive ? "var(--foreground)" : "var(--text-secondary)",
                                        backgroundColor: isActive ? "rgba(124, 92, 252, 0.1)" : "transparent",
                                    }}
                                >
                                    <Icon size={13} style={{ color: isActive ? "#7c5cfc" : "var(--text-secondary)" }} />
                                    {tab.label}
                                    {isActive && (
                                        <div style={{ position: "absolute", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "60%", height: 2, background: "#7c5cfc", borderRadius: "2px 2px 0 0" }} />
                                    )}
                                </button>
                            );
                        })}
                    </nav>
                </div>

                <div className="flex flex-wrap items-center gap-3" style={{ borderLeft: "0.5px solid var(--border-subtle)", paddingLeft: 20 }}>
                    {/* Date Range */}
                    <div className="flex items-center" style={{ background: "var(--bg-surface2)", border: "0.5px solid var(--border-normal)", borderRadius: 10, overflow: "hidden" }}>
                        <div className="pl-3 pr-2 py-2 flex items-center">
                            <Calendar size={13} style={{ color: "#7c5cfc" }} />
                        </div>
                        <input type="date" value={dateRange.from} onChange={(e) => onDateRangeChange({ ...dateRange, from: e.target.value })} style={{ background: "transparent", fontFamily: "var(--font-mono)", fontSize: 10, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--foreground)", border: "none", outline: "none", cursor: "pointer", width: 100, colorScheme: "dark" }} />
                        <span style={{ color: "var(--text-muted)", padding: "0 4px" }}>—</span>
                        <input type="date" value={dateRange.to} onChange={(e) => onDateRangeChange({ ...dateRange, to: e.target.value })} style={{ background: "transparent", fontFamily: "var(--font-mono)", fontSize: 10, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--foreground)", border: "none", outline: "none", cursor: "pointer", width: 100, paddingRight: 12, colorScheme: "dark" }} />
                    </div>

                    {/* Entity Selector */}
                    <div className="flex items-center gap-2" style={{ padding: "8px 14px", background: "var(--bg-surface2)", border: "0.5px solid var(--border-normal)", borderRadius: 10, cursor: "pointer" }}>
                        <Building2 size={13} style={{ color: "#7c5cfc" }} />
                        <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--foreground)" }}>Todas las Empresas</span>
                        <List size={13} style={{ color: "var(--text-muted)" }} />
                    </div>

                    <button style={{ width: 36, height: 36, borderRadius: 10, background: "var(--bg-surface2)", border: "0.5px solid var(--border-normal)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", transition: "all 150ms" }}>
                        <Filter size={14} style={{ color: "var(--foreground)" }} />
                    </button>
                </div>
            </div>

            {/* Dashboard Content */}
            <div className="relative" style={{ minHeight: 700 }}>
                {children}
            </div>
        </div>
    );
}
