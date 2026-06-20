"use client";

import React from "react";
import {
    Wallet, ShieldCheck, Cpu, BarChart3, Activity, Clock,
    ArrowUpRight, Zap, Target, Sparkles,
    TrendingUp, Lock, AlertTriangle, FileText, CheckCircle2
} from "lucide-react";
import { motion } from "framer-motion";
import { formatLiquidity } from "@/lib/utils";
import { KpiCard } from "@/shared/components/v2/KpiCard";
import { Shell } from "@/shared/components/v2/Shell";
import { SectionHeader } from "@/shared/components/v2/SectionHeader";
import { EmptyBadge } from "@/shared/components/v2/EmptyBadge";
import { T } from "@/shared/components/v2/tokens";
import {
    useLiquidity, useDebt, useTreasuryKPIs, useCommercialRisk, useWorkingCapital
} from "@/hooks/useTreasury";
import { useCompany } from "@/contexts/CompanyContext";
import { useAssistant } from "@/contexts/AssistantContext";

interface DashboardProps {
    dateRange?: { from: string; to: string };
}

// ── Skeleton pulse ──────────────────────────────────────────────────────────
function Skeleton({ w = "80px", h = "32px" }: { w?: string; h?: string }) {
    return <div className="animate-pulse" style={{ width: w, height: h, borderRadius: 6, background: "rgba(255,255,255,0.05)" }} />;
}

// ── Semantic progress bar ───────────────────────────────────────────────────
function HealthBar({ label, value, target, color }: { label: string; value: number; target: number; color: string }) {
    const hasVal = value > 0;
    const pct = hasVal ? Math.min(100, (value / target) * 50 + 25) : 0;
    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--foreground)" }}>{label}</span>
                {hasVal
                    ? <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, fontWeight: 700, color }}>{value.toFixed(1)}</span>
                    : <EmptyBadge label={label} />
                }
            </div>
            <div style={{ height: 3, background: "rgba(255,255,255,0.08)", borderRadius: 99, overflow: "hidden" }}>
                <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: hasVal ? `${pct}%` : "0%" }}
                    transition={{ duration: 0.7, ease: "easeOut" }}
                    style={{ height: "100%", borderRadius: 99, background: color }}
                />
            </div>
        </div>
    );
}

export function GeneralDashboard({ dateRange }: DashboardProps) {
    const { activeCompany, activeCompanyId } = useCompany();
    const { openAssistant } = useAssistant();

    const { data: liquidityData, isLoading: isLoadingLiq } = useLiquidity(activeCompanyId as string);
    const { data: debtData,      isLoading: isLoadingDebt } = useDebt(activeCompanyId as string);
    const { data: kpiData,       isLoading: isLoadingKPIs } = useTreasuryKPIs(activeCompanyId as string);
    const { data: riskData,      isLoading: isLoadingRisk } = useCommercialRisk(activeCompanyId as string);
    const { data: wcData,        isLoading: isLoadingWC   } = useWorkingCapital(activeCompanyId as string);

    const liquidityVal  = isLoadingLiq  ? null : (liquidityData?.total_liquidity   ? formatLiquidity(liquidityData.total_liquidity)   : null);
    const debtVal       = isLoadingDebt ? null : (debtData?.total_outstanding       ? formatLiquidity(debtData.total_outstanding)       : null);
    const ebitdaVal     = isLoadingKPIs ? null : (kpiData?.items?.find((i: any) => i.label.includes("EBITDA"))?.display_value ?? null);
    const salesVal      = isLoadingWC   ? null : (kpiData?.items?.find((i: any) => i.label.toLowerCase().includes("total cash"))?.display_value ?? null);

    const healthMetrics = [
        { label: "Ratio de Liquidez",   value: wcData?.current_ratio ?? 0,           target: 1.5, color: T.green },
        { label: "DSO (Días Cobro)", value: wcData?.metrics?.find((m: any) => m.label === "DSO")?.value ?? 0, target: 45, color: T.green },
        { label: "DPO (Días Pago)",  value: wcData?.metrics?.find((m: any) => m.label === "DPO")?.value ?? 0, target: 60, color: T.amber },
    ];

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

            {/* ── KPI ROW ── */}
            <section style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
                <KpiCard label="Liquidez Inmediata" value={isLoadingLiq ? "..." : liquidityVal || <EmptyBadge />} sub={activeCompany?.name || "Sin entidad"} accent={T.green} />
                <KpiCard label="Resultado Operativo" value={isLoadingKPIs ? "..." : ebitdaVal || <EmptyBadge />} sub="LTM · EBITDA Predictivo" accent={T.amber} />
                <KpiCard label="Carga de Deuda" value={isLoadingDebt ? "..." : debtVal || <EmptyBadge />} sub={debtVal ? "Monitorización Activa" : "Sin obligaciones"} accent={T.violet} />
                <KpiCard label="Ventas Periodo" value={isLoadingWC ? "..." : salesVal || <EmptyBadge />} sub="Ingresos Facturados" accent={T.violet} />
            </section>

            {/* ── CONTROL OPERATIVO ── */}
            <Shell accent={T.violet}>
                <SectionHeader label={`Control Operativo · ${activeCompany?.name || "Entidad"}`} icon={Activity} color={T.violet} />
                
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr" }}>
                    {/* COL 1 — Métricas de Salud */}
                    <div style={{ padding: "16px 18px", borderRight: "0.5px solid var(--border-subtle)" }}>
                        <div style={{ paddingBottom: 10, borderBottom: "0.5px solid var(--border-subtle)", marginBottom: 14 }}>
                            <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, textTransform: "uppercase", letterSpacing: "0.1em", color: "white", fontWeight: 700 }}>Salud Financiera</span>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                            {isLoadingWC
                                ? [1,2,3].map(i => <div key={i} style={{ display: "flex", flexDirection: "column", gap: 6 }}><Skeleton w="100%" h="10px" /><Skeleton w="100%" h="3px" /></div>)
                                : healthMetrics.map((m, i) => <HealthBar key={i} {...m} />)
                            }
                        </div>
                    </div>

                    {/* COL 2 — Alertas de IA */}
                    <div style={{ padding: "16px 18px", borderRight: "0.5px solid var(--border-subtle)" }}>
                        <div style={{ paddingBottom: 10, borderBottom: "0.5px solid var(--border-subtle)", marginBottom: 14 }}>
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                                <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, textTransform: "uppercase", letterSpacing: "0.1em", color: "white", fontWeight: 700 }}>Alertas de Inteligencia</span>
                                <Activity size={10} style={{ color: T.violet }} className="animate-pulse" />
                            </div>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "20px 0", gap: 10 }}>
                            {isLoadingRisk ? <Skeleton w="100px" h="10px" /> : (riskData as any)?.alerts?.length > 0 ? (
                                (riskData as any).alerts.map((a: any, i: number) => (
                                    <div key={i} style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "white", background: "rgba(124,92,252,0.1)", padding: "6px 12px", borderRadius: 6, border: "0.5px solid rgba(124,92,252,0.2)" }}>{a.message}</div>
                                ))
                            ) : (
                                <EmptyBadge label="Sin alertas activas" />
                            )}
                        </div>
                    </div>

                    {/* COL 3 — Agenda de Pagos */}
                    <div style={{ padding: "16px 18px" }}>
                        <div style={{ paddingBottom: 10, borderBottom: "0.5px solid var(--border-subtle)", marginBottom: 14 }}>
                            <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, textTransform: "uppercase", letterSpacing: "0.1em", color: "white", fontWeight: 700 }}>Agenda de Pagos Inminentes</span>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                            {isLoadingRisk
                                ? [1,2].map(i => <Skeleton key={i} w="100%" h="40px" />)
                                : riskData?.obligations?.length > 0
                                    ? riskData.obligations.slice(0, 3).map((ob: any, i: number) => (
                                        <div key={i} style={{
                                            display: "flex", alignItems: "center", justifyContent: "space-between",
                                            padding: "8px 10px", borderRadius: 8,
                                            background: "rgba(255,255,255,0.03)",
                                            border: "0.5px solid var(--border-subtle)",
                                        }}>
                                            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                                <Clock size={11} style={{ color: T.red }} />
                                                <div>
                                                    <div style={{ fontFamily: "var(--font-display)", fontSize: 10, fontWeight: 700, color: "white", textTransform: "uppercase" }}>{ob.name}</div>
                                                    <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "rgba(255,255,255,0.6)" }}>{formatLiquidity(ob.amount?.value)} · {ob.days_until_due}d</div>
                                                </div>
                                            </div>
                                            <ArrowUpRight size={12} style={{ color: "rgba(255,255,255,0.2)" }} />
                                        </div>
                                    ))
                                    : <EmptyBadge label="Sin obligaciones" />
                            }
                        </div>
                    </div>
                </div>
            </Shell>

            {/* ── SECOND ROW ── */}
            <section style={{ display: "grid", gridTemplateColumns: "1fr 240px", gap: 14 }}>
                <Shell>
                    <SectionHeader label="Evolución de Ingresos vs Gastos" icon={BarChart3} color="#38bdf8" />
                    <div style={{ height: 200, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, opacity: 0.25 }}>
                        <Zap size={26} style={{ color: T.violet }} />
                        <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, textTransform: "uppercase", letterSpacing: "0.15em", color: "var(--foreground)" }}>Sincronizando Proyecciones...</span>
                    </div>
                </Shell>

                <div style={{
                    background: `linear-gradient(135deg, color-mix(in srgb, ${T.violet} 10%, var(--color-card-bg)) 0%, var(--color-card-bg) 100%)`,
                    border: `0.5px solid color-mix(in srgb, ${T.violet} 25%, var(--color-card-border))`,
                    borderRadius: 16,
                    padding: "20px",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    gap: 16,
                    boxShadow: "var(--card-shadow)",
                }}>
                    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                        <div style={{ width: 36, height: 36, borderRadius: 10, background: "rgba(124,92,252,0.1)", border: "0.5px solid rgba(124,92,252,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                            <Target size={18} style={{ color: T.violet }} />
                        </div>
                        <div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 14, fontWeight: 700, color: "var(--foreground)", textTransform: "uppercase", letterSpacing: "0.02em" }}>Acciones Tácticas</div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--text-secondary)", textTransform: "uppercase", marginTop: 4 }}>Control de Inteligencia Activo</div>
                        </div>
                    </div>
                    <button 
                        onClick={() => openAssistant()}
                        style={{
                            width: "100%", padding: "10px 0", borderRadius: 9, background: T.violet, color: "#fff", cursor: "pointer",
                            fontFamily: "var(--font-sans)", fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", border: "none",
                        }}>
                        Lanzar Copilot
                    </button>
                </div>
            </section>

            {/* ── THIRD ROW ── */}
            <section style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
                <Shell accent={T.green}>
                    <SectionHeader label="Cobros Pendientes" icon={TrendingUp} color={T.green} />
                    <div style={{ padding: "20px", display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
                        <EmptyBadge label="Sin Movimientos Pendientes" />
                    </div>
                </Shell>

                <Shell accent={T.amber}>
                    <SectionHeader label="Tensiones de Tesorería" icon={AlertTriangle} color={T.amber} />
                    <div style={{ padding: "20px", display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
                        <EmptyBadge label="Sin Tensiones Detectadas" />
                    </div>
                </Shell>

                <Shell accent={T.violet}>
                    <SectionHeader label="Facturas por Conciliar" icon={FileText} color={T.violet} />
                    <div style={{ padding: "20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <div>
                            <div style={{ fontFamily: "var(--font-sans)", fontWeight: 800, fontSize: 36, color: "var(--foreground)", letterSpacing: "-0.03em", lineHeight: 1 }}>0</div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--foreground)", textTransform: "uppercase", marginTop: 6, fontWeight: 700 }}>Documentos detectados</div>
                        </div>
                        <CheckCircle2 size={32} style={{ color: T.green, opacity: 0.6 }} />
                    </div>
                </Shell>
            </section>

            {/* ── Lyntra Brain Float ── */}
            <div style={{ position: "fixed", bottom: 28, right: 28, zIndex: 50 }}>
                <button
                    onClick={() => openAssistant()}
                    style={{
                        width: 44, height: 44, borderRadius: 12,
                        background: "var(--violet)",
                        border: "0.5px solid rgba(255,255,255,0.2)",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        cursor: "pointer",
                        boxShadow: "0 8px 32px rgba(124,92,252,0.4)",
                    }}>
                    <Sparkles size={18} style={{ color: "#fff" }} />
                </button>
            </div>
        </div>
    );
}
