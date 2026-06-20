"use client";

import React from "react";
import {
    BarChart3, ArrowUpRight, Activity, Landmark,
    CreditCard, AlertTriangle, FileText, Briefcase,
    FileSpreadsheet, ShieldCheck, RefreshCcw, Bell,
    ArrowRight, Wallet, TrendingUp, Cpu, PieChart
} from "lucide-react";
import { motion } from "framer-motion";
import { T } from "@/shared/components/v2/tokens";
import { Shell } from "@/shared/components/v2/Shell";
import { SectionHeader } from "@/shared/components/v2/SectionHeader";

type StatusType = "healthy" | "warning" | "alert" | "neutral";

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

            {/* ── CONSOLA ESTRATÉGICA (Cuadrados con Colores estilo Individual) ── */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}>

                {/* Cash Flow */}
                <Shell accent={T.green}>
                    <SectionHeader label="Cash Flow Predictivo" icon={BarChart3} color={T.green} />
                    <div style={{ padding: "0 16px 18px", display: "flex", flexDirection: "column", gap: 12 }}>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                            <StatBadge label="Proyección 30D" value="+€2.4M" color="var(--foreground)" />
                            <StatBadge label="Estado" value="Saludable" color={T.green} />
                        </div>
                        <div style={{ height: "0.5px", background: "var(--border-subtle)", margin: "4px 0" }} />
                        <div style={{ padding: "14px", borderRadius: 10, background: `linear-gradient(135deg, color-mix(in srgb, ${T.green} 10%, var(--color-card-bg)), var(--color-card-bg))`, border: `0.5px solid color-mix(in srgb, ${T.green} 20%, var(--color-card-border))`, display: "flex", flexDirection: "column", gap: 6 }}>
                            <span style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em" }}>Lyntra Brain Insights</span>
                            <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--foreground)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Variación positiva detectada en cobros Q2</span>
                        </div>
                        <button
                            onClick={() => onTabChange("cashflow")}
                            style={{ padding: "7px 12px", borderRadius: 8, border: `0.5px solid color-mix(in srgb, ${T.green} 30%, transparent)`, background: `color-mix(in srgb, ${T.green} 8%, transparent)`, fontFamily: "var(--font-mono)", fontSize: 9, color: T.green, textTransform: "uppercase", letterSpacing: "0.08em", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                            Ver Analítica <ArrowUpRight size={11} />
                        </button>
                    </div>
                </Shell>

                {/* Liquidez */}
                <Shell accent={T.violet}>
                    <SectionHeader label="Posición de Liquidez" icon={Wallet} color={T.violet} />
                    <div style={{ padding: "0 16px 18px", display: "flex", flexDirection: "column", gap: 12 }}>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                            <StatBadge label="Total Bancos" value="€14.2M" color="var(--foreground)" />
                            <StatBadge label="Disp. Inmediato" value="84%" color={T.violet} />
                        </div>
                        <div style={{ height: "0.5px", background: "var(--border-subtle)", margin: "4px 0" }} />
                        <div style={{ padding: "14px", borderRadius: 10, background: `linear-gradient(135deg, color-mix(in srgb, ${T.violet} 10%, var(--color-card-bg)), var(--color-card-bg))`, border: `0.5px solid color-mix(in srgb, ${T.violet} 20%, var(--color-card-border))`, display: "flex", flexDirection: "column", gap: 6 }}>
                            <span style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em" }}>Estado de Tesorería</span>
                            <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--foreground)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Consolidación global completada recientemente</span>
                        </div>
                        <button
                            onClick={() => onTabChange("liquidez")}
                            style={{ padding: "7px 12px", borderRadius: 8, border: `0.5px solid color-mix(in srgb, ${T.violet} 30%, transparent)`, background: `color-mix(in srgb, ${T.violet} 8%, transparent)`, fontFamily: "var(--font-mono)", fontSize: 9, color: T.violet, textTransform: "uppercase", letterSpacing: "0.08em", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                            Explorar Saldos <ArrowUpRight size={11} />
                        </button>
                    </div>
                </Shell>

                {/* Capital Circulante */}
                <Shell accent={T.amber}>
                    <SectionHeader label="Capital Circulante" icon={Briefcase} color={T.amber} />
                    <div style={{ padding: "0 16px 18px", display: "flex", flexDirection: "column", gap: 12 }}>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                            <StatBadge label="DSO Promedio" value="42d" color="var(--foreground)" />
                            <StatBadge label="DPO Promedio" value="54d" color={T.amber} />
                        </div>
                        <div style={{ height: "0.5px", background: "var(--border-subtle)", margin: "4px 0" }} />
                        <div style={{ padding: "14px", borderRadius: 10, background: `linear-gradient(135deg, color-mix(in srgb, ${T.amber} 10%, var(--color-card-bg)), var(--color-card-bg))`, border: `0.5px solid color-mix(in srgb, ${T.amber} 20%, var(--color-card-border))`, display: "flex", flexDirection: "column", gap: 6 }}>
                            <span style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em" }}>Optimización WC</span>
                            <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--foreground)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Oportunidad detectada en pronto pago proveedores</span>
                        </div>
                        <button
                            onClick={() => onTabChange("capital-circulante")}
                            style={{ padding: "7px 12px", borderRadius: 8, border: `0.5px solid color-mix(in srgb, ${T.amber} 30%, transparent)`, background: `color-mix(in srgb, ${T.amber} 8%, transparent)`, fontFamily: "var(--font-mono)", fontSize: 9, color: T.amber, textTransform: "uppercase", letterSpacing: "0.08em", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                            Control Ciclo <ArrowUpRight size={11} />
                        </button>
                    </div>
                </Shell>
            </div>

            {/* ── FILA INFERIOR ── */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}>
                {/* Deuda Viva */}
                <Shell accent={T.red}>
                    <SectionHeader label="Riesgos & Deuda" icon={AlertTriangle} color={T.red} />
                    <div style={{ padding: "0 16px 18px", display: "flex", flexDirection: "column", gap: 12 }}>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                            <StatBadge label="Deuda Total" value="€8.5M" color="var(--foreground)" />
                            <StatBadge label="Covenants" value="OK" color={T.green} />
                        </div>
                        <button
                            onClick={() => onTabChange("deuda")}
                            style={{ padding: "7px 12px", borderRadius: 8, border: `0.5px solid color-mix(in srgb, ${T.red} 30%, transparent)`, background: `color-mix(in srgb, ${T.red} 8%, transparent)`, fontFamily: "var(--font-mono)", fontSize: 9, color: T.red, textTransform: "uppercase", letterSpacing: "0.08em", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                            Gestión Deuda <ArrowUpRight size={11} />
                        </button>
                    </div>
                </Shell>

                {/* Reporting */}
                <Shell accent="#38bdf8">
                    <SectionHeader label="Reporting Ejecutivo" icon={FileText} color="#38bdf8" />
                    <div style={{ padding: "0 16px 18px", display: "flex", flexDirection: "column", gap: 12 }}>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                            <StatBadge label="Reportes Mes" value="12" color="var(--foreground)" />
                            <StatBadge label="Estado" value="Listo" color={T.green} />
                        </div>
                        <button
                            onClick={() => onTabChange("reporting")}
                            style={{ padding: "7px 12px", borderRadius: 8, border: `0.5px solid color-mix(in srgb, #38bdf8 30%, transparent)`, background: `color-mix(in srgb, #38bdf8 8%, transparent)`, fontFamily: "var(--font-mono)", fontSize: 9, color: "#38bdf8", textTransform: "uppercase", letterSpacing: "0.08em", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                            Ver Reportes <ArrowUpRight size={11} />
                        </button>
                    </div>
                </Shell>

                {/* Riesgo */}
                <Shell accent="#f43f5e">
                    <SectionHeader label="Análisis de Riesgo" icon={ShieldCheck} color="#f43f5e" />
                    <div style={{ padding: "0 16px 18px", display: "flex", flexDirection: "column", gap: 12 }}>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                            <StatBadge label="Exposición FX" value="Alta" color="#f43f5e" />
                            <StatBadge label="Score" value="Bajo" color={T.green} />
                        </div>
                        <button
                            onClick={() => onTabChange("riesgo")}
                            style={{ padding: "7px 12px", borderRadius: 8, border: `0.5px solid color-mix(in srgb, #f43f5e 30%, transparent)`, background: `color-mix(in srgb, #f43f5e 8%, transparent)`, fontFamily: "var(--font-mono)", fontSize: 9, color: "#f43f5e", textTransform: "uppercase", letterSpacing: "0.08em", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                            Analizar Riesgo <ArrowUpRight size={11} />
                        </button>
                    </div>
                </Shell>
            </div>

            {/* ── RECENT ACTIVITY (Estilo Individual) ── */}
            <Shell>
                <SectionHeader label="Actividad Estratégica" icon={Activity} color={T.violet} />
                <div style={{ padding: "10px 20px 24px", display: "flex", flexDirection: "column", gap: 10 }}>
                    {[
                        { icon: RefreshCcw,   label: "Sincronización completada con motor SAP",        time: "hace 2 min",  color: T.green  },
                        { icon: Bell,         label: "Alerta DSO detectada en filial ECOSTREAM",     time: "hace 8 min",  color: T.amber  },
                        { icon: ShieldCheck,  label: "Ratios de covenants validados para préstamo ICO", time: "hace 1h",     color: T.green  },
                    ].map((item, i) => {
                        const Icon = item.icon;
                        return (
                            <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: i < 2 ? "0.5px solid var(--border-subtle)" : "none" }}>
                                <div style={{ width: 28, height: 28, borderRadius: 8, background: `color-mix(in srgb, ${item.color} 10%, transparent)`, border: `0.5px solid color-mix(in srgb, ${item.color} 20%, transparent)`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                                    <Icon size={12} style={{ color: item.color }} />
                                </div>
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--foreground)", textTransform: "uppercase", letterSpacing: "0.04em" }}>{item.label}</div>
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
