"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
    BarChart3, PieChart, ArrowRight, Zap, ShieldCheck,
    ArrowUpRight, Globe, Activity, Landmark, Target,
    CreditCard, AlertTriangle, FileText, Sparkles, Briefcase,
    FileSpreadsheet, CheckCircle2, Clock, RefreshCcw, FileOutput, Bell
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

import { T } from "@/shared/components/v2/tokens";

type StatusType = "healthy" | "warning" | "alert" | "neutral";

type AnalisisModule = {
    titulo: string;
    desc: string;
    icon: any;
    href: string;
    accentColor: string;
    metrica: string;
    status: StatusType;
    isCrossLink?: boolean;
};

const STATUS_COLOR: Record<StatusType, string> = {
    healthy: T.green,
    warning: T.amber,
    alert:   T.red,
    neutral: T.violet,
};

const modulos: AnalisisModule[] = [
    {
        titulo: "Cash Flow",
        desc: "Proyección predictiva de liquidez a 30/90 días.",
        icon: BarChart3,
        href: "/principal/analisis/cashflow",
        accentColor: T.green, // Verde para Cash Flow
        metrica: "+12.4% Est.",
        status: "healthy",
    },
    {
        titulo: "Liquidez",
        desc: "Visión consolidada de bancos, disponible y trapped cash.",
        icon: Landmark,
        href: "/principal/analisis/liquidez",
        accentColor: "#0ea5e9", // Cyan para variedad
        metrica: "€14.2M Disp.",
        status: "healthy",
    },
    {
        titulo: "Capital Circulante",
        desc: "Control de DSO, DPO y Ciclo de Conversión de Caja.",
        icon: Briefcase,
        href: "/principal/analisis/capital-circulante",
        accentColor: T.amber,
        metrica: "42 Días CCC",
        status: "warning",
    },
    {
        titulo: "Deuda Viva",
        desc: "Calendario de amortización y coste financiero real.",
        icon: CreditCard,
        href: "/principal/analisis/deuda",
        accentColor: T.violet,
        metrica: "€8.5M Vivo",
        status: "neutral",
    },
    {
        titulo: "Riesgo",
        desc: "Exposición FX, alertas de concentración y sensibilidad.",
        icon: AlertTriangle,
        href: "/principal/analisis/riesgo",
        accentColor: T.red, // Rojo para Riesgo
        metrica: "Riesgo Bajo",
        status: "alert",
    },
    {
        titulo: "Reporting",
        desc: "Generación de informes ejecutivos y PDF consolidados.",
        icon: FileText,
        href: "/principal/analisis/reporting",
        accentColor: "#c448fa", // Púrpura para variedad
        metrica: "Audit Ready",
        status: "healthy",
    },
    {
        titulo: "Presupuestos",
        desc: "Analítica transversal de ejecución, Opex y Capex.",
        icon: FileSpreadsheet,
        href: "/presupuestos/analitica",
        accentColor: "#f43f5e", // Rosa fuerte para variedad
        metrica: "Cross-link",
        status: "neutral",
        isCrossLink: true,
    },
    {
        titulo: "Empresa (Individual)",
        desc: "Vista ejecutiva individual de una entidad activa.",
        icon: Activity,
        href: "/principal/individual",
        accentColor: "#6366f1", // Indigo para variedad
        metrica: "Entidad activa",
        status: "neutral",
    },
];

// ── Activity feed items ──────────────────────────────────────────────────────
const activityItems = [
    { icon: RefreshCcw,   label: "Sincronización completada",        time: "hace 2 min",  color: T.green  },
    { icon: Bell,         label: "Alerta DSO detectada en ECOSTREAM", time: "hace 8 min",  color: T.amber  },
    { icon: FileOutput,   label: "Informe mensual exportado",         time: "hace 23 min", color: "#38bdf8" },
    { icon: CheckCircle2, label: "Ratios de covenants validados",     time: "hace 1h",     color: T.green  },
    { icon: Clock,        label: "3 pagos vencen esta semana",        time: "pendiente",   color: T.red    },
];

// ── Module Card ──────────────────────────────────────────────────────────────
function ModuleCard({ item, index }: { item: AnalisisModule; index: number }) {
    const statusColor = STATUS_COLOR[item.status];
    const Icon = item.icon;
    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.04, duration: 0.3 }}
            onClick={() => window.location.href = item.href}
            style={{
                position: "relative",
                background: `linear-gradient(135deg, color-mix(in srgb, ${item.accentColor} 12%, var(--color-card-bg)) 0%, color-mix(in srgb, var(--violet) 4%, var(--color-card-bg)) 100%)`,
                backdropFilter: "blur(8px)",
                borderTop: "0.5px solid color-mix(in srgb, var(--violet), transparent 40%)",
                borderRight: "0.5px solid color-mix(in srgb, var(--violet), transparent 40%)",
                borderBottom: "0.5px solid color-mix(in srgb, var(--violet), transparent 40%)",
                borderLeft: `3px solid ${item.accentColor}`,
                boxShadow: "var(--card-shadow)",
                borderRadius: 14,
                padding: "18px 18px 16px",
                cursor: "pointer",
                display: "flex",
                flexDirection: "column",
                gap: 12,
                transition: "all 200ms ease",
                overflow: "hidden",
            }}
            className="module-card-v2"
            data-status={item.status}
        >

            {/* Header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div style={{ width: 34, height: 34, borderRadius: 9, background: `${item.accentColor}12`, border: `0.5px solid ${item.accentColor}25`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <Icon size={16} style={{ color: item.accentColor }} />
                </div>
                {item.isCrossLink && (
                    <span style={{ padding: "1px 6px", borderRadius: 4, background: "color-mix(in srgb, var(--violet) 12%, transparent)", border: "0.5px solid color-mix(in srgb, var(--violet) 20%, transparent)", fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--violet)", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                        Cross
                    </span>
                )}
            </div>

            {/* Title */}
            <div>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 13, color: "var(--foreground)", textTransform: "uppercase", letterSpacing: "0.02em", lineHeight: 1.2 }}>{item.titulo}</h3>
                    <ArrowUpRight size={13} style={{ color: "var(--text-muted)", flexShrink: 0, transition: "color 150ms" }} className="card-arrow" />
                </div>
                <p style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.04em", lineHeight: 1.5, marginTop: 4 }}>{item.desc}</p>
            </div>

            {/* Metric */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, padding: "2px 8px", borderRadius: 4, background: "var(--bg-surface2)", border: "0.5px solid var(--border-normal)", color: "var(--foreground)", letterSpacing: "0.06em", textTransform: "uppercase" }}>
                    {item.metrica}
                </span>
                <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                    <span style={{ 
                        width: 6, height: 6, borderRadius: "50%", 
                        background: statusColor, flexShrink: 0,
                        boxShadow: `0 0 8px ${statusColor}`,
                    }} />
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, fontWeight: 600, color: statusColor, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                        {item.status === "healthy" ? "OK" : item.status === "warning" ? "Atención" : item.status === "alert" ? "Riesgo" : "Info"}
                    </span>
                </div>
            </div>
        </motion.div>
    );
}

// ── Activity Row (Compact) ───────────────────────────────────────────────────
function ActivityRow({ item }: { item: any }) {
    const Icon = item.icon;
    return (
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ 
                width: 22, height: 22, borderRadius: 6, 
                background: `color-mix(in srgb, ${item.color} 10%, transparent)`, 
                border: `0.5px solid color-mix(in srgb, ${item.color} 20%, transparent)`, 
                display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 
            }}>
                <Icon size={10} style={{ color: item.color }} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ 
                    fontFamily: "var(--font-mono)", fontSize: 9, 
                    color: "var(--foreground)", textTransform: "uppercase", 
                    letterSpacing: "0.04em", lineHeight: 1.2, 
                    overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" 
                }}>
                    {item.label}
                </div>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", marginTop: 1 }}>{item.time}</div>
            </div>
        </div>
    );
}

// ── Main component ───────────────────────────────────────────────────────────
export default function AnalisisHubPage() {
    return (
        <div style={{ minHeight: "100vh", padding: "24px 28px", display: "flex", flexDirection: "column", gap: 20 }}
             className="animate-in fade-in duration-500">

            {/* ── HERO ── */}
            <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                style={{
                    position: "relative",
                    overflow: "hidden",
                    borderRadius: 18,
                    background: "linear-gradient(135deg, color-mix(in srgb, var(--violet), transparent 82%) 0%, color-mix(in srgb, var(--sidebar), transparent 88%) 100%)",
                    backdropFilter: "blur(12px)",
                    border: "0.5px solid color-mix(in srgb, var(--violet), var(--color-card-border) 40%)",
                    padding: "28px 36px",
                    display: "flex",
                    flexDirection: "column",
                    gap: 16,
                }}
            >
                {/* BG decoration */}
                <div style={{ position: "absolute", top: -60, right: "10%", width: 250, height: 250, borderRadius: "50%", background: "var(--violet-glow)", filter: "blur(80px)", pointerEvents: "none" }} />

                {/* HEADER ROW */}
                <div style={{ display: "flex", flexDirection: "column", gap: 8, position: "relative", zIndex: 1 }}>
                    <h1 style={{ 
                        fontFamily: "var(--font-sans)", 
                        fontWeight: 700, 
                        fontSize: 28, 
                        color: "var(--foreground)", 
                        textTransform: "uppercase", 
                        letterSpacing: "0.04em", 
                        lineHeight: 1, 
                        margin: 0,
                    }}>
                        CONSOLA <span style={{ color: T.violet }}>ESTRATÉGICA</span>
                    </h1>
                    <p style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-secondary)", letterSpacing: "0.04em", lineHeight: 1.7, textTransform: "uppercase", margin: 0 }}>
                        Consolidación proyectiva de estados financieros y operativos. <span style={{ color: "var(--foreground)" }}>Motor Lyntra V5 activo.</span>
                    </p>
                </div>

                {/* DASHBOARD GRID (3 Columns) */}
                <div style={{ 
                    display: "grid", 
                    gridTemplateColumns: "repeat(3, 1fr)", 
                    gap: 32, 
                    position: "relative", 
                    zIndex: 1,
                    borderTop: "0.5px solid var(--border-subtle)",
                    paddingTop: 16,
                }}>
                    {/* STATS + ACTIVITIES COL 1 */}
                    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Confianza IA</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: "var(--foreground)", letterSpacing: "-0.01em", lineHeight: 1 }}>99.8%</div>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                            {activityItems.slice(0, 2).map((item, i) => (
                                <ActivityRow key={i} item={item} />
                            ))}
                        </div>
                    </div>

                    {/* STATS + ACTIVITIES COL 2 */}
                    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Estado del Sistema</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: T.green, letterSpacing: "-0.01em", textTransform: "uppercase", lineHeight: 1 }}>Operativo</div>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                            {activityItems.slice(2, 4).map((item, i) => (
                                <ActivityRow key={i} item={item} />
                            ))}
                        </div>
                    </div>

                    {/* STATS + ACTIVITIES COL 3 */}
                    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Módulos activos</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: "var(--foreground)", letterSpacing: "-0.01em", lineHeight: 1 }}>8</div>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                            {activityItems.slice(4, 6).map((item, i) => (
                                <ActivityRow key={i} item={item} />
                            ))}
                            {/* Empty space filler to maintain structure if needed */}
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* ── MODULE GRID — 4×2 ── */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
                {modulos.map((item, i) => <ModuleCard key={item.titulo} item={item} index={i} />)}
            </div>

            {/* ── FOOTER ── */}
            <div style={{
                position: "relative",
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "16px 22px",
                background: "var(--color-card-bg)",
                border: "0.5px solid var(--color-card-border)",
                boxShadow: "var(--card-shadow)",
                borderRadius: 12,
                overflow: "hidden",
            }}>
                {/* Semantic left bar */}
                <div style={{
                    position: "absolute", top: 0, left: 0, bottom: 0, width: 3,
                    background: T.violet,
                }} />

                <div style={{ display: "flex", alignItems: "center", gap: 12, position: "relative", zIndex: 1 }}>
                    <div style={{ width: 36, height: 36, borderRadius: 10, background: "rgba(124, 92, 252, 0.1)", border: "0.5px solid rgba(124, 92, 252, 0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <ShieldCheck size={16} style={{ color: T.violet }} />
                    </div>
                    <div>
                        <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, textTransform: "uppercase", letterSpacing: "0.12em", color: "var(--foreground)" }}>Garantía de Auditoría e Integridad</div>
                        <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", marginTop: 2 }}>Logs transaccionales verificados · Lyntra Matrix v5.2 operativo</div>
                    </div>
                </div>
                <button
                    onClick={() => window.location.href = "/principal/analisis/reporting"}
                    style={{
                        padding: "7px 16px", borderRadius: 7, cursor: "pointer",
                        border: "0.5px solid var(--border-normal)",
                        background: "var(--bg-surface2)",
                        fontFamily: "var(--font-mono)", fontSize: 9, textTransform: "uppercase",
                        letterSpacing: "0.1em", color: "var(--foreground)",
                        transition: "all 150ms ease",
                        position: "relative", zIndex: 1,
                    }}
                    className="footer-btn-v2"
                >
                    Generador de Informes Consolidados →
                </button>
            </div>

            <style>{`
                .module-card-v2:hover { border-color: var(--border-strong) !important; transform: translateY(-1px); }
                .module-card-v2:hover .card-arrow { color: var(--text-secondary) !important; }
                .footer-btn-v2:hover { background: var(--border-normal) !important; color: var(--text-primary) !important; }
            `}</style>
        </div>
    );
}
