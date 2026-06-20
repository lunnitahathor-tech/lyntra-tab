"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { ShieldAlert, BookOpen, AlertCircle, RefreshCw, LayoutTemplate, Bug, ShieldCheck } from "lucide-react";
import { useCompany } from "@/contexts/CompanyContext";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { T } from "@/shared/components/v2/tokens";

export default function AnalyticsQualityPage() {
    const { activeCompanyId } = useCompany();
    const [dq, setDq] = useState<any>(null);
    const [kpis, setKpis] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState<"quality" | "catalog">("quality");

    const companyQuery = activeCompanyId && activeCompanyId !== "all" ? `?company_id=${activeCompanyId}` : "";

    const fetchAll = useCallback(async () => {
        setLoading(true);
        try {
            const [dqRes, kpiRes] = await Promise.all([
                fetch(`/api/analytics/quality${companyQuery}`),
                fetch(`/api/analytics/kpis${companyQuery}`)
            ]);
            const dd = await dqRes.json();
            const kd = await kpiRes.json();
            if (dd.success) setDq(dd.data);
            if (kd.success) setKpis({ catalog: kd.catalog, datasets: kd.data });
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    }, [companyQuery]);

    useEffect(() => { fetchAll(); }, [fetchAll]);

    return (
        <EnterprisePageTemplate
            title="CALIDAD & SEMANTIC LAYER"
            description="Score de confianza de datos, catálogo canónico y resolución de discrepancias."
            breadcrumb={[{ label: "Gobierno & Maestros", href: "/gobierno-maestros" }, "Calidad & Semántica"]}
            headerActions={
                <button onClick={fetchAll} style={{
                    padding: "8px 18px", borderRadius: 10, cursor: "pointer",
                    background: `color-mix(in srgb, ${T.violet} 15%, transparent)`,
                    border: `0.5px solid color-mix(in srgb, ${T.violet} 25%, transparent)`,
                    color: T.violet, fontFamily: "var(--font-mono)", fontSize: 10,
                    textTransform: "uppercase", letterSpacing: "0.1em",
                    display: "flex", alignItems: "center", gap: 8,
                }}>
                    <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
                    Sincronizar
                </button>
            }
            headerMetrics={
                <>
                    <div>
                        <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Score Calidad</div>
                        <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: dq?.score >= 90 ? T.green : dq?.score >= 70 ? T.amber : T.red }}>
                            {dq ? `${dq.score}/100` : '-'}
                        </div>
                    </div>
                    <div>
                        <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Alertas DQ Abiertas</div>
                        <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: dq?.incidents?.length > 0 ? T.amber : "var(--foreground)" }}>
                            {dq?.incidents?.length || 0}
                        </div>
                    </div>
                </>
            }
        >
            <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
                {[
                    { id: "quality", label: "Incidentes DQ", icon: ShieldAlert },
                    { id: "catalog", label: "Catálogo & Datasets", icon: BookOpen }
                ].map(t => (
                    <button key={t.id} onClick={() => setTab(t.id as any)} style={{
                        padding: "8px 20px", borderRadius: 10, cursor: "pointer",
                        fontFamily: "var(--font-mono)", fontSize: 10, textTransform: "uppercase",
                        letterSpacing: "0.08em", fontWeight: 700, transition: "all 150ms",
                        display: "flex", alignItems: "center", gap: 8,
                        background: tab === t.id ? `color-mix(in srgb, ${T.violet} 15%, transparent)` : "var(--bg-surface2)",
                        color: tab === t.id ? T.violet : "var(--text-secondary)",
                        border: tab === t.id ? `0.5px solid color-mix(in srgb, ${T.violet} 30%, transparent)` : "0.5px solid var(--border-normal)",
                    }}>
                        <t.icon size={12} />
                        {t.label}
                    </button>
                ))}
            </div>

            {loading && !dq ? (
                <div style={{ padding: 40, textAlign: "center", color: "var(--text-muted)", fontFamily: "var(--font-mono)", fontSize: 11 }}>Cargando analítica...</div>
            ) : tab === "quality" ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "16px 20px", borderRadius: 12, background: dq?.score >= 90 ? `color-mix(in srgb, ${T.green} 10%, transparent)` : `color-mix(in srgb, ${T.amber} 10%, transparent)` }}>
                        {dq?.score >= 90 ? <ShieldCheck size={24} color={T.green} /> : <AlertCircle size={24} color={T.amber} />}
                        <div>
                            <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 14, color: dq?.score >= 90 ? T.green : T.amber }}>Nivel de Confianza de Dato Analítico</div>
                            <div style={{ fontSize: 11, color: "var(--text-secondary)", marginTop: 2 }}>{dq?.score >= 90 ? 'Datasets óptimos para Inteligencia y Reportes Ejecutivos.' : 'Se detectaron divergencias, se recomienda cautela al cerrar reportes.'}</div>
                        </div>
                    </div>

                    <h3 style={{ fontSize: 12, fontFamily: "var(--font-display)", fontWeight: 700, marginTop: 8 }}>Alertas de Calidad Abiertas</h3>
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                        {dq?.incidents?.length === 0 ? (
                            <div style={{ padding: 40, textAlign: "center", borderRadius: 16, border: "1px dashed var(--border-normal)" }}>
                                <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text-muted)" }}>0 INCIDENTES DETECTADOS</div>
                            </div>
                        ) : (
                            dq?.incidents?.map((inc: any) => (
                                <div key={inc.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 18px", borderRadius: 14, background: "var(--color-card-bg)", borderLeft: `3px solid ${inc.rule?.severity === 'CRITICAL' ? T.red : T.amber}` }}>
                                    <div>
                                        <div style={{ fontFamily: "var(--font-display)", fontSize: 12, fontWeight: 700, color: "var(--foreground)" }}>{inc.rule?.description || inc.rule_code}</div>
                                        <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--text-muted)", marginTop: 4 }}>Dominio: {inc.rule?.domain} · Registros Fallidos: {inc.failing_records_count}</div>
                                    </div>
                                    <div style={{ fontSize: 9, fontFamily: "var(--font-mono)", fontWeight: 700, color: inc.rule?.severity === 'CRITICAL' ? T.red : T.amber, background: `color-mix(in srgb, ${inc.rule?.severity === 'CRITICAL' ? T.red : T.amber} 10%, transparent)`, padding: "4px 8px", borderRadius: 6 }}>
                                        {inc.rule?.severity}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                    <div style={{ padding: 20, borderRadius: 16, background: "var(--color-card-bg)", border: "0.5px solid var(--color-card-border)" }}>
                        <h3 style={{ fontSize: 14, fontFamily: "var(--font-display)", fontWeight: 700, marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
                            <LayoutTemplate size={16} color={T.violet} />
                            Catálogo Canónico de KPIs
                        </h3>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 12 }}>
                            {kpis?.catalog?.map((kpi: any) => (
                                <div key={kpi.code} style={{ padding: 16, borderRadius: 12, border: "0.5px solid var(--border-normal)", background: "var(--bg-surface)" }}>
                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                                        <div style={{ fontFamily: "var(--font-display)", fontSize: 12, fontWeight: 700 }}>{kpi.name}</div>
                                        <div style={{ fontSize: 9, fontFamily: "var(--font-mono)", color: kpi.is_real ? T.green : T.amber }}>{kpi.is_real ? 'REAL' : 'ESTIMADO'}</div>
                                    </div>
                                    <div style={{ fontSize: 10, fontFamily: "var(--font-mono)", color: "var(--text-secondary)", marginBottom: 4 }}>Código: {kpi.code}</div>
                                    <div style={{ fontSize: 10, fontFamily: "var(--font-mono)", color: "var(--text-secondary)", marginBottom: 4 }}>Owner: {kpi.owner}</div>
                                    <div style={{ fontSize: 10, fontFamily: "var(--font-mono)", color: "var(--text-secondary)", background: "var(--bg-surface2)", padding: "4px 8px", borderRadius: 4, marginTop: 8 }}>
                                        Fórmula: {kpi.formula}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </EnterprisePageTemplate>
    );
}
