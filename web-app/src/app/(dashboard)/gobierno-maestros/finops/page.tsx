"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Coins, BrainCircuit, Activity, BarChart3, AlertCircle, RefreshCw, SlidersHorizontal, ArrowUpRight } from "lucide-react";
import { useCompany } from "@/contexts/CompanyContext";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { T } from "@/shared/components/v2/tokens";

type FinOpsMetrics = {
    total_cost_estimated: number;
    ai: { total_calls: number; cost_estimated: number; top_intents: any[] };
    automation: { total_jobs: number; failed_jobs: number; cost_estimated: number; top_job_types: any[] };
    alerts: string[];
};

type Quota = {
    id: string;
    resource_type: string;
    limit_value: number;
    alert_threshold_percent: number;
    is_active: boolean;
};

// Formatter helper
const formatCurrency = (val: number) => new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', minimumFractionDigits: 3 }).format(val);

export default function FinOpsPage() {
    const { activeCompanyId } = useCompany();
    const [metrics, setMetrics] = useState<FinOpsMetrics | null>(null);
    const [quotas, setQuotas] = useState<Quota[]>([]);
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState<"dashboard" | "quotas">("dashboard");

    const companyQuery = activeCompanyId && activeCompanyId !== "all" ? `?company_id=${activeCompanyId}` : "";

    const fetchAll = useCallback(async () => {
        setLoading(true);
        try {
            const [mRes, qRes] = await Promise.all([
                fetch(`/api/finops/metrics${companyQuery}`),
                fetch(`/api/finops/quotas${companyQuery}`)
            ]);
            const md = await mRes.json();
            const qd = await qRes.json();
            if (md.success) setMetrics(md.data);
            if (qd.success) setQuotas(qd.data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    }, [companyQuery]);

    useEffect(() => { fetchAll(); }, [fetchAll]);

    const handleUpdateQuota = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        await fetch(`/api/finops/quotas`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                company_id: activeCompanyId,
                resource_type: data.get("resource_type"),
                limit_value: Number(data.get("limit_value")),
                alert_threshold_percent: Number(data.get("alert_threshold_percent") || 80)
            })
        });
        fetchAll();
        (e.target as HTMLFormElement).reset();
    };

    return (
        <EnterprisePageTemplate
            title="FINOPS & CAPACIDAD"
            description="Control de costes, cuotas IA y rendimiento asíncrono."
            breadcrumb={[{ label: "Gobierno & Maestros", href: "/gobierno-maestros" }, "Finanzas Operativas"]}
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
                        <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Coste Total Estimado</div>
                        <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: "var(--foreground)" }}>
                            {metrics ? formatCurrency(metrics.total_cost_estimated) : '€0.00'}
                        </div>
                    </div>
                    <div>
                        <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Alertas Cuota</div>
                        <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: metrics?.alerts?.length ? T.amber : "var(--foreground)" }}>
                            {metrics?.alerts?.length || 0}
                        </div>
                    </div>
                </>
            }
        >
            <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
                {[
                    { id: "dashboard", label: "Dashboard General", icon: BarChart3 },
                    { id: "quotas", label: "Cuotas & Límites", icon: SlidersHorizontal }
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

            {loading && !metrics ? (
                <div style={{ padding: 40, textAlign: "center", color: "var(--text-muted)", fontFamily: "var(--font-mono)", fontSize: 11 }}>Cargando datos FinOps...</div>
            ) : tab === "dashboard" ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                    
                    {metrics?.alerts?.length ? (
                        <div style={{ padding: 16, borderRadius: 12, background: `color-mix(in srgb, ${T.amber} 10%, transparent)`, border: `1px solid color-mix(in srgb, ${T.amber} 30%, transparent)` }}>
                            <div style={{ fontSize: 11, fontWeight: 700, color: T.amber, display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
                                <AlertCircle size={14} /> Advertencias de Consumo Activas
                            </div>
                            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 10, color: "var(--text-secondary)" }}>
                                {metrics.alerts.map((a, i) => <li key={i} style={{ marginBottom: 4 }}>{a}</li>)}
                            </ul>
                        </div>
                    ) : null}

                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 16 }}>
                        {/* IA Card */}
                        <div style={{ padding: 20, borderRadius: 16, background: "var(--color-card-bg)", border: "0.5px solid var(--color-card-border)" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 8, color: T.emerald, marginBottom: 16 }}>
                                <BrainCircuit size={16} />
                                <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 14 }}>Consumo Inteligencia Artificial</span>
                            </div>
                            <div style={{ display: "flex", gap: 24, marginBottom: 16 }}>
                                <div>
                                    <div style={{ fontSize: 9, fontFamily: "var(--font-mono)", color: "var(--text-muted)", textTransform: "uppercase" }}>Llamadas Totales (Mes)</div>
                                    <div style={{ fontSize: 24, fontWeight: 700, color: "var(--foreground)" }}>{metrics?.ai?.total_calls || 0}</div>
                                </div>
                                <div>
                                    <div style={{ fontSize: 9, fontFamily: "var(--font-mono)", color: "var(--text-muted)", textTransform: "uppercase" }}>Coste Estimado</div>
                                    <div style={{ fontSize: 24, fontWeight: 700, color: T.emerald }}>{formatCurrency(metrics?.ai?.cost_estimated || 0)}</div>
                                </div>
                            </div>
                            {metrics?.ai?.top_intents?.length > 0 && (
                                <div>
                                    <div style={{ fontSize: 9, fontFamily: "var(--font-mono)", color: "var(--text-muted)", textTransform: "uppercase", marginBottom: 8 }}>Top Intents (Volumen)</div>
                                    {metrics.ai.top_intents.map((intent, i) => (
                                        <div key={i} style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 4 }}>
                                            <span style={{ color: "var(--foreground)" }}>{intent.name}</span>
                                            <span style={{ color: "var(--text-secondary)", fontFamily: "var(--font-mono)" }}>{intent.count} reqs</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Automation Card */}
                        <div style={{ padding: 20, borderRadius: 16, background: "var(--color-card-bg)", border: "0.5px solid var(--color-card-border)" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 8, color: T.violet, marginBottom: 16 }}>
                                <Activity size={16} />
                                <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 14 }}>Consumo Workers & Jobs</span>
                            </div>
                            <div style={{ display: "flex", gap: 24, marginBottom: 16 }}>
                                <div>
                                    <div style={{ fontSize: 9, fontFamily: "var(--font-mono)", color: "var(--text-muted)", textTransform: "uppercase" }}>Jobs Totales (Mes)</div>
                                    <div style={{ fontSize: 24, fontWeight: 700, color: "var(--foreground)" }}>{metrics?.automation?.total_jobs || 0}</div>
                                </div>
                                <div>
                                    <div style={{ fontSize: 9, fontFamily: "var(--font-mono)", color: "var(--text-muted)", textTransform: "uppercase" }}>Coste Computacional</div>
                                    <div style={{ fontSize: 24, fontWeight: 700, color: T.violet }}>{formatCurrency(metrics?.automation?.cost_estimated || 0)}</div>
                                </div>
                            </div>
                            {metrics?.automation?.top_job_types?.length > 0 && (
                                <div>
                                    <div style={{ fontSize: 9, fontFamily: "var(--font-mono)", color: "var(--text-muted)", textTransform: "uppercase", marginBottom: 8 }}>Jobs más pesados / frecuentes</div>
                                    {metrics.automation.top_job_types.map((jt, i) => (
                                        <div key={i} style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 4 }}>
                                            <span style={{ color: "var(--foreground)" }}>{jt.name}</span>
                                            <span style={{ color: "var(--text-secondary)", fontFamily: "var(--font-mono)" }}>{jt.count} execs</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                    <div style={{ padding: 20, borderRadius: 16, background: "var(--color-card-bg)", border: "0.5px solid var(--color-card-border)" }}>
                        <h3 style={{ fontSize: 14, fontFamily: "var(--font-display)", fontWeight: 700, marginBottom: 16 }}>Políticas Activas</h3>
                        {quotas.length === 0 ? (
                            <div style={{ fontSize: 11, color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>No hay cuotas definidas en este tenant.</div>
                        ) : (
                            <table style={{ width: "100%", textAlign: "left", borderCollapse: "collapse", fontSize: 12 }}>
                                <thead>
                                    <tr style={{ borderBottom: "1px solid var(--border-normal)", color: "var(--text-muted)" }}>
                                        <th style={{ paddingBottom: 8, fontWeight: 400 }}>Recurso</th>
                                        <th style={{ paddingBottom: 8, fontWeight: 400 }}>Límite</th>
                                        <th style={{ paddingBottom: 8, fontWeight: 400 }}>Alerta al</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {quotas.map(q => (
                                        <tr key={q.id} style={{ borderBottom: "0.5px solid var(--border-normal)" }}>
                                            <td style={{ padding: "12px 0", fontWeight: 700 }}>{q.resource_type}</td>
                                            <td style={{ padding: "12px 0", fontFamily: "var(--font-mono)" }}>{q.limit_value}</td>
                                            <td style={{ padding: "12px 0", fontFamily: "var(--font-mono)", color: T.amber }}>{q.alert_threshold_percent}%</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>

                    <div style={{ padding: 20, borderRadius: 16, background: "var(--color-card-bg)", border: "0.5px solid var(--color-card-border)" }}>
                        <h3 style={{ fontSize: 14, fontFamily: "var(--font-display)", fontWeight: 700, marginBottom: 16 }}>Modificar / Añadir Cuota</h3>
                        <form onSubmit={handleUpdateQuota} style={{ display: "flex", alignItems: "flex-end", gap: 12 }}>
                            <div style={{ flex: 1 }}>
                                <label style={{ display: "block", fontSize: 10, color: "var(--text-secondary)", marginBottom: 4 }}>Tipo Recurso</label>
                                <select name="resource_type" required style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: "1px solid var(--border-normal)", background: "var(--bg-surface)", color: "var(--foreground)"}}>
                                    <option value="AI_RUNS">Consultas IA (AI_RUNS)</option>
                                    <option value="ASYNC_JOBS">Ejecuciones Automáticas (ASYNC_JOBS)</option>
                                </select>
                            </div>
                            <div style={{ flex: 1 }}>
                                <label style={{ display: "block", fontSize: 10, color: "var(--text-secondary)", marginBottom: 4 }}>Límite Mensual</label>
                                <input type="number" name="limit_value" required defaultValue={100} style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: "1px solid var(--border-normal)", background: "var(--bg-surface)", color: "var(--foreground)"}} />
                            </div>
                            <div style={{ flex: 1 }}>
                                <label style={{ display: "block", fontSize: 10, color: "var(--text-secondary)", marginBottom: 4 }}>Threshold de Alerta (%)</label>
                                <input type="number" name="alert_threshold_percent" required defaultValue={80} max={100} min={1} style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: "1px solid var(--border-normal)", background: "var(--bg-surface)", color: "var(--foreground)"}} />
                            </div>
                            <button type="submit" style={{ padding: "10px 16px", borderRadius: 8, background: T.violet, color: "#fff", border: "none", cursor: "pointer", fontSize: 12, fontWeight: 700 }}>
                                Guardar Cuota
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </EnterprisePageTemplate>
    );
}
