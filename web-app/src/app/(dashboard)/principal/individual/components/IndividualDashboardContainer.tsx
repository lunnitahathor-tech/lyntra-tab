"use client";

import React from "react";
import {
    LayoutGrid, BarChart3, Wallet, Receipt, PieChart, ShieldCheck,
    SlidersHorizontal, Calendar, Building2, ChevronDown, Activity, ChevronRight
} from "lucide-react";
import { useCompany } from "@/contexts/CompanyContext";
import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";

const TABS = [
    { id: "general",             label: "General",             icon: LayoutGrid  },
    { id: "flujo_caja",          label: "Flujo de caja",       icon: BarChart3   },
    { id: "saldos",              label: "Saldos",              icon: Wallet      },
    { id: "resultado_operativo", label: "Resultado Operativo", icon: Activity    },
    { id: "cobros",              label: "Cobros",              icon: Receipt     },
    { id: "gastos",              label: "Gastos",              icon: PieChart    },
    { id: "presupuestos",        label: "Presupuestos",        icon: ShieldCheck },
];

interface IndividualDashboardContainerProps {
    children: React.ReactNode;
    activeTab: string;
    onTabChange: (tabId: string) => void;
    dateRange: { from: string; to: string };
    onDateRangeChange: (range: { from: string; to: string }) => void;
}

function fmtDate(iso: string) {
    try { return format(parseISO(iso), "d MMM", { locale: es }); } catch { return iso; }
}

export function IndividualDashboardContainer({
    children, activeTab, onTabChange, dateRange,
}: IndividualDashboardContainerProps) {
    const { activeCompany } = useCompany();

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}
             className="animate-in fade-in duration-400">

            {/* ── CONTEXT BREADCRUMB ── */}
            <div style={{ display: "flex", alignItems: "center", gap: "6px", padding: "0 2px" }}>
                <span style={{ fontSize: "9px", fontFamily: "var(--font-mono)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.12em", color: "rgba(255,255,255,0.4)" }}>
                    Dashboard
                </span>
                <ChevronRight size={9} style={{ color: "rgba(255,255,255,0.2)" }} />
                <span style={{ fontSize: "9px", fontFamily: "var(--font-mono)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.12em", color: "var(--violet)" }}>
                    {activeCompany?.name || "Individual"}
                </span>
                <ChevronRight size={9} style={{ color: "rgba(255,255,255,0.2)" }} />
                <span style={{ fontSize: "9px", fontFamily: "var(--font-mono)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.12em", color: "rgba(255,255,255,0.6)" }}>
                    {fmtDate(dateRange.from)} – {fmtDate(dateRange.to)}
                </span>
            </div>

            {/* ── TABS + FILTERS HEADER ── */}
            <div style={{
                background: "linear-gradient(135deg, color-mix(in srgb, var(--violet), transparent 82%) 0%, color-mix(in srgb, var(--sidebar), transparent 88%) 100%)",
                backdropFilter: "blur(12px)",
                border: "0.5px solid color-mix(in srgb, var(--violet), var(--color-card-border) 40%)",
                borderRadius: "18px",
                padding: "18px",
                boxShadow: "var(--card-shadow)",
            }}>
                {/* Secondary tabs */}
                <nav style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
                    {TABS.map((tab) => {
                        const Icon = tab.icon;
                        const isActive = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => onTabChange(tab.id)}
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "8px",
                                    padding: "10px 14px",
                                    borderRadius: "8px",
                                    border: "none",
                                    fontFamily: "var(--font-mono)",
                                    fontWeight: 700,
                                    fontSize: "10px",
                                    letterSpacing: "0.08em",
                                    textTransform: "uppercase",
                                    cursor: "pointer",
                                    flexShrink: 0,
                                    transition: "all 150ms",
                                    background: isActive ? "rgba(124, 92, 252, 0.1)" : "transparent",
                                    color: isActive ? "var(--foreground)" : "var(--text-secondary)",
                                    position: "relative",
                                }}
                                className={isActive ? "" : "ind-tab-inactive"}
                            >
                                <Icon size={12} style={{ color: isActive ? "#7c5cfc" : "var(--text-secondary)", opacity: isActive ? 1 : 0.7, flexShrink: 0 }} />
                                {tab.label}
                                {isActive && (
                                    <div style={{ position: "absolute", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "60%", height: 2, background: "#7c5cfc", borderRadius: "2px 2px 0 0" }} />
                                )}
                            </button>
                        );
                    })}
                </nav>

                {/* Filter row */}
                <div style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    borderTop: "0.5px solid var(--border-subtle)",
                    paddingTop: "8px",
                    gap: "8px",
                }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                        {/* Entity chip */}
                        <button style={{
                            display: "flex", alignItems: "center", gap: "5px",
                            padding: "3px 10px", borderRadius: "5px",
                            background: "rgba(124,92,252,0.12)",
                            border: "0.5px solid rgba(124,92,252,0.3)",
                            fontFamily: "var(--font-mono)", fontSize: "9px",
                            color: "var(--foreground)", fontWeight: 700, cursor: "pointer",
                            letterSpacing: "0.06em", textTransform: "uppercase",
                        }}>
                            <Building2 size={9} style={{ color: "var(--violet)", flexShrink: 0 }} />
                            <span style={{ maxWidth: 140, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                {activeCompany?.name || "Entidad"}
                            </span>
                        </button>

                        {/* Date chip */}
                        <button style={{
                            display: "flex", alignItems: "center", gap: "5px",
                            padding: "3px 10px", borderRadius: "5px",
                            background: "rgba(251, 248, 248, 0.05)",
                            border: "0.5px solid var(--border-subtle)",
                            fontFamily: "var(--font-mono)", fontSize: "9px",
                            color: "var(--foreground)", fontWeight: 700, cursor: "pointer",
                            letterSpacing: "0.06em", textTransform: "uppercase",
                        }}>
                            <Calendar size={9} style={{ color: "var(--violet)", flexShrink: 0 }} />
                            {fmtDate(dateRange.from)} – {fmtDate(dateRange.to)}
                            <ChevronDown size={9} style={{ color: "rgba(255,255,255,0.3)", flexShrink: 0 }} />
                        </button>
                    </div>

                    {/* Filter button */}
                    <button style={{
                        width: 28, height: 28, borderRadius: "6px", flexShrink: 0,
                        border: "0.5px solid var(--border-subtle)",
                        background: "rgba(255,255,255,0.03)",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        cursor: "pointer", color: "var(--foreground)",
                        transition: "all 150ms",
                    }}
                    className="ind-filter-btn">
                        <SlidersHorizontal size={12} />
                    </button>
                </div>
            </div>


            {/* ── CONTENT ── */}
            <div style={{ minHeight: 560, position: "relative" }} className="selection:bg-violet-500/30">
                {children}
            </div>

            <style>{`
                .ind-tab-inactive:hover { color: rgba(255,255,255,0.85) !important; background: rgba(255,255,255,0.05) !important; }
                .ind-filter-btn:hover { background: rgba(255,255,255,0.06) !important; color: rgba(255,255,255,0.7) !important; }
            `}</style>
        </div>
    );
}
