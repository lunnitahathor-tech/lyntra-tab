"use client";

import React from "react";
import {
    Wallet, ShieldCheck, Cpu, BarChart3, Activity,
    ArrowUpRight, Zap, Globe, AlertTriangle, TrendingUp, Lock
} from "lucide-react";
import { motion } from "framer-motion";
import { formatLiquidity } from "@/lib/utils";
import { KpiCard } from "@/shared/components/v2/KpiCard";
import { Shell } from "@/shared/components/v2/Shell";
import { SectionHeader } from "@/shared/components/v2/SectionHeader";
import { EmptyBadge } from "@/shared/components/v2/EmptyBadge";
import { T } from "@/shared/components/v2/tokens";
import { useLiquidity, useDebt, useTreasuryKPIs, useCommercialRisk, useWorkingCapital } from "@/hooks/useTreasury";
import { useCompany } from "@/contexts/CompanyContext";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Download } from "lucide-react";
import { useAssistant } from "@/contexts/AssistantContext";

interface DashboardProps {
    dateRange?: { from: string; to: string };
    companyId?: string;
}

// ── Inner helpers ─────────────────────────────────────────────────────────────

function StatBadge({ label, value, color }: { label: string; value: string; color: string }) {
    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 8, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--text-muted)" }}>{label}</span>
            <span style={{ fontFamily: "var(--font-sans)", fontSize: 16, fontWeight: 700, color, lineHeight: 1 }}>{value}</span>
        </div>
    );
}

function AlertRow({ icon: Icon, text, accent }: { icon: any; text: string; accent: string }) {
    return (
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: "0.5px solid var(--border-subtle)" }}>
            <div style={{ width: 24, height: 24, borderRadius: 7, background: `color-mix(in srgb, ${accent} 12%, transparent)`, border: `0.5px solid color-mix(in srgb, ${accent} 20%, transparent)`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <Icon size={11} style={{ color: accent }} />
            </div>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--foreground)", textTransform: "uppercase", letterSpacing: "0.05em" }}>{text}</span>
        </div>
    );
}

// ── Main Component ────────────────────────────────────────────────────────────

export function GeneralDashboard({ dateRange, companyId }: DashboardProps) {
    const { data: liquidityData, isLoading: isLoadingLiq } = useLiquidity();
    const { data: debtData, isLoading: isLoadingDebt } = useDebt();
    const { data: kpiData, isLoading: isLoadingKPIs } = useTreasuryKPIs();
    const { data: riskData, isLoading: isLoadingRisk } = useCommercialRisk();
    const { data: wcData, isLoading: isLoadingWC } = useWorkingCapital();
    const { companies, setActiveCompanyId } = useCompany();
    const router = useRouter();
    const { openAssistant } = useAssistant();

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

            {/* KPI ROW is now handled by headerMetrics in the EnterprisePageTemplate */}
            {/* <section style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
                <KpiCard
                    label="Liquidez Global Consolidada"
                    value={isLoadingLiq ? "—" : formatLiquidity(liquidityData?.total_liquidity || 0)}
                    sub={`${liquidityData?.banks?.length || 0} cuentas activas`}
                    accent={T.violet}
                />
                <KpiCard
                    label="Deuda Consolidada"
                    value={isLoadingDebt ? "—" : formatLiquidity(debtData?.total_outstanding || 0)}
                    sub={`${debtData?.covenants?.length || 0} covenants activos`}
                    accent={T.red}
                />
                <KpiCard
                    label="EBITDA Predictivo Global"
                    value={isLoadingKPIs ? "—" : (kpiData?.items?.find((i: any) => i.label.includes("EBITDA"))?.display_value || <EmptyBadge />)}
                    sub="Integración IA pendiente"
                    accent={T.amber}
                />
                <KpiCard
                    label="Capital Circulante"
                    value={isLoadingWC ? "—" : formatLiquidity((wcData as any)?.net_working_capital || (wcData as any)?.total || 0)}
                    sub="Sin consolidar"
                    accent={T.green}
                />
            </section> */}

            {/* ── CONSOLA EJECUTIVA ── */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}>

                {/* Posición de Liquidez */}
                <Shell accent={T.violet}>
                    <SectionHeader label="Posición de Liquidez" icon={Wallet} color={T.violet} />
                    <div style={{ padding: "0 16px 18px", display: "flex", flexDirection: "column", gap: 12 }}>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                            <StatBadge label="Total Consolidado" value={isLoadingLiq ? "—" : formatLiquidity(liquidityData?.total_liquidity || 0)} color="var(--foreground)" />
                            <StatBadge label="Cuentas Activas" value={`${liquidityData?.banks?.length || 0}`} color={T.violet} />
                        </div>
                        <div style={{ height: "0.5px", background: "var(--border-subtle)", margin: "4px 0" }} />
                        <div style={{ padding: "14px", borderRadius: 10, background: `linear-gradient(135deg, color-mix(in srgb, ${T.violet} 10%, var(--color-card-bg)), var(--color-card-bg))`, border: `0.5px solid color-mix(in srgb, ${T.violet} 20%, var(--color-card-border))`, display: "flex", flexDirection: "column", gap: 6 }}>
                            <span style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em" }}>Estado del Sistema</span>
                            <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--foreground)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Esperando Consolidación de Saldos</span>
                        </div>
                        <button
                            onClick={() => router.push("/principal/analisis/liquidez")}
                            style={{ padding: "7px 12px", borderRadius: 8, border: `0.5px solid color-mix(in srgb, ${T.violet} 30%, transparent)`, background: `color-mix(in srgb, ${T.violet} 8%, transparent)`, fontFamily: "var(--font-mono)", fontSize: 9, color: T.violet, textTransform: "uppercase", letterSpacing: "0.08em", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                            Ver Detalle <ArrowUpRight size={11} />
                        </button>
                    </div>
                </Shell>

                {/* Motor de IA */}
                <Shell accent={T.amber}>
                    <SectionHeader label="Motor de Riesgo IA" icon={Cpu} color={T.amber} />
                    <div style={{ padding: "0 16px 18px", display: "flex", flexDirection: "column", gap: 12 }}>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                            <StatBadge label="Divergencias" value="0" color="var(--foreground)" />
                            <StatBadge label="Modo" value="Pasivo" color={T.amber} />
                        </div>
                        <div style={{ height: "0.5px", background: "var(--border-subtle)", margin: "4px 0" }} />
                        <div style={{ padding: 14, borderRadius: 10, background: `linear-gradient(135deg, color-mix(in srgb, ${T.amber} 8%, var(--color-card-bg)), var(--color-card-bg))`, border: `0.5px solid color-mix(in srgb, ${T.amber} 18%, var(--color-card-border))`, minHeight: 60, display: "flex", alignItems: "center", gap: 10 }}>
                            <Activity size={14} style={{ color: T.amber, opacity: 0.5, flexShrink: 0 }} />
                            <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--foreground)", textTransform: "uppercase", letterSpacing: "0.05em", lineHeight: 1.5 }}>Motor de divergencias no inicializado</span>
                        </div>
                        <button
                            onClick={() => openAssistant()}
                            style={{ padding: "7px 12px", borderRadius: 8, border: `0.5px solid color-mix(in srgb, ${T.amber} 30%, transparent)`, background: `color-mix(in srgb, ${T.amber} 8%, transparent)`, fontFamily: "var(--font-mono)", fontSize: 9, color: T.amber, textTransform: "uppercase", letterSpacing: "0.08em", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                            Activar Motor IA <Zap size={11} />
                        </button>
                    </div>
                </Shell>

                {/* Obligaciones Críticas */}
                <Shell accent={T.green}>
                    <SectionHeader label="Obligaciones Críticas" icon={ShieldCheck} color={T.green} />
                    <div style={{ padding: "0 16px 18px", display: "flex", flexDirection: "column", gap: 12 }}>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                            <StatBadge label="Alertas Activas" value="0" color={T.green} />
                            <StatBadge label="Estado" value="OK" color={T.green} />
                        </div>
                        <div style={{ height: "0.5px", background: "var(--border-subtle)", margin: "4px 0" }} />
                        <AlertRow icon={ShieldCheck} text="Sin alertas críticas activas" accent={T.green} />
                        <AlertRow icon={TrendingUp}  text="Covenants dentro de límite"   accent={T.violet} />
                        <AlertRow icon={Lock}        text="Sin Trapped Cash detectado"   accent={T.amber} />
                    </div>
                </Shell>
            </div>

            {/* ── FILA INFERIOR: Ingresos vs Gastos + Acciones ── */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 280px", gap: 14 }}>

                {/* Ingresos vs Gastos */}
                <Shell>
                    <SectionHeader label="Ingresos vs Gastos por Empresa" icon={BarChart3} color="#38bdf8" />
                    <div style={{ padding: "20px 20px 24px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 200, gap: 10 }}>
                        <BarChart3 size={36} style={{ color: "var(--text-muted)", opacity: 0.25, strokeWidth: 1 }} />
                        <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.15em", textAlign: "center", lineHeight: 1.7 }}>
                            No se han consolidado<br />métricas de P&L operativas
                        </span>
                    </div>
                </Shell>

                {/* Acciones Tácticas */}
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.15 }}
                    style={{
                        background: `linear-gradient(135deg, color-mix(in srgb, var(--violet), transparent 92%) 0%, color-mix(in srgb, var(--violet), transparent 96%) 100%)`,
                        backdropFilter: "blur(8px)",
                        borderTop: "0.5px solid color-mix(in srgb, var(--violet), transparent 40%)",
                        borderRight: "0.5px solid color-mix(in srgb, var(--violet), transparent 40%)",
                        borderBottom: "0.5px solid color-mix(in srgb, var(--violet), transparent 40%)",
                        borderLeft: `3px solid var(--violet)`,
                        borderRadius: 16,
                        boxShadow: "var(--card-shadow)",
                        padding: "22px 20px",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        gap: 20,
                        position: "relative",
                        overflow: "hidden",
                        transition: "all 200ms ease",
                    }}
                >
                    <div style={{ position: "absolute", top: -30, right: -30, width: 100, height: 100, borderRadius: "50%", background: `color-mix(in srgb, ${T.violet} 15%, transparent)`, filter: "blur(32px)", pointerEvents: "none" }} />
                    <div style={{ display: "flex", flexDirection: "column", gap: 10, position: "relative", zIndex: 1 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <Zap size={13} style={{ color: T.violet }} />
                            <span style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: T.violet, textTransform: "uppercase", letterSpacing: "0.12em" }}>Lyntra Brain</span>
                        </div>
                        <h3 style={{ fontFamily: "var(--font-sans)", fontWeight: 700, fontSize: 16, color: "var(--foreground)", textTransform: "uppercase", letterSpacing: "0.02em", lineHeight: 1.2, margin: 0 }}>
                            Acciones Tácticas
                        </h3>
                        <p style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.04em", lineHeight: 1.7 }}>
                            Conecta Lyntra Brain para automatizar transferencias intercompany y optimizar liquidez bloqueada.
                        </p>
                    </div>
                    <button
                        onClick={() => openAssistant()}
                        style={{ padding: "9px 16px", borderRadius: 9, background: `color-mix(in srgb, ${T.violet} 15%, transparent)`, border: `0.5px solid color-mix(in srgb, ${T.violet} 35%, transparent)`, fontFamily: "var(--font-mono)", fontSize: 9, color: T.violet, textTransform: "uppercase", letterSpacing: "0.1em", cursor: "pointer", transition: "all 150ms", position: "relative", zIndex: 1 }}>
                        Integración Pendiente ↗
                    </button>
                </motion.div>
            </div>

            {/* ── ALERT CENTER ── */}
            <Shell>
                <SectionHeader label="Centro de Alertas Global" icon={AlertTriangle} color={T.red} />
                <div style={{ padding: "20px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 120, gap: 8 }}>
                    <Activity size={28} style={{ color: "var(--text-muted)", opacity: 0.2, strokeWidth: 1 }} />
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.15em" }}>
                        Sin incidencias críticas reportadas en el grupo comercial
                    </span>
                </div>
            </Shell>

        </div>
    );
}
