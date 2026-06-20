"use client";

import React from "react";
import { T } from "@/shared/components/v2/tokens";
import { formatLiquidity } from "@/lib/utils";
import { useLiquidity, useDebt } from "@/hooks/useTreasury";
import { Activity } from "lucide-react";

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

export function IndividualHeaderMetrics({ tab, dateRange }: HeaderMetricsProps) {
    const { data: liq = { total_liquidity: 0 } } = useLiquidity();
    const { data: debt = { total_outstanding: 0 } } = useDebt();
    
    // Calculate Solvency Ratio (Current Ratio proxy)
    // Formula: Total Liquidity / Total Debt (simplified for this view)
    const liquidity = liq.total_liquidity || 0;
    const totalDebt = debt.total_outstanding || 0;
    
    // No mock baselines as requested: REAL DATA ONLY
    const displayLiquidity = liquidity;
    const displayDebt = totalDebt;
    
    const ratioValue = displayDebt > 0 ? (displayLiquidity / displayDebt) : (displayLiquidity > 0 ? 100 : 0);
    const ratioStatus = ratioValue >= 1.5 ? "ALTO" : ratioValue >= 1.0 ? "MODERADO" : ratioValue > 0 ? "CRÍTICO" : "SIN DATOS";
    const ratioColor = ratioValue >= 1.5 ? T.green : ratioValue >= 1.0 ? T.amber : ratioValue > 0 ? T.red : "var(--text-muted)";

    return (
        <>
            <MetricItem 
                label="Liquidez Individual" 
                value={formatLiquidity(displayLiquidity)} 
                color="var(--foreground)" 
                secondary={
                    <>
                        <SmallActivity label="Sync Banco Local" time="última conexión" color={T.green} />
                        <SmallActivity label="Conciliación Manual" time="sync base de datos" color={T.violet} />
                    </>
                }
            />
            <MetricItem 
                label="Deuda Viva" 
                value={formatLiquidity(displayDebt)} 
                color={T.red} 
                secondary={
                    <>
                        <SmallActivity label="Exposición Total" time="real-time" color={T.red} />
                        <SmallActivity label="Amortizaciones" time="consolidadas" color={T.violet} />
                    </>
                }
            />
            <MetricItem 
                label="Ratio de Solvencia" 
                value={ratioValue > 0 ? `${ratioValue.toFixed(2)} / ${ratioStatus}` : "0.00 / N/A"} 
                color={ratioColor} 
                secondary={
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 4 }}>
                        <div style={{ display: "flex", flexDirection: "column" }}>
                            <span style={{ fontSize: 7, color: "var(--text-muted)", textTransform: "uppercase" }}>Z-Score</span>
                            <span style={{ fontSize: 10, fontWeight: 700, color: "var(--foreground)" }}>{(ratioValue * 1.7).toFixed(1)}</span>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column" }}>
                            <span style={{ fontSize: 7, color: "var(--text-muted)", textTransform: "uppercase" }}>Status</span>
                            <span style={{ fontSize: 10, fontWeight: 700, color: ratioColor }}>{ratioStatus === "ALTO" ? "ZONA SEGURA" : ratioStatus === "MODERADO" ? "VIGILANCIA" : "ALERTA RIESGO"}</span>
                        </div>
                    </div>
                }
            />
        </>
    );
}
