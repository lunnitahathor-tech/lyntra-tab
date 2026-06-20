"use client";

import React from "react";
import { T } from "@/shared/components/v2/tokens";
import { Activity, Landmark, RefreshCw, ShieldCheck } from "lucide-react";

interface HeaderMetricsProps {
    banks: any[];
}

function MetricItem({ label, value, color, secondary }: { label: string; value: string; color: string; secondary?: React.ReactNode }) {
    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>{label}</div>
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
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "rgba(255,255,255,0.9)", textTransform: "uppercase", letterSpacing: "0.02em", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{label}</div>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 7, color: "rgba(255,255,255,0.4)" }}>{time}</div>
            </div>
        </div>
    );
}

export function BanksHeaderMetrics({ banks }: HeaderMetricsProps) {
    const totalBalance = banks.reduce((acc, b) => acc + b.products.reduce((pAcc: number, p: any) => pAcc + (p.balance || 0), 0), 0);
    const activeBanks = banks.length;

    return (
        <>
            <MetricItem 
                label="Liquidez Bancaria Total" 
                value={`€${(totalBalance / 1000000).toFixed(1)}M`} 
                color="white" 
                secondary={
                    <>
                        <SmallActivity label="Sync Cuentas Global" time="hace 2 min" color={T.green} />
                        <SmallActivity label="Barrido automático" time="activo" color={T.violet} />
                    </>
                }
            />
            <MetricItem 
                label="Entidades Conectadas" 
                value={activeBanks.toString().padStart(2, '0')} 
                color={T.violet} 
                secondary={
                    <>
                        <SmallActivity label="APIs PSD2 Activas" time="100% OK" color={T.green} />
                        <SmallActivity label="Tokens vigentes" time="8/8" color={T.amber} />
                    </>
                }
            />
            <MetricItem 
                label="Estado de Conciliación" 
                value="94.2%" 
                color={T.green} 
                secondary={
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 4 }}>
                         <div style={{ display: "flex", flexDirection: "column" }}>
                            <span style={{ fontSize: 7, color: "rgba(255,255,255,0.4)", textTransform: "uppercase" }}>Pendiente</span>
                            <span style={{ fontSize: 10, fontWeight: 700, color: "white" }}>12 trans.</span>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column" }}>
                            <span style={{ fontSize: 7, color: "rgba(255,255,255,0.4)", textTransform: "uppercase" }}>Auto-match</span>
                            <span style={{ fontSize: 10, fontWeight: 700, color: "white" }}>88%</span>
                        </div>
                    </div>
                }
            />
        </>
    );
}
