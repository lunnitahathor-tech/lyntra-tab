"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
    Landmark, ArrowLeft, Activity, Lock, Layers,
    Download, RefreshCcw, TrendingUp, Globe
} from "lucide-react";
import { motion } from "framer-motion";
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid,
    Tooltip, ResponsiveContainer
} from "recharts";
import { useToast } from "@/contexts/ToastContext";
import { Shell } from "@/shared/components/v2/Shell";
import { SectionHeader } from "@/shared/components/v2/SectionHeader";
import { KpiCard } from "@/shared/components/v2/KpiCard";
import { T } from "@/shared/components/v2/tokens";

// ── Data ─────────────────────────────────────────────────────────────────────
const currencies = [
    { cur: "EUR", raw: 72, amt: "€10.2M", opacity: 1.0 },
    { cur: "USD", raw: 18, amt: "€2.56M", opacity: 0.70 },
    { cur: "BRL", raw: 6,  amt: "€0.85M", opacity: 0.45 },
    { cur: "CNY", raw: 4,  amt: "€0.57M", opacity: 0.28 },
];
const maxVal = Math.max(...currencies.map(c => c.raw));

const positionData = [
    { name: "Lun", position: 12.4 },
    { name: "Mar", position: 13.1 },
    { name: "Mié", position: 12.8 },
    { name: "Jue", position: 14.2 },
    { name: "Vie", position: 13.9 },
    { name: "Sáb", position: 14.0 },
    { name: "Dom", position: 14.2 },
];

const bankDistribution = [
    { name: "Santander España", balance: "€4.2M", percentage: 32 },
    { name: "BBVA Global",      balance: "€3.8M", percentage: 28 },
    { name: "Citi NY",          balance: "€2.5M", percentage: 18 },
    { name: "HSBC London",      balance: "€1.2M", percentage: 12 },
    { name: "Deutsche Bank",    balance: "€0.8M", percentage: 10 },
];
const maxBank = Math.max(...bankDistribution.map(b => b.percentage));

const activityItems = [
    { label: "Sincronización bancaria completada", time: "hace 3 min", icon: RefreshCcw, color: T.green },
    { label: "Alerta de Trapped Cash detectada", time: "hace 45 min", icon: Lock, color: T.red },
    { label: "Posición multidivisa actualizada", time: "hace 2h", icon: Globe, color: T.violet },
    { label: "Informe de liquidez exportado", time: "hace 5h", icon: Download, color: T.amber },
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

export default function LiquidezHubPage() {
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
                        POSICIÓN DE <span style={{ color: T.green }}>LIQUIDEZ</span>
                    </h1>
                    <p style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-secondary)", letterSpacing: "0.04em", lineHeight: 1.7, textTransform: "uppercase", margin: 0 }}>
                        Visibilidad de caja en tiempo real · Análisis de Trapped Cash · Consolidación multibancaria. <span style={{ color: "var(--foreground)" }}>Motor V5 activo.</span>
                    </p>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 32, position: "relative", zIndex: 1, borderTop: "0.5px solid var(--border-subtle)", paddingTop: 16 }}>
                    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Liquidez Total</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: "var(--foreground)", letterSpacing: "-0.01em", lineHeight: 1 }}>€14.2M</div>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                            {activityItems.slice(0, 2).map((item, i) => <ActivityRow key={i} item={item} />)}
                        </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Estado de Caja</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: T.green, letterSpacing: "-0.01em", textTransform: "uppercase", lineHeight: 1 }}>Positivo</div>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                            {activityItems.slice(2, 4).map((item, i) => <ActivityRow key={i} item={item} />)}
                        </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Trapped Cash</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: T.red, letterSpacing: "-0.01em", lineHeight: 1 }}>€1.49M</div>
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* ── KPI GRID ── */}
            <section style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
                <KpiCard label="Liquidez Total"   value="€14.2M"   sub="Consolidado Global"  accent={T.violet} />
                <KpiCard label="Caja Disponible"  value="€11.3M"   sub="Libre disposición"   accent={T.green}  />
                <KpiCard label="Restringido"       value="€1.45M"   sub="En Pignoración"      accent={T.amber}  />
                <KpiCard label="Trapped Cash"      value="€1.49M"   sub="China / Brasil"      accent={T.red}    />
            </section>

            {/* ── MAIN CONTENT ── */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 16, alignItems: "start" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                    <Shell accent={T.violet}>
                        <SectionHeader label="Evolución de Caja · L7D" icon={TrendingUp} color={T.violet} />
                        <div style={{ padding: "16px 16px 8px" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                                <RefreshCcw size={10} style={{ color: T.green }} />
                                <span style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em" }}>Sincronización en Tiempo Real</span>
                            </div>
                            <div style={{ height: 220 }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={positionData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                                        <defs>
                                            <linearGradient id="liqGrad" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%"  stopColor={T.violet} stopOpacity={0.18} />
                                                <stop offset="95%" stopColor={T.violet} stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="2 4" vertical={false} stroke="rgba(255,255,255,0.04)" />
                                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 9 }} dy={8} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fill: "rgba(255,255,255,0.25)", fontSize: 9 }} tickFormatter={v => `€${v}M`} />
                                        <Tooltip contentStyle={{ background: "#0e0e1a", border: "0.5px solid rgba(124,92,252,0.2)", borderRadius: 8, fontSize: 9 }} />
                                        <Area type="monotone" dataKey="position" stroke={T.violet} fill="url(#liqGrad)" strokeWidth={2} dot={{ fill: T.violet, r: 2 }} activeDot={{ r: 4 }} />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </Shell>

                    <Shell>
                        <SectionHeader label="Distribución Bancaria" icon={Globe} color="#38bdf8" />
                        <div style={{ padding: "0 0 4px" }}>
                            <table style={{ width: "100%", borderCollapse: "collapse" }}>
                                <thead>
                                    <tr style={{ borderBottom: "0.5px solid var(--border-subtle)" }}>
                                        {["Entidad Bancaria", "Composición", "Saldo"].map(h => (
                                            <th key={h} style={{ padding: "8px 16px", fontFamily: "var(--font-mono)", fontSize: 8, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--text-muted)", fontWeight: 400, textAlign: h === "Saldo" ? "right" : "left" }}>{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {bankDistribution.map((bank, i) => (
                                        <tr key={bank.name} style={{ borderBottom: i < bankDistribution.length - 1 ? "0.5px solid var(--border-subtle)" : "none" }} className="v2-table-row">
                                            <td style={{ padding: "10px 16px" }}>
                                                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                                    <span style={{ width: 5, height: 5, borderRadius: "50%", background: T.violet, opacity: 0.4 + (bank.percentage / maxBank) * 0.6, flexShrink: 0 }} />
                                                    <span style={{ fontFamily: "var(--font-sans)", fontSize: 12, fontWeight: 600, color: "var(--foreground)", textTransform: "uppercase" }}>{bank.name}</span>
                                                </div>
                                            </td>
                                            <td style={{ padding: "10px 16px" }}>
                                                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                                    <div style={{ height: 3, width: 120, background: "var(--border-subtle)", borderRadius: 99, overflow: "hidden" }}>
                                                        <motion.div initial={{ width: 0 }} animate={{ width: `${(bank.percentage / maxBank) * 100}%` }} transition={{ duration: 0.6, delay: i * 0.05 }} style={{ height: "100%", background: T.violet, borderRadius: 99, opacity: 0.4 + (bank.percentage / maxBank) * 0.6 }} />
                                                    </div>
                                                    <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--text-muted)" }}>{bank.percentage}%</span>
                                                </div>
                                            </td>
                                            <td style={{ padding: "10px 16px", textAlign: "right", fontFamily: "var(--font-sans)", fontSize: 14, fontWeight: 700, color: "var(--foreground)" }}>{bank.balance}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </Shell>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                    <Shell accent={T.red}>
                        <SectionHeader label="Inteligencia de Trapped Cash" icon={Lock} color={T.red} />
                        <div style={{ padding: "14px 16px 16px", display: "flex", flexDirection: "column", gap: 10 }}>
                            <p style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.05em", lineHeight: 1.7 }}>
                                Incremento de <span style={{ color: "var(--foreground)", fontWeight: 700 }}>€240K</span> en cajas bloqueadas (China/Brasil) que requieren protocolo de repatriación.
                            </p>
                            <button onClick={() => router.push("/principal/analisis/reporting")} style={{ padding: "6px 12px", borderRadius: 7, border: `0.5px solid rgba(255,77,106,0.25)`, background: "rgba(255,77,106,0.06)", fontFamily: "var(--font-mono)", fontSize: 9, color: T.red, textTransform: "uppercase", letterSpacing: "0.08em", cursor: "pointer", transition: "background 150ms", width: "100%" }}>
                                Iniciar Repatriación ↗
                            </button>
                        </div>
                    </Shell>

                    <Shell>
                        <SectionHeader label="Exposición Multidivisa" icon={Layers} color={T.violet} />
                        <div style={{ padding: "14px 16px 16px", display: "flex", flexDirection: "column", gap: 10 }}>
                            {currencies.map((item, i) => {
                                const barPct = Math.max(4, (item.raw / maxVal) * 100);
                                const barColor = `rgba(124,92,252,${item.opacity})`;
                                return (
                                    <div key={item.cur} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                        <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, fontWeight: 600, color: "var(--text-muted)", letterSpacing: "0.08em", width: 28, flexShrink: 0 }}>{item.cur}</span>
                                        <div style={{ flex: 1, height: 4, background: "var(--border-subtle)", borderRadius: 99, overflow: "hidden" }}>
                                            <motion.div initial={{ width: 0 }} animate={{ width: `${barPct}%` }} transition={{ duration: 0.6, delay: i * 0.06 }} style={{ height: "100%", background: barColor, borderRadius: 99 }} />
                                        </div>
                                        <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--text-secondary)", width: 54, textAlign: "right", flexShrink: 0 }}>{item.amt}</span>
                                        <span style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", width: 28, textAlign: "right", flexShrink: 0 }}>{item.raw}%</span>
                                    </div>
                                );
                            })}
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
