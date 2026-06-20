"use client";

import React from "react";
import {
    LayoutGrid, Users, History, AlertTriangle, 
    TrendingUp, Settings, ChevronRight, Building2,
    Calendar, SlidersHorizontal, ArrowDownLeft, ArrowUpRight
} from "lucide-react";
import { useCompany } from "@/contexts/CompanyContext";
import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";

const TABS = [
    { id: "hub",          label: "Dashboard",       icon: LayoutGrid     },
    { id: "clientes",     label: "Clientes",        icon: Users          },
    { id: "proveedores",  label: "Proveedores",     icon: Users          },
    { id: "cobros",       label: "Cobros",          icon: ArrowDownLeft  },
    { id: "pagos",        label: "Pagos",           icon: ArrowUpRight   },
    { id: "aging",        label: "Aging",           icon: History        },
    { id: "incidencias",  label: "Incidencias",     icon: AlertTriangle  },
];

interface CirculanteDashboardContainerProps {
    children: React.ReactNode;
    activeTab: string;
    onTabChange: (tabId: string) => void;
    dateRange: { from: string; to: string };
}

function fmtDate(iso: string) {
    try { return format(parseISO(iso), "d MMM", { locale: es }); } catch { return iso; }
}

export function CirculanteDashboardContainer({
    children, activeTab, onTabChange, dateRange,
}: CirculanteDashboardContainerProps) {
    const { activeCompany } = useCompany();

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

            {/* ── CONTEXT BREADCRUMB ── */}
            <div style={{ display: "flex", alignItems: "center", gap: "6px", padding: "0 2px" }}>
                <span style={{ fontSize: "9px", fontFamily: "var(--font-mono)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.12em", color: "rgba(255,255,255,0.4)" }}>
                    CAPITAL CIRCULANTE
                </span>
                <ChevronRight size={9} style={{ color: "rgba(255,255,255,0.2)" }} />
                <span style={{ fontSize: "9px", fontFamily: "var(--font-mono)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.12em", color: "var(--violet)" }}>
                    {activeCompany?.name || "Lyntra Enterprise"}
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
                            {activeCompany?.name || "Empresa"}
                        </button>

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
                        </button>
                    </div>

                    <button style={{
                        width: 28, height: 28, borderRadius: "6px",
                        border: "0.5px solid var(--border-subtle)",
                        background: "rgba(255,255,255,0.03)",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        cursor: "pointer", color: "var(--foreground)"
                    }}>
                        <SlidersHorizontal size={12} />
                    </button>
                </div>
            </div>

            {/* ── CONTENT ── */}
            <div style={{ minHeight: 560, position: "relative" }}>
                {children}
            </div>
        </div>
    );
}
