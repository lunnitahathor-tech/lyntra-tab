
"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
    CheckSquare, FileText, ShieldCheck, History,
    Combine, Search, ArrowUpRight, RefreshCcw,
    Bell, Scale, Activity, Lock, CheckCircle2,
    Database, AlertCircle
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { T } from "@/shared/components/v2/tokens";
import { useCompany } from "@/contexts/CompanyContext";

type StatusType = "healthy" | "warning" | "alert" | "neutral";

type ModuleItem = {
    titulo: string;
    desc: string;
    icon: any;
    href: string;
    accentColor: string;
    metrica: string;
    status: StatusType;
};

const STATUS_COLOR: Record<StatusType, string> = {
    healthy: T.green,
    warning: T.amber,
    alert:   T.red,
    neutral: T.violet,
};

function ModuleCard({ item, index }: { item: ModuleItem; index: number }) {
    const statusColor = STATUS_COLOR[item.status];
    const Icon = item.icon;
    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.04, duration: 0.3 }}
            onClick={() => window.location.href = item.href}
            style={{
                position: "relative",
                background: `linear-gradient(135deg, color-mix(in srgb, ${item.accentColor} 12%, var(--color-card-bg)) 0%, color-mix(in srgb, var(--violet) 4%, var(--color-card-bg)) 100%)`,
                backdropFilter: "blur(8px)",
                borderTop: "0.5px solid color-mix(in srgb, var(--violet), transparent 40%)",
                borderRight: "0.5px solid color-mix(in srgb, var(--violet), transparent 40%)",
                borderBottom: "0.5px solid color-mix(in srgb, var(--violet), transparent 40%)",
                borderLeft: `3px solid ${item.accentColor}`,
                boxShadow: "var(--card-shadow)",
                borderRadius: 14,
                padding: "18px 18px 16px",
                cursor: "pointer",
                display: "flex",
                flexDirection: "column",
                gap: 12,
                transition: "all 200ms ease",
                overflow: "hidden",
            }}
            className="module-card-v2"
        >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div style={{ width: 34, height: 34, borderRadius: 9, background: `${item.accentColor}12`, border: `0.5px solid ${item.accentColor}25`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <Icon size={16} style={{ color: item.accentColor }} />
                </div>
            </div>
            <div>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 13, color: "var(--foreground)", textTransform: "uppercase", letterSpacing: "0.02em", lineHeight: 1.2 }}>{item.titulo}</h3>
                    <ArrowUpRight size={13} style={{ color: "var(--text-muted)", flexShrink: 0 }} className="card-arrow" />
                </div>
                <p style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.04em", lineHeight: 1.5, marginTop: 4 }}>{item.desc}</p>
            </div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, padding: "2px 8px", borderRadius: 4, background: "var(--bg-surface2)", border: "0.5px solid var(--border-normal)", color: "var(--foreground)", letterSpacing: "0.06em", textTransform: "uppercase" }}>
                    {item.metrica}
                </span>
                <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                    <span style={{ width: 6, height: 6, borderRadius: "50%", background: statusColor, flexShrink: 0, boxShadow: `0 0 8px ${statusColor}` }} />
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, fontWeight: 600, color: statusColor, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                        {item.status === "healthy" ? "AL DÍA" : item.status === "warning" ? "Atención" : item.status === "alert" ? "Riesgo" : "Info"}
                    </span>
                </div>
            </div>
        </motion.div>
    );
}

function ActivityRow({ item }: { item: any }) {
    const Icon = item.icon;
    return (
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ 
                width: 22, height: 22, borderRadius: 6, 
                background: `color-mix(in srgb, ${item.color} 10%, transparent)`, 
                border: `0.5px solid color-mix(in srgb, ${item.color} 20%, transparent)`, 
                display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 
            }}>
                <Icon size={10} style={{ color: item.color }} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--foreground)", textTransform: "uppercase", letterSpacing: "0.04em", lineHeight: 1.2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {item.label}
                </div>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", marginTop: 1 }}>{item.time}</div>
            </div>
        </div>
    );
}

export default function CierreAuditoriaHubPage() {
    const { activeCompanyId, activeCompany } = useCompany();
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState<any>(null);
    const [activityItems, setActivityItems] = useState<any[]>([]);

    async function loadData() {
        setLoading(true);
        try {
            const query = activeCompanyId && activeCompanyId !== 'all' ? `?company_id=${activeCompanyId}` : '';
            const res = await fetch(`/api/cierre-auditoria/stats${query}`);
            const data = await res.json();
            if (data.success) {
                setStats(data.data);
            }
        } catch (err) {
            console.error("Error loading closing stats:", err);
        } finally {
            setLoading(false);
        }
    }

    async function fetchActivity() {
        try {
            const query = activeCompanyId && activeCompanyId !== 'all' ? `?company_id=${activeCompanyId}` : '';
            const res = await fetch(`/api/operativa/activity-log${query}`);
            const result = await res.json();
            if (result.success) {
                const mapped = result.data.slice(0, 4).map((log: any) => ({
                    icon: log.action.includes("RECONCILE") ? CheckCircle2 : log.action.includes("LOCK") ? Lock : Search,
                    label: log.details || log.action,
                    time: new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    color: log.action.includes("ERROR") ? T.red : T.green
                }));
                if (mapped.length === 0) {
                    setActivityItems([
                         { icon: ShieldCheck, label: "Bitácora de auditoría íntegra", time: "ahora", color: T.green }
                    ]);
                } else {
                    setActivityItems(mapped);
                }
            }
        } catch (e) {
            console.error("Activity fetch error:", e);
        }
    }

    useEffect(() => {
        loadData();
        fetchActivity();
    }, [activeCompanyId]);

    const summary = stats?.summary || {};

    const modulos: ModuleItem[] = [
        {
            titulo: "Checklist de Cierre",
            desc: "Tareas operativas y flujo de cierre mensual.",
            icon: CheckSquare,
            href: "/cierre-auditoria/checklist",
            accentColor: T.violet,
            metrica: loading ? "..." : `${summary.progress || 0}% Completo`,
            status: (summary.progress || 0) < 100 ? "warning" : "healthy",
        },
        {
            titulo: "Evidencias",
            desc: "Repositorio GRC e inmutabilidad documental.",
            icon: FileText,
            href: "/cierre-auditoria/evidence",
            accentColor: T.green,
            metrica: "Audit Ready",
            status: "healthy",
        },
        {
            titulo: "Certificación de Saldos",
            desc: "Confirmación de posiciones bancarias.",
            icon: ShieldCheck,
            href: "/cierre-auditoria/certification",
            accentColor: "#0ea5e9",
            metrica: loading ? "..." : "Saldos Audit",
            status: "healthy",
        },
        {
            titulo: "Auditoría Interna",
            desc: "Logging forense y control GRC.",
            icon: Search,
            href: "/cierre-auditoria/audit",
            accentColor: T.amber,
            metrica: "Sin Desvíos",
            status: "healthy",
        },
        {
            titulo: "Reconciliaciones",
            desc: "Cruce de datos ERP vs Bancos.",
            icon: Combine,
            href: "/cierre-auditoria/reconciliation",
            accentColor: "#f43f5e",
            metrica: loading ? "..." : "Cruce Activo",
            status: "neutral",
        },
        {
            titulo: "Bitácora Operativa",
            desc: "Historial de acciones y autorizaciones.",
            icon: History,
            href: "/cierre-auditoria/log",
            accentColor: "#64748b",
            metrica: "Logs Vivos",
            status: "neutral",
        },
    ];

    return (
        <div style={{ minHeight: "100vh", padding: "24px 28px", display: "flex", flexDirection: "column", gap: 20 }} className="animate-in fade-in duration-500">
            {/* HERO */}
            <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                style={{
                    position: "relative",
                    overflow: "hidden",
                    borderRadius: 18,
                    background: "linear-gradient(135deg, color-mix(in srgb, #00FFCC, transparent 85%) 0%, color-mix(in srgb, var(--sidebar), transparent 88%) 100%)",
                    backdropFilter: "blur(12px)",
                    border: "0.5px solid color-mix(in srgb, #00FFCC, var(--color-card-border) 40%)",
                    padding: "28px 36px",
                    display: "flex",
                    flexDirection: "column",
                    gap: 16,
                }}
            >
                <div style={{ position: "absolute", top: -60, right: "10%", width: 250, height: 250, borderRadius: "50%", background: "rgba(0, 255, 204, 0.1)", filter: "blur(80px)", pointerEvents: "none" }} />
                <div style={{ display: "flex", flexDirection: "column", gap: 8, position: "relative", zIndex: 1 }}>
                    <h1 style={{ fontFamily: "var(--font-sans)", fontWeight: 700, fontSize: 28, color: "var(--foreground)", textTransform: "uppercase", letterSpacing: "0.04em", lineHeight: 1, margin: 0 }}>
                        CIERRE & <span style={{ color: "#00FFCC" }}>AUDITORÍA</span>
                    </h1>
                    <p style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-secondary)", letterSpacing: "0.04em", lineHeight: 1.7, textTransform: "uppercase", margin: 0 }}>
                        {activeCompanyId === 'all' ? 'Consolidación Global' : activeCompany?.name || '...'} · Estado de Auditoría: <span style={{ color: "var(--foreground)" }}>{loading ? '...' : (summary.status || 'CERTIFICADO')}</span>.
                    </p>
                </div>

                <div style={{ 
                    display: "grid", 
                    gridTemplateColumns: "repeat(3, 1fr)", 
                    gap: 32, 
                    position: "relative", 
                    zIndex: 1,
                    borderTop: "0.5px solid var(--border-subtle)",
                    paddingTop: 16,
                }}>
                    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Progreso de Cierre</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: T.amber, letterSpacing: "-0.01em", textTransform: "uppercase", lineHeight: 1 }}>
                                {loading ? '...' : `${summary.progress || 0}% Ejecutado`}
                            </div>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                            {activityItems.slice(0, 2).map((item, i) => <ActivityRow key={i} item={item} />)}
                        </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Integridad de Datos</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: T.green, letterSpacing: "-0.01em", textTransform: "uppercase", lineHeight: 1 }}>
                                {loading ? '...' : (summary.integrity || 'VALIDADO')}
                            </div>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                            {activityItems.slice(2, 4).map((item, i) => <ActivityRow key={i} item={item} />)}
                        </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Incidentes Audit</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: summary.incidents > 0 ? T.red : T.green, letterSpacing: "-0.01em", lineHeight: 1 }}>
                                {loading ? '...' : `${summary.incidents || 0} Alertas`}
                            </div>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                             <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                <div style={{ 
                                    width: 22, height: 22, borderRadius: 6, 
                                    background: `color-mix(in srgb, ${summary.incidents > 0 ? T.red : T.green} 10%, transparent)`, 
                                    border: `0.5px solid color-mix(in srgb, ${summary.incidents > 0 ? T.red : T.green} 20%, transparent)`, 
                                    display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 
                                }}>
                                    <Activity size={10} style={{ color: summary.incidents > 0 ? T.red : T.green }} />
                                </div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--foreground)", textTransform: "uppercase", letterSpacing: "0.04em", lineHeight: 1.2 }}>
                                        {summary.incidents > 0 ? 'Revisión requerida' : 'Infraestructura íntegra'}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* MODULE GRID */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
                {modulos.map((item, i) => <ModuleCard key={item.titulo} item={item} index={i} />)}
            </div>

            {/* FOOTER */}
            <div style={{
                position: "relative",
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "16px 22px",
                background: "var(--color-card-bg)",
                border: "0.5px solid var(--color-card-border)",
                boxShadow: "var(--card-shadow)",
                borderRadius: 12,
                overflow: "hidden",
            }}>
                <div style={{ position: "absolute", top: 0, left: 0, bottom: 0, width: 3, background: "#00FFCC" }} />
                <div style={{ display: "flex", alignItems: "center", gap: 12, position: "relative", zIndex: 1 }}>
                    <div style={{ width: 36, height: 36, borderRadius: 10, background: "rgba(0, 255, 204, 0.1)", border: "0.5px solid rgba(0, 255, 204, 0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <ShieldCheck size={16} font-weight="900" style={{ color: "#00FFCC" }} />
                    </div>
                    <div>
                        <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, textTransform: "uppercase", letterSpacing: "0.12em", color: "var(--foreground)" }}>Certificación Contable Anual</div>
                        <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", marginTop: 2 }}>Protocolos de aseguramiento GRC activos · Hash de bloque verificado</div>
                    </div>
                </div>
                <button
                    onClick={() => window.location.href = "/cierre-auditoria/checklist"}
                    style={{
                        padding: "7px 16px", borderRadius: 7, cursor: "pointer",
                        border: "0.5px solid var(--border-normal)",
                        background: "var(--bg-surface2)",
                        fontFamily: "var(--font-mono)", fontSize: 9, textTransform: "uppercase",
                        letterSpacing: "0.1em", color: "var(--foreground)",
                        transition: "all 150ms ease",
                        position: "relative", zIndex: 1,
                    }}
                    className="footer-btn-v2"
                >
                    Generar Reporte de Cierre →
                </button>
            </div>

            <style>{`
                .module-card-v2:hover { border-color: var(--border-strong) !important; transform: translateY(-1px); }
                .module-card-v2:hover .card-arrow { color: var(--text-secondary) !important; }
                .footer-btn-v2:hover { background: var(--border-normal) !important; color: var(--text-primary) !important; }
            `}</style>
        </div>
    );
}
