"use client";

import React from "react";
import { usePathname, useRouter } from "next/navigation";
import { LucideIcon, SlidersHorizontal, ChevronDown, Building2, CalendarDays } from "lucide-react";
import { useCompany } from "@/contexts/CompanyContext";
import { format } from "date-fns";
import { es } from "date-fns/locale";

// ─── Types ────────────────────────────────────────────────────────────────────
interface Tab {
    id: string;
    label: string;
    icon: LucideIcon;
    href: string;
    badge?: string; // e.g. "AI"
}

interface ModuleSubNavProps {
    tabs: Tab[];
    className?: string;
}

// ─── Separator ────────────────────────────────────────────────────────────────
function Separator() {
    return (
        <span
            aria-hidden
            style={{
                display: "inline-block",
                width: "0.5px",
                height: "20px",
                background: "var(--border-subtle)",
                margin: "0 2px",
                flexShrink: 0,
            }}
        />
    );
}

// ─── Chip (entity / period selector) ─────────────────────────────────────────
function ContextChip({ icon: Icon, label }: { icon: LucideIcon; label: string }) {
    return (
        <button
            style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                padding: "3px 10px",
                background: "var(--bg-surface2)",
                border: "0.5px solid var(--border-normal)",
                borderRadius: "4px",
                fontFamily: "var(--font-mono, 'DM Mono', monospace)",
                fontSize: "9px",
                color: "var(--text-secondary)",
                letterSpacing: "0.04em",
                cursor: "pointer",
                whiteSpace: "nowrap",
                transition: "border-color 150ms, color 150ms",
            }}
            className="hover:border-violet-400 hover:text-violet-500"
        >
            <Icon size={10} style={{ color: "var(--violet)", flexShrink: 0 }} />
            {label}
            <ChevronDown size={9} style={{ color: "var(--text-hint)", flexShrink: 0 }} />
        </button>
    );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export function ModuleSubNav({ tabs, className }: ModuleSubNavProps) {
    const pathname = usePathname();
    const router = useRouter();
    const { activeCompany } = useCompany();

    const currentMonth = format(new Date(), "MMM yyyy", { locale: es });
    const entityLabel = activeCompany?.name
        ? activeCompany.name.length > 18
            ? activeCompany.name.slice(0, 16) + "…"
            : activeCompany.name
        : "Seleccionar";

    return (
        <nav
            className={className}
            style={{
                position: "sticky",
                top: 0,
                zIndex: 40,
                height: "46px",
                background: "var(--bg-surface)",
                borderBottom: "0.5px solid var(--border-subtle)",
                display: "flex",
                alignItems: "center",
                padding: "0 8px",
                gap: 0,
                overflow: "hidden",
            }}
        >
            {/* ── Tab list ── */}
            <div
                id="header-tabs-scroll"
                style={{
                    display: "flex",
                    alignItems: "center",
                    flex: 1,
                    gap: 0,
                    overflowX: "auto",
                    height: "100%", // Ensures scrollbar stays within container
                }}
                className="scrollbar-glass"
            >
                {tabs.map((tab, i) => {
                    // Active if exact match, OR starts with href (but avoid false positives on short paths)
                    const isActive =
                        pathname === tab.href ||
                        (tab.href !== "/" &&
                            tab.href.length > 1 &&
                            pathname.startsWith(tab.href));

                    return (
                        <React.Fragment key={tab.id}>
                            {/* Separator between tabs */}
                            {i > 0 && <Separator />}

                            <button
                                onClick={() => router.push(tab.href)}
                                style={{
                                    position: "relative",
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "6px",
                                    height: "46px",
                                    padding: "0 14px",
                                    background: "transparent",
                                    border: "none",
                                    borderBottom: isActive
                                        ? "2px solid #7c5cfc"
                                        : "2px solid transparent",
                                    fontFamily: "var(--font-display, 'Syne', 'Inter', sans-serif)",
                                    fontWeight: 600,
                                    fontSize: "11px",
                                    letterSpacing: "0.05em",
                                    textTransform: "uppercase",
                                    color: "var(--foreground)",
                                    cursor: "pointer",
                                    whiteSpace: "nowrap",
                                    flexShrink: 0,
                                    transition: "color 150ms, border-color 150ms",
                                }}
                                className={
                                    isActive ? "" : "hover-nav-item"
                                }
                            >
                                <tab.icon
                                    size={13}
                                    style={{
                                        color: isActive
                                            ? "var(--violet)"
                                            : "var(--foreground)",
                                        flexShrink: 0,
                                        transition: "color 150ms",
                                    }}
                                />
                                {tab.label}

                                {/* AI Badge */}
                                {tab.badge && (
                                    <span
                                        style={{
                                            fontSize: "8px",
                                            fontWeight: 700,
                                            padding: "1px 5px",
                                            borderRadius: "3px",
                                            background: "var(--violet)",
                                            color: "#FFFFFF",
                                            letterSpacing: "0.05em",
                                            lineHeight: 1.4,
                                        }}
                                    >
                                        {tab.badge}
                                    </span>
                                )}
                            </button>
                        </React.Fragment>
                    );
                })}
            </div>

            {/* ── Context chips (right side) ── */}
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    paddingLeft: "12px",
                    borderLeft: "0.5px solid var(--border-subtle)",
                    flexShrink: 0,
                    marginLeft: "4px",
                }}
            >
                <ContextChip icon={Building2} label={entityLabel} />
                <ContextChip icon={CalendarDays} label={currentMonth} />

                {/* Filter button */}
                <button
                    style={{
                        width: "32px",
                        height: "32px",
                        borderRadius: "6px",
                        border: "0.5px solid var(--border-normal)",
                        background: "transparent",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: "pointer",
                        color: "var(--text-muted)",
                        transition: "background 150ms, color 150ms",
                        flexShrink: 0,
                    }}
                    className="hover-filter-btn"
                    aria-label="Filtros"
                >
                    <SlidersHorizontal size={13} />
                </button>
            </div>

            {/* ── Hover micro-styles injected once ── */}
            <style>{`
                .hover-nav-item:hover {
                    background: color-mix(in srgb, var(--foreground) 4%, transparent) !important;
                }
                .hover-filter-btn:hover {
                    background: var(--border-subtle) !important;
                    color: var(--text-primary) !important;
                }
            `}</style>
        </nav>
    );
}
