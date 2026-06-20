"use client";

import React from "react";
import { T } from "@/shared/components/v2/tokens";
import { formatLiquidity } from "@/lib/utils";
import { useLiquidity, useDebt, useTreasuryKPIs } from "@/hooks/useTreasury";
import { Activity, Clock } from "lucide-react";

interface HeaderMetricsProps {
    tab: string;
    dateRange: { from: string; to: string };
}

function MetricItem({ label, value, color, secondary }: { label: string; value: string; color: string; secondary?: React.ReactNode }) {
    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>{label}</div>
                <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color, letterSpacing: "-0.01em", lineHeight: 1 }}>{value}</div>
            </div>
            {secondary && <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>{secondary}</div>}
        </div>
    );
}

function SmallActivity({ label, time, color }: { label: string; time: string; color: string }) {
    return (
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 18, height: 18, borderRadius: 5, background: `color-mix(in srgb, ${color} 10%, transparent)`, border: `0.5px solid color-mix(in srgb, ${color} 20%, transparent)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Activity size={9} style={{ color }} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--foreground)", textTransform: "uppercase", letterSpacing: "0.02em", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{label}</div>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 7, color: "var(--text-muted)" }}>{time}</div>
            </div>
        </div>
    );
}

export function GlobalHeaderMetrics({ tab, dateRange }: HeaderMetricsProps) {
    const { data: liq = { total_liquidity: 0 } } = useLiquidity();
    const { data: debt = { total_outstanding: 0 } } = useDebt();
    
    // Customize metrics based on tab
    return (
        <>
            <MetricItem 
                label="Liquidez Consolidada" 
                value={formatLiquidity(liq.total_liquidity)} 
                color="var(--foreground)" 
                secondary={
                    <>
                        <SmallActivity label="Sync Cuentas Global" time="hace 2 min" color={T.green} />
                        <SmallActivity label="Barrido automático" time="pendiente" color={T.violet} />
                    </>
                }
            />
            <MetricItem 
                label="Deuda Externa Total" 
                value={formatLiquidity(debt.total_outstanding)} 
                color={T.red} 
                secondary={
                    <>
                        <SmallActivity label="Validación Covenants" time="completada" color={T.green} />
                        <SmallActivity label="Vencimiento Próximo" time="12 Mar" color={T.amber} />
                    </>
                }
            />
            <MetricItem 
                label="Rating de Crédito" 
                value="AA- / ESTABLE" 
                color={T.green} 
                secondary={
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 4 }}>
                        <div style={{ display: "flex", flexDirection: "column" }}>
                            <span style={{ fontSize: 7, color: "var(--text-muted)", textTransform: "uppercase" }}>S&P Global</span>
                            <span style={{ fontSize: 10, fontWeight: 700, color: "var(--foreground)" }}>AA-</span>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column" }}>
                            <span style={{ fontSize: 7, color: "var(--text-muted)", textTransform: "uppercase" }}>Moody's</span>
                            <span style={{ fontSize: 10, fontWeight: 700, color: "var(--foreground)" }}>Aa3</span>
                        </div>
                    </div>
                }
            />
        </>
    );
}
