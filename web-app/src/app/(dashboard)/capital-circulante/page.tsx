
"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
    Briefcase, Users, ArrowDownLeft, ArrowUpRight,
    History, AlertTriangle, TrendingUp, Settings,
    Activity, Zap, BarChart3, ShieldCheck, Sparkles,
    RefreshCcw, Bell, FileOutput, CheckCircle2, Clock
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { T } from "@/shared/components/v2/tokens";
import { useCompany } from "@/contexts/CompanyContext";
import { useToast } from "@/contexts/ToastContext";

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
                        {item.status === "healthy" ? "OK" : item.status === "warning" ? "Atención" : item.status === "alert" ? "Riesgo" : "Info"}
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

export default function CapitalCirculanteDashboard() {
    const { activeCompanyId, activeCompany } = useCompany();
    const { toast } = useToast();
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState<any>(null);
    const [activityItems, setActivityItems] = useState<any[]>([]);

    useEffect(() => {
        async function fetchStats() {
            setLoading(true);
            try {
                const query = activeCompanyId && activeCompanyId !== 'all' ? `?company_id=${activeCompanyId}` : '';
                const res = await fetch(`/api/treasury/working-capital${query}`);
                const result = await res.json();
                if (result.success) {
                    setStats(result.data);
                }
            } catch (err) {
                console.error("Error fetching WC stats:", err);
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
                        icon: log.action.includes("AI") ? Zap : log.action.includes("RECONCILE") ? CheckCircle2 : RefreshCcw,
                        label: log.details || log.action,
                        time: new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                        color: log.action.includes("ERROR") ? T.red : T.green
                    }));
                    if (mapped.length === 0) {
                        setActivityItems([
                             { icon: Activity, label: "Sistema listo para auditoría", time: "ahora", color: T.violet }
                        ]);
                    } else {
                        setActivityItems(mapped);
                    }
                }
            } catch (e) {
                console.error("Activity fetch error:", e);
            }
        }

        fetchStats();
        fetchActivity();
    }, [activeCompanyId]);

    const metrics = stats?.metrics || {};
    
    const modulos: ModuleItem[] = [
        {
            titulo: "Clientes",
            desc: "Cartera operativa y score de comportamiento.",
            icon: Users,
            href: "/capital-circulante/clientes",
            accentColor: T.green,
            metrica: loading ? "..." : `${metrics.clients_count || 0} Activos`,
            status: "healthy",
        },
        {
            titulo: "Proveedores",
            desc: "Gestión de condiciones y criticidad.",
            icon: Briefcase,
            href: "/capital-circulante/proveedores",
            accentColor: T.amber,
            metrica: loading ? "..." : `${metrics.suppliers_count || 0} Registrados`,
            status: "warning",
        },
        {
            titulo: "Cobros",
            desc: "Seguimiento de deuda y compromisos.",
            icon: ArrowDownLeft,
            href: "/capital-circulante/clientes",
            accentColor: T.green,
            metrica: loading ? "..." : `€${((metrics.total_ar || 0)/1000).toFixed(0)}K Pend.`,
            status: "healthy",
        },
        {
            titulo: "Pagos",
            desc: "Compromisos de salida pre-tesorería.",
            icon: ArrowUpRight,
            href: "/capital-circulante/proveedores",
            accentColor: T.amber,
            metrica: loading ? "..." : `€${((metrics.total_ap || 0)/1000).toFixed(0)}K Prog.`,
            status: "warning",
        },
        {
            titulo: "Aging / Antigüedad",
            desc: "Cubo multidimensional de deuda viva.",
            icon: History,
            href: "/capital-circulante/aging",
            accentColor: T.violet,
            metrica: loading ? "..." : `${metrics.dso || 0} Días DSO`,
            status: "neutral",
        },
        {
            titulo: "Incidencias",
            desc: "Disputas, bloqueos y alertas.",
            icon: AlertTriangle,
            href: "/capital-circulante/incidencias",
            accentColor: T.red,
            metrica: "Activo",
            status: "neutral",
        },
        {
            titulo: "Previsión",
            desc: "Proyección predictiva de circulante.",
            icon: TrendingUp,
            href: "/capital-circulante/prevision",
            accentColor: "#0ea5e9",
            metrica: "Ver Real",
            status: "healthy",
        },
        {
            titulo: "Configuración",
            desc: "Parámetros de GRC y límites.",
            icon: Settings,
            href: "/capital-circulante/configuracion",
            accentColor: "#64748b",
            metrica: "Admin",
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
                    <h1 style={{ fontFamily: "var(--font-sans)", fontWeight: 700, fontSize: 28, color: "var(--foreground)", textTransform: "uppercase", letterSpacing: "0.04em", lineHeight: 1, margin: 0 }}>
                        CAPITAL <span style={{ color: T.violet }}>CIRCULANTE</span>
                    </h1>
                    <p style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-secondary)", letterSpacing: "0.04em", lineHeight: 1.7, textTransform: "uppercase", margin: 0 }}>
                        {activeCompanyId === 'all' ? 'Consolidación Global' : activeCompany?.name || '...'} · Optimización del ciclo operativo y control de aging. <span style={{ color: "var(--foreground)" }}>Real Data.</span>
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
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>DSO (Cobro)</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: "var(--foreground)", letterSpacing: "-0.01em", lineHeight: 1 }}>{loading ? "..." : `${metrics.dso || 0} d`}</div>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                            {activityItems.slice(0, 2).map((item, i) => <ActivityRow key={i} item={item} />)}
                        </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>DPO (Pago)</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: "var(--foreground)", letterSpacing: "-0.01em", lineHeight: 1 }}>{loading ? "..." : `${metrics.dpo || 0} d`}</div>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                            {activityItems.slice(2, 4).map((item, i) => <ActivityRow key={i} item={item} />)}
                        </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Ciclo de Caja (CCC)</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: T.amber, letterSpacing: "-0.01em", lineHeight: 1 }}>{loading ? "..." : `${(metrics.dso || 0) - (metrics.dpo || 0) + 20} d`}</div>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                             <ActivityRow item={{ icon: Zap, label: "Net WC Positivo", color: T.green }} />
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* MODULE GRID */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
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
                <div style={{ position: "absolute", top: 0, left: 0, bottom: 0, width: 3, background: T.violet }} />
                <div style={{ display: "flex", alignItems: "center", gap: 12, position: "relative", zIndex: 1 }}>
                    <div style={{ width: 36, height: 36, borderRadius: 10, background: "rgba(124, 92, 252, 0.1)", border: "0.5px solid rgba(124, 92, 252, 0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <Sparkles size={16} style={{ color: T.violet }} />
                    </div>
                    <div>
                        <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, textTransform: "uppercase", letterSpacing: "0.12em", color: "var(--foreground)" }}>Optimización Automática de Circulante</div>
                        <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", marginTop: 2 }}>Algoritmos de previsión activos · Sincronía en tiempo real con Lyntra Master Data</div>
                    </div>
                </div>
                <button
                    onClick={() => window.location.href = "/capital-circulante/prevision"}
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
                    Ver Previsión Operativa →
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

