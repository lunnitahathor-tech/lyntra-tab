 "use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Activity, ArrowLeft, ShieldAlert, Target, Zap } from "lucide-react";
import { useRiskAnalysis } from "@/hooks/useTreasury";
import { useCompany } from "@/contexts/CompanyContext";
import { useToast } from "@/contexts/ToastContext";
import { T } from "@/shared/components/v2/tokens";
import { Shell } from "@/shared/components/v2/Shell";
import { SectionHeader } from "@/shared/components/v2/SectionHeader";

// ── Components ───────────────────────────────────────────────────────────────

function ActivityRow({ item }: { item: any }) {
    const Icon = item.icon || Activity;
    const color = item.color || T.violet;
    return (
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 22, height: 22, borderRadius: 6, background: `color-mix(in srgb, ${color} 10%, transparent)`, border: `0.5px solid color-mix(in srgb, ${color} 20%, transparent)`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <Icon size={10} style={{ color }} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--foreground)", textTransform: "uppercase", letterSpacing: "0.04em", lineHeight: 1.2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.label}</div>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", marginTop: 1 }}>{item.time}</div>
            </div>
        </div>
    );
}

function RiskCard({ label, value, trend, color }: any) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
                background: `linear-gradient(135deg, color-mix(in srgb, ${color} 12%, var(--bg-card)) 0%, color-mix(in srgb, var(--violet) 4%, var(--bg-card)) 100%)`,
                backdropFilter: "blur(8px)",
                borderTop: "0.5px solid color-mix(in srgb, var(--violet), transparent 40%)",
                borderRight: "0.5px solid color-mix(in srgb, var(--violet), transparent 40%)",
                borderBottom: "0.5px solid color-mix(in srgb, var(--violet), transparent 40%)",
                borderLeft: `3px solid ${color}`,
                boxShadow: "var(--card-shadow)",
                borderRadius: 14,
                padding: "18px",
                display: "flex",
                flexDirection: "column",
                gap: 12,
            }}
        >
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em" }}>{label}</div>
            <div style={{ fontFamily: "var(--font-display, 'Syne', sans-serif)", fontSize: 20, fontWeight: 700, color: "var(--foreground)", letterSpacing: "-0.01em", lineHeight: 1 }}>{value}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: color, boxShadow: `0 0 8px ${color}` }} />
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color, textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700 }}>{trend}</span>
            </div>
        </motion.div>
    );
}

// ── Main Component ──────────────────────────────────────────────────────────

export default function RiesgoHubPage() {
    const router = useRouter();
    const { toast } = useToast();
    const { activeCompanyId } = useCompany();
    const { data: riskData, isLoading } = useRiskAnalysis(activeCompanyId);

    if (isLoading) {
        return <div className="min-h-screen bg-transparent p-12 flex items-center justify-center text-[10px] font-mono animate-pulse uppercase tracking-[0.2em] text-[#C448FA]">Sincronizando Motor de Riesgo V5.2...</div>
    }

    const summary = riskData?.summary || {
        var95: { display_value: "€0", status: "N/A" },
        fx_exposure: { display_value: "€0", status: "N/A" },
        concentration: { display_value: "0%", status: "N/A" },
        rating: { value: "NR", status: "Loading" }
    };

    const radar = riskData?.radar || [];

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
                <div style={{ position: "absolute", top: -60, right: "10%", width: 250, height: 250, borderRadius: "50%", background: "var(--violet-glow)", filter: "blur(80px)", pointerEvents: "none" }} />
                <div style={{ display: "flex", flexDirection: "column", gap: 8, position: "relative", zIndex: 1 }}>
                    <button onClick={() => router.push("/principal/analisis")} style={{ display: "flex", alignItems: "center", gap: 8, padding: "0", background: "none", border: "none", fontFamily: "var(--font-mono)", fontSize: 9, color: T.violet, textTransform: "uppercase", letterSpacing: "0.1em", cursor: "pointer", marginBottom: 4 }}>
                        <ArrowLeft size={11} /> Volver a Analítica
                    </button>
                    <h1 style={{ fontFamily: "var(--font-display, 'Syne', sans-serif)", fontWeight: 700, fontSize: 28, color: "var(--foreground)", textTransform: "uppercase", letterSpacing: "0.04em", lineHeight: 1, margin: 0 }}>
                        GESTIÓN DE <span style={{ color: T.red }}>RIESGO</span>
                    </h1>
                    <p style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-secondary)", letterSpacing: "0.04em", lineHeight: 1.7, textTransform: "uppercase", margin: 0 }}>
                        Exposición FX · Análisis de Valor en Riesgo (VaR) · Concentración de Contrapartidas. <span style={{ color: "var(--foreground)" }}>Motor V5.2 activo.</span>
                    </p>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 32, position: "relative", zIndex: 1, borderTop: "0.5px solid var(--border-subtle)", paddingTop: 16 }}>
                    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>VaR 95% (Simulado)</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: T.red, letterSpacing: "-0.01em", lineHeight: 1 }}>{summary.var95.display_value}</div>
                        </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Rating Interno</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: T.green, letterSpacing: "-0.01em", textTransform: "uppercase", lineHeight: 1 }}>{summary.rating.value}</div>
                        </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Exposición FX Estimada</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: T.amber, letterSpacing: "-0.01em", lineHeight: 1 }}>{summary.fx_exposure.display_value}</div>
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* ── KPI GRID ── */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
                <RiskCard label="VaR 95% (24h)" value={summary.var95.display_value} trend={summary.var95.status} color={T.red} />
                <RiskCard label="Exposición FX Neta" value={summary.fx_exposure.display_value} trend={summary.fx_exposure.status} color={T.amber} />
                <RiskCard label="Concentración Máx." value={summary.concentration.display_value} trend={summary.concentration.status} color={T.green} />
                <RiskCard label="Rating Global" value={summary.rating.value} trend={summary.rating.status} color={T.violet} />
            </div>

            {/* ── RISK RADAR + ALERTS ── */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 16, alignItems: "start" }}>
                <Shell accent={T.red}>
                    <SectionHeader label="Radar de Riesgo Global" icon={ShieldAlert} color={T.red} />
                    <div style={{ padding: "16px" }}>
                        <p style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.05em", lineHeight: 1.7, marginBottom: 16 }}>
                            Monitorización en tiempo real de todas las categorías de riesgo del grupo. Motor de simulación V5.2 (95% confianza).
                        </p>
                        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                            {radar.map((item: any, i: number) => (
                                <div key={i} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                                    <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.08em", width: 120, flexShrink: 0 }}>{item.label}</span>
                                    <div style={{ flex: 1, height: 3, background: "var(--border-subtle)", borderRadius: 99, overflow: "hidden" }}>
                                        <motion.div initial={{ width: 0 }} animate={{ width: `${item.value}%` }} transition={{ duration: 0.6, delay: i * 0.08 }} style={{ height: "100%", background: item.status === "Alto" ? T.red : item.status === "Moderado" ? T.amber : T.green, borderRadius: 99 }} />
                                    </div>
                                    <span style={{ padding: "2px 8px", borderRadius: 4, background: `color-mix(in srgb, ${item.status === "Alto" ? T.red : item.status === "Moderado" ? T.amber : T.green} 10%, transparent)`, border: `0.5px solid color-mix(in srgb, ${item.status === "Alto" ? T.red : item.status === "Moderado" ? T.amber : T.green} 20%, transparent)`, fontFamily: "var(--font-mono)", fontSize: 8, color: item.status === "Alto" ? T.red : item.status === "Moderado" ? T.amber : T.green, textTransform: "uppercase", letterSpacing: "0.08em" }}>{item.status}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </Shell>

                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                    <Shell accent={T.amber}>
                        <SectionHeader label="Sensibilidad FX" icon={Zap} color={T.amber} />
                        <div style={{ padding: "14px 16px 16px", display: "flex", flexDirection: "column", gap: 10 }}>
                            <p style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.05em", lineHeight: 1.7 }}>
                                Un movimiento del <span style={{ color: "var(--foreground)", fontWeight: 700 }}>5%</span> en USD/EUR generaría un impacto significativo en el P&L consolidado.
                            </p>
                            <button
                                onClick={() => toast("Exportando análisis de sensibilidad FX", "success")}
                                style={{ padding: "7px 12px", borderRadius: 7, border: `0.5px solid rgba(245,166,35,0.25)`, background: "rgba(245,166,35,0.06)", fontFamily: "var(--font-mono)", fontSize: 9, color: T.amber, textTransform: "uppercase", letterSpacing: "0.08em", cursor: "pointer", transition: "background 150ms" }}>
                                Exportar Sensibilidades ↗
                            </button>
                        </div>
                    </Shell>

                    <Shell accent={T.violet}>
                        <SectionHeader label="Análisis de Contrapartidas" icon={Target} color={T.violet} />
                        <div style={{ padding: "14px 16px 16px", display: "flex", flexDirection: "column", gap: 8 }}>
                            {[
                                { name: "Santander ESP", pct: summary.concentration.value, status: "OK" },
                                { name: "Otros", pct: 100 - summary.concentration.value, status: "OK" },
                            ].map((c, i) => (
                                <div key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                    <span style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-secondary)", flex: 1, textTransform: "uppercase" }}>{c.name}</span>
                                    <div style={{ width: 60, height: 3, background: "var(--border-subtle)", borderRadius: 99, overflow: "hidden" }}>
                                        <div style={{ height: "100%", width: `${c.pct}%`, background: T.violet }} />
                                    </div>
                                    <span style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: T.green, textTransform: "uppercase" }}>{c.status}</span>
                                </div>
                            ))}
                        </div>
                    </Shell>
                </div>
            </div>
        </div>
    );
}
