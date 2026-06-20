"use client";

import React from "react";
import {
    Users, ArrowDownLeft, ArrowUpRight, History,
    AlertTriangle, TrendingUp, Activity, RefreshCcw,
    Bell, FileOutput, ArrowRight, Wallet, Target
} from "lucide-react";
import { T } from "@/shared/components/v2/tokens";
import { Shell } from "@/shared/components/v2/Shell";
import { SectionHeader } from "@/shared/components/v2/SectionHeader";

function StatBadge({ label, value, color }: { label: string; value: string; color: string }) {
    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 8, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--text-muted)" }}>{label}</span>
            <span style={{ fontFamily: "var(--font-sans)", fontSize: 16, fontWeight: 700, color, lineHeight: 1 }}>{value}</span>
        </div>
    );
}

interface HubViewProps {
    onTabChange: (tabId: string) => void;
}

export function HubView({ onTabChange }: HubViewProps) {
    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {/* ── GRID DE CAPITAL CIRCULANTE (Diseño Cuadrados Colores) ── */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}>
                
                {/* Clientes / A/R */}
                <Shell accent={T.green}>
                    <SectionHeader label="Gestión de Clientes" icon={Users} color={T.green} />
                    <div style={{ padding: "0 16px 18px", display: "flex", flexDirection: "column", gap: 12 }}>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                            <StatBadge label="Exposición Total" value="€4.2M" color="var(--foreground)" />
                            <StatBadge label="Ratio Mora" value="3.4%" color={T.green} />
                        </div>
                        <div style={{ height: "0.5px", background: "var(--border-subtle)", margin: "4px 0" }} />
                        <div style={{ padding: "14px", borderRadius: 10, background: `color-mix(in srgb, ${T.green} 5%, transparent)`, border: `0.5px solid color-mix(in srgb, ${T.green} 15%, transparent)`, display: "flex", flexDirection: "column", gap: 6 }}>
                            <span style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase" }}>Estado Cartera</span>
                            <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--foreground)" }}>842 Clientes activos con score positivo</span>
                        </div>
                        <button
                            onClick={() => onTabChange("clientes")}
                            style={{ padding: "7px 12px", borderRadius: 8, border: `0.5px solid color-mix(in srgb, ${T.green} 30%, transparent)`, background: `color-mix(in srgb, ${T.green} 8%, transparent)`, fontFamily: "var(--font-mono)", fontSize: 9, color: T.green, textTransform: "uppercase", cursor: "pointer" }}>
                            Ver Detalle A/R
                        </button>
                    </div>
                </Shell>

                {/* Proveedores / A/P */}
                <Shell accent={T.amber}>
                    <SectionHeader label="Gestión Proveedores" icon={Users} color={T.amber} />
                    <div style={{ padding: "0 16px 18px", display: "flex", flexDirection: "column", gap: 12 }}>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                            <StatBadge label="DPO Promedio" value="54d" color="var(--foreground)" />
                            <StatBadge label="Criticidad" value="Media" color={T.amber} />
                        </div>
                        <div style={{ height: "0.5px", background: "var(--border-subtle)", margin: "4px 0" }} />
                        <div style={{ padding: "14px", borderRadius: 10, background: `color-mix(in srgb, ${T.amber} 5%, transparent)`, border: `0.5px solid color-mix(in srgb, ${T.amber} 15%, transparent)`, display: "flex", flexDirection: "column", gap: 6 }}>
                            <span style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase" }}>Próximos Pagos</span>
                            <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--foreground)" }}>€1.1M programados para esta semana</span>
                        </div>
                        <button
                            onClick={() => onTabChange("proveedores")}
                            style={{ padding: "7px 12px", borderRadius: 8, border: `0.5px solid color-mix(in srgb, ${T.amber} 30%, transparent)`, background: `color-mix(in srgb, ${T.amber} 8%, transparent)`, fontFamily: "var(--font-mono)", fontSize: 9, color: T.amber, textTransform: "uppercase", cursor: "pointer" }}>
                            Ver Detalle A/P
                        </button>
                    </div>
                </Shell>

                {/* Ciclo de Caja */}
                <Shell accent={T.violet}>
                    <SectionHeader label="Ciclo de Caja (CCC)" icon={Activity} color={T.violet} />
                    <div style={{ padding: "0 16px 18px", display: "flex", flexDirection: "column", gap: 12 }}>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                            <StatBadge label="Ciclo Neto" value="24d" color="var(--foreground)" />
                            <StatBadge label="Eficiencia" value="88%" color={T.violet} />
                        </div>
                        <div style={{ height: "0.5px", background: "var(--border-subtle)", margin: "4px 0" }} />
                        <div style={{ padding: "14px", borderRadius: 10, background: `color-mix(in srgb, ${T.violet} 5%, transparent)`, border: `0.5px solid color-mix(in srgb, ${T.violet} 15%, transparent)`, display: "flex", flexDirection: "column", gap: 6 }}>
                            <span style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase" }}>Tendencia</span>
                            <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--foreground)" }}>Mejora de 2.1 días respecto al mes anterior</span>
                        </div>
                        <button
                            onClick={() => onTabChange("aging")}
                            style={{ padding: "7px 12px", borderRadius: 8, border: `0.5px solid color-mix(in srgb, ${T.violet} 30%, transparent)`, background: `color-mix(in srgb, ${T.violet} 8%, transparent)`, fontFamily: "var(--font-mono)", fontSize: 9, color: T.violet, textTransform: "uppercase", cursor: "pointer" }}>
                            Analizar Aging
                        </button>
                    </div>
                </Shell>
            </div>

            {/* ── SEGUNDA FILA ── */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}>
                {/* Cobros */}
                <Shell accent={T.green}>
                    <SectionHeader label="Seguimiento Cobros" icon={ArrowDownLeft} color={T.green} />
                    <div style={{ padding: "0 16px 18px", display: "flex", flexDirection: "column", gap: 12 }}>
                        <StatBadge label="Pendiente de Cobro" value="€2.4M" color="var(--foreground)" />
                        <button
                            onClick={() => onTabChange("cobros")}
                            style={{ padding: "7px 12px", borderRadius: 8, border: `0.5px solid color-mix(in srgb, ${T.green} 30%, transparent)`, background: `color-mix(in srgb, ${T.green} 8%, transparent)`, fontFamily: "var(--font-mono)", fontSize: 9, color: T.green, textTransform: "uppercase", cursor: "pointer" }}>
                            Gestionar Cobros
                        </button>
                    </div>
                </Shell>

                {/* Pagos */}
                <Shell accent={T.amber}>
                    <SectionHeader label="Control de Pagos" icon={ArrowUpRight} color={T.amber} />
                    <div style={{ padding: "0 16px 18px", display: "flex", flexDirection: "column", gap: 12 }}>
                        <StatBadge label="Pendiente de Pago" value="€1.8M" color="var(--foreground)" />
                        <button
                            onClick={() => onTabChange("pagos")}
                            style={{ padding: "7px 12px", borderRadius: 8, border: `0.5px solid color-mix(in srgb, ${T.amber} 30%, transparent)`, background: `color-mix(in srgb, ${T.amber} 8%, transparent)`, fontFamily: "var(--font-mono)", fontSize: 9, color: T.amber, textTransform: "uppercase", cursor: "pointer" }}>
                            Programar Pagos
                        </button>
                    </div>
                </Shell>

                {/* Incidencias */}
                <Shell accent={T.red}>
                    <SectionHeader label="Incidencias & Disputas" icon={AlertTriangle} color={T.red} />
                    <div style={{ padding: "0 16px 18px", display: "flex", flexDirection: "column", gap: 12 }}>
                        <StatBadge label="Disputas Abiertas" value="12" color={T.red} />
                        <button
                            onClick={() => onTabChange("incidencias")}
                            style={{ padding: "7px 12px", borderRadius: 8, border: `0.5px solid color-mix(in srgb, ${T.red} 30%, transparent)`, background: `color-mix(in srgb, ${T.red} 8%, transparent)`, fontFamily: "var(--font-mono)", fontSize: 9, color: T.red, textTransform: "uppercase", cursor: "pointer" }}>
                            Resolver Incidencias
                        </button>
                    </div>
                </Shell>
            </div>

            {/* ── ACTIVIDAD ── */}
            <Shell>
                <SectionHeader label="Actividad Operativa" icon={RefreshCcw} color={T.violet} />
                <div style={{ padding: "10px 20px 24px", display: "flex", flexDirection: "column", gap: 10 }}>
                    {[
                        { icon: RefreshCcw,   label: "Sincronización de Clientes OK",    time: "hace 5 min",  color: T.green  },
                        { icon: Bell,         label: "Factura vencida alta prioridad",    time: "hace 12 min", color: T.red    },
                        { icon: FileOutput,   label: "Aging Report generado",             time: "hace 45 min", color: "#38bdf8" },
                    ].map((item, i) => {
                        const Icon = item.icon;
                        return (
                            <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: i < 2 ? "0.5px solid var(--border-subtle)" : "none" }}>
                                <div style={{ width: 28, height: 28, borderRadius: 8, background: `color-mix(in srgb, ${item.color} 10%, transparent)`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                                    <Icon size={12} style={{ color: item.color }} />
                                </div>
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--foreground)", textTransform: "uppercase" }}>{item.label}</div>
                                    <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", marginTop: 2 }}>{item.time}</div>
                                </div>
                                <ArrowRight size={12} style={{ color: "var(--text-muted)", opacity: 0.3 }} />
                            </div>
                        );
                    })}
                </div>
            </Shell>
        </div>
    );
}
