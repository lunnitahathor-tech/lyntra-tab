"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
    CreditCard, ArrowLeft, Activity, ShieldCheck,
    Download, TrendingUp, Zap, Clock, Banknote, AlertTriangle
} from "lucide-react";
import { motion } from "framer-motion";
import {
    ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid,
    Tooltip, ResponsiveContainer
} from "recharts";
import { useToast } from "@/contexts/ToastContext";
import { Shell } from "@/shared/components/v2/Shell";
import { SectionHeader } from "@/shared/components/v2/SectionHeader";
import { KpiCard } from "@/shared/components/v2/KpiCard";
import { T } from "@/shared/components/v2/tokens";

// ── Data ─────────────────────────────────────────────────────────────────────
const debtData = [
    { period: "2024-Q1", value: 8.5 },
    { period: "2024-Q2", value: 8.2 },
    { period: "2024-Q3", value: 7.9 },
    { period: "2024-Q4", value: 7.5 },
    { period: "2025-Q1", value: 7.1 },
    { period: "2025-Q2", value: 6.8 },
];

const loanList = [
    { name: "Préstamo Sindicado v5", bank: "Santander", amount: "€4.2M", rate: "Euribor + 1.25%", maturity: "2028-12" },
    { name: "Línea de Crédito Operativa", bank: "BBVA", amount: "€1.5M", rate: "3.5% Fijo", maturity: "2025-06" },
    { name: "Project Finance Green", bank: "Deutsche B.", amount: "€2.8M", rate: "Euribor + 0.95%", maturity: "2030-03" },
];

const activityItems = [
    { label: "Covenant Net Deuda/EBITDA validado", time: "hace 1h", icon: ShieldCheck, color: T.green },
    { label: "Alerta vencimiento próximo", time: "hace 3h", icon: AlertTriangle, color: T.amber },
    { label: "Plan de amortización actualizado", time: "hace 6h", icon: TrendingUp, color: T.violet },
    { label: "Tipo de interés Euribor actualizado", time: "Hoy 08:00", icon: Zap, color: T.blue },
];

function ActivityRow({ item }: { item: any }) {
    const Icon = item.icon;
    return (
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 22, height: 22, borderRadius: 6, background: `color-mix(in srgb, ${item.color} 10%, transparent)`, border: `0.5px solid color-mix(in srgb, ${item.color} 20%, transparent)`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <Icon size={10} style={{ color: item.color }} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--foreground)", textTransform: "uppercase", letterSpacing: "0.04em", lineHeight: 1.2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.label}</div>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", marginTop: 1 }}>{item.time}</div>
            </div>
        </div>
    );
}

// ── Main Component ──────────────────────────────────────────────────────────

export default function DeudaHubPage() {
    const router = useRouter();
    const { toast } = useToast();

    return (
        <div style={{ minHeight: "100vh", padding: "24px 28px", display: "flex", flexDirection: "column", gap: 20 }}
             className="animate-in fade-in duration-500">

            {/* ── HERO ── */}
            <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                style={{
                    position: "relative", overflow: "hidden", borderRadius: 18,
                    background: "var(--bg-surface)", border: "0.5px solid var(--color-card-border)",
                    padding: "28px 36px", display: "flex", flexDirection: "column", gap: 16, boxShadow: "var(--card-shadow)",
                }}
            >
                <div style={{ position: "absolute", top: -60, right: "10%", width: 250, height: 250, borderRadius: "50%", background: "var(--violet-glow)", filter: "blur(80px)", pointerEvents: "none" }} />
                <div style={{ display: "flex", flexDirection: "column", gap: 8, position: "relative", zIndex: 1 }}>
                    <button onClick={() => router.push("/principal/analisis")} style={{ display: "flex", alignItems: "center", gap: 6, padding: "0", background: "none", border: "none", fontFamily: "var(--font-mono)", fontSize: 9, color: T.violet, textTransform: "uppercase", letterSpacing: "0.1em", cursor: "pointer", marginBottom: 4 }}>
                        <ArrowLeft size={11} /> Volver a Analítica
                    </button>
                    <h1 style={{ fontFamily: "var(--font-sans)", fontWeight: 700, fontSize: 28, color: "var(--foreground)", textTransform: "uppercase", letterSpacing: "0.04em", lineHeight: 1, margin: 0 }}>
                        ESTRATEGIA DE <span style={{ color: T.violet }}>DEUDA</span>
                    </h1>
                    <p style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-secondary)", letterSpacing: "0.04em", lineHeight: 1.7, textTransform: "uppercase", margin: 0 }}>
                        Monitorización de deuda · Matriz de coste financiero · Previsión de amortización. <span style={{ color: "var(--foreground)" }}>Motor V5 activo.</span>
                    </p>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 32, position: "relative", zIndex: 1, borderTop: "0.5px solid var(--border-subtle)", paddingTop: 16 }}>
                    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Deuda Viva Total</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: "var(--foreground)", letterSpacing: "-0.01em", lineHeight: 1 }}>€8.5M</div>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                            {activityItems.slice(0, 2).map((item, i) => <ActivityRow key={i} item={item} />)}
                        </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Covenants</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: T.green, letterSpacing: "-0.01em", textTransform: "uppercase", lineHeight: 1 }}>Conformes</div>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                            {activityItems.slice(2, 4).map((item, i) => <ActivityRow key={i} item={item} />)}
                        </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Próx. Vencimiento</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: T.amber, letterSpacing: "-0.01em", lineHeight: 1 }}>€1.24M</div>
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* ── KPI GRID ── */}
            <section style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
                <KpiCard label="Deuda Viva Total"   value="€8.5M"   sub="Gross Debt Consolidada" accent={T.violet} />
                <KpiCard label="Coste Financiero"   value="4.12%"   sub="WACD"                   accent={T.amber}  />
                <KpiCard label="Ratio Deuda/EBITDA" value="2.4x"    sub="Target < 3.5x"          accent={T.green}  />
                <KpiCard label="Próx. Vencimiento"  value="€1.24M"  sub="Junio '24 - Junio '25"  accent={T.red}    />
            </section>

            {/* ── MAIN CONTENT ── */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 16, alignItems: "start" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                    <Shell accent={T.violet}>
                        <SectionHeader label="Proyección de Desapalancamiento" icon={TrendingUp} color={T.violet} />
                        <div style={{ padding: "16px 16px 8px" }}>
                            <div style={{ height: 260 }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <ComposedChart data={debtData} margin={{ top: 15, right: 10, left: -20, bottom: 0 }}>
                                        <defs>
                                            <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="0%" stopColor={T.violet} stopOpacity={0.6}/>
                                                <stop offset="100%" stopColor={T.violet} stopOpacity={0.1}/>
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="2 4" vertical={false} stroke="rgba(255,255,255,0.04)" />
                                        <XAxis dataKey="period" axisLine={false} tickLine={false} tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 9 }} dy={8} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fill: "rgba(255,255,255,0.25)", fontSize: 9 }} tickFormatter={v => `€${v}M`} />
                                        <Tooltip contentStyle={{ background: "#0e0e1a", border: `0.5px solid rgba(124,92,252,0.2)`, borderRadius: 8, fontSize: 9 }} />
                                        <Bar dataKey="value" fill="url(#barGrad)" radius={[4,4,0,0]} barSize={40} />
                                        <Line type="monotone" dataKey="value" stroke={T.green} strokeWidth={1.5} strokeDasharray="4 4" dot={{ fill: T.green, r: 3, strokeWidth: 0 }} activeDot={{ r: 5 }} />
                                    </ComposedChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </Shell>

                    <Shell>
                        <SectionHeader label="Matriz de Financiación Activa" icon={Banknote} color="#38bdf8" />
                        <div style={{ padding: "0 0 4px" }}>
                            <table style={{ width: "100%", borderCollapse: "collapse" }}>
                                <thead>
                                    <tr style={{ borderBottom: "0.5px solid var(--border-subtle)" }}>
                                        {["Facilidad / Banco", "Tipo Interés", "Vencimiento", "Principal"].map(h => (
                                            <th key={h} style={{ padding: "8px 16px", fontFamily: "var(--font-mono)", fontSize: 8, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--text-muted)", fontWeight: 400, textAlign: h === "Principal" ? "right" : "left" }}>{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {loanList.map((loan, i) => (
                                        <tr key={loan.name} style={{ borderBottom: i < loanList.length - 1 ? "0.5px solid var(--border-subtle)" : "none" }} className="v2-table-row">
                                            <td style={{ padding: "10px 16px" }}>
                                                <div style={{ display: "flex", flexDirection: "column" }}>
                                                    <span style={{ fontFamily: "var(--font-sans)", fontSize: 12, fontWeight: 600, color: "var(--foreground)", textTransform: "uppercase" }}>{loan.name}</span>
                                                    <span style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", marginTop: 2, textTransform: "uppercase" }}>{loan.bank}</span>
                                                </div>
                                            </td>
                                            <td style={{ padding: "10px 16px" }}>
                                                <span style={{ padding: "2px 8px", borderRadius: 4, background: "rgba(124,92,252,0.1)", border: "0.5px solid rgba(124,92,252,0.2)", fontFamily: "var(--font-mono)", fontSize: 8, color: T.violet, letterSpacing: "0.08em", textTransform: "uppercase" }}>{loan.rate}</span>
                                            </td>
                                            <td style={{ padding: "10px 16px", fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--text-muted)" }}>{loan.maturity}</td>
                                            <td style={{ padding: "10px 16px", textAlign: "right", fontFamily: "var(--font-sans)", fontSize: 14, fontWeight: 700, color: "var(--foreground)" }}>{loan.amount}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </Shell>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                    <Shell accent={T.green}>
                        <SectionHeader label="Vigilancia de Covenants" icon={ShieldCheck} color={T.green} />
                        <div style={{ padding: "14px 16px 16px", display: "flex", flexDirection: "column", gap: 14 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                <div style={{ padding: "2px 6px", borderRadius: 4, background: "rgba(34,211,160,0.1)", border: "0.5px solid rgba(34,211,160,0.2)", fontFamily: "var(--font-mono)", fontSize: 8, color: T.green, letterSpacing: "0.1em", textTransform: "uppercase" }}>OK / SEGURO</div>
                                <span style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase" }}>V5.2</span>
                            </div>
                            {[
                                { label: "Neta Deuda / EBITDA", current: "2.4x", limit: "3.5x", pct: 68, color: T.green },
                                { label: "Cobertura de Intereses (ICR)", current: "5.2x", limit: "3.0x", pct: 85, color: T.violet },
                            ].map((cov, i) => (
                                <div key={i} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                        <span style={{ fontFamily: "var(--font-mono)", fontSize: 8, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--text-muted)" }}>{cov.label}</span>
                                        <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--foreground)" }}>{cov.current} <span style={{ color: "var(--text-muted)" }}>/ {cov.limit}</span></span>
                                    </div>
                                    <div style={{ height: 3, background: "var(--border-subtle)", borderRadius: 99, overflow: "hidden" }}>
                                        <div style={{ height: "100%", width: `${cov.pct}%`, background: cov.color }} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Shell>

                    <Shell accent={T.amber}>
                        <SectionHeader label="Sensibilidad a Tipos de Interés" icon={Zap} color={T.amber} />
                        <div style={{ padding: "14px 16px 16px", display: "flex", flexDirection: "column", gap: 10 }}>
                            <p style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.05em", lineHeight: 1.7 }}>
                                Una subida del <span style={{ color: "var(--foreground)", fontWeight: 700 }}>1%</span> en Euribor impactaría en <span style={{ color: T.red, fontWeight: 700 }}>€62k</span> en gasto financiero anual.
                            </p>
                            <span style={{ padding: "2px 8px", borderRadius: 4, background: "rgba(245,166,35,0.1)", border: "0.5px solid rgba(245,166,35,0.2)", fontFamily: "var(--font-mono)", fontSize: 8, color: T.amber, letterSpacing: "0.08em", textTransform: "uppercase", alignSelf: "flex-start" }}>Exposición Moderada</span>
                        </div>
                    </Shell>
                </div>
            </div>

            <style>{`
                .v2-table-row:hover td { background: rgba(255,255,255,0.02); }
            `}</style>
        </div>
    );
}
