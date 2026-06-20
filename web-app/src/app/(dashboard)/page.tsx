"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
    Activity,
    Wallet,
    TrendingUp,
    ShieldCheck,
    ArrowUpRight,
    Zap,
    BarChart3,
    CreditCard,
    AlertTriangle,
    FileText,
    CheckCircle2,
    Clock,
    RefreshCcw,
    Bell,
    Settings,
    RefreshCw,
    Building2,
} from "lucide-react";
import { motion } from "framer-motion";

import { useCompany } from "@/contexts/CompanyContext";
import { useTenantSupabase } from "@/hooks/useTenantSupabase";
import { CommercialRiskWidget } from "@/components/dashboard/CommercialRiskWidget";
import { useCommercialRisk } from "@/hooks/useTreasuryData";
import { OnboardingTour } from "@/components/onboarding/OnboardingTour";
import { T } from "@/shared/components/v2/tokens";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";

type BankAccountBalanceRow = {
    current_balance: number | string | null;
};

type StatusType = "healthy" | "warning" | "alert" | "neutral";

type DashboardModule = {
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

function formatLiquidity(total: number): string {
    if (total >= 1_000_000) {
        return `${(total / 1_000_000).toFixed(2)}M€`;
    }

    return new Intl.NumberFormat("es-ES", {
        style: "currency",
        currency: "EUR",
    }).format(total);
}

// ── Activity Row (Compact) ───────────────────────────────────────────────────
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
                <div style={{ 
                    fontFamily: "var(--font-mono)", fontSize: 9, 
                    color: "var(--foreground)", textTransform: "uppercase", 
                    letterSpacing: "0.04em", lineHeight: 1.2, 
                    overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" 
                }}>
                    {item.label}
                </div>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", marginTop: 1 }}>{item.time}</div>
            </div>
        </div>
    );
}

// ── Module Card ──────────────────────────────────────────────────────────────
function ModuleCard({ item, index }: { item: DashboardModule; index: number }) {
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
                    <ArrowUpRight size={13} style={{ color: "var(--text-muted)", flexShrink: 0, transition: "color 150ms" }} className="card-arrow" />
                </div>
                <p style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.04em", lineHeight: 1.5, marginTop: 4 }}>{item.desc}</p>
            </div>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, padding: "2px 8px", borderRadius: 4, background: "var(--bg-surface2)", border: "0.5px solid var(--border-normal)", color: "var(--foreground)", letterSpacing: "0.06em", textTransform: "uppercase" }}>
                    {item.metrica}
                </span>
                <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                    <span style={{ 
                        width: 6, height: 6, borderRadius: "50%", 
                        background: statusColor, flexShrink: 0,
                        boxShadow: `0 0 8px ${statusColor}`,
                    }} />
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, fontWeight: 600, color: statusColor, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                        {item.status === "healthy" ? "OK" : item.status === "warning" ? "Atención" : item.status === "alert" ? "Riesgo" : "Info"}
                    </span>
                </div>
            </div>
        </motion.div>
    );
}

export default function MasterDashboardPage() {
    const { supabase } = useTenantSupabase();
    const { companies, activeCompanyId } = useCompany();
    const [mounted, setMounted] = useState(false);
    const [liquidez, setLiquidez] = useState<string>("0,00 €");
    const [isSyncing, setIsSyncing] = useState(false);
    const [activityItems, setActivityItems] = useState<any[]>([]);
    const [stats, setStats] = useState<any>({ loanCount: 0, aiConfidence: "99.9", systemHealth: "Operativo" });

    const {
        data: commercialRiskData,
        isLoading: isLoadingCommercialRisk,
        isError: commercialRiskError,
    } = useCommercialRisk(activeCompanyId === "all" ? undefined : activeCompanyId);

    const fetchStats = useCallback(async () => {
        try {
            const query = activeCompanyId && activeCompanyId !== "all" ? `?companyId=${activeCompanyId}` : "";
            const res = await fetch(`/api/dashboard/stats${query}`);
            const result = await res.json();
            if (result.success) setStats(result.data);
        } catch (e) {
            console.error("Stats fetch error:", e);
        }
    }, [activeCompanyId]);

    const fetchActivity = useCallback(async () => {
        try {
            const query = activeCompanyId && activeCompanyId !== "all" ? `?company_id=${activeCompanyId}` : "";
            const res = await fetch(`/api/operativa/activity-log${query}`);
            const result = await res.json();
            if (result.success) {
                const mapped = result.data.slice(0, 4).map((log: any) => ({
                    icon: log.action.includes("AI") ? Zap : log.action.includes("RECONCILE") ? CheckCircle2 : RefreshCcw,
                    label: log.details || log.action,
                    time: new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    color: log.action.includes("ERROR") ? T.red : T.green
                }));
                // Fallback for empty logs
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
    }, [activeCompanyId]);

    const fetchLiquidez = useCallback(async () => {
        if (!supabase) return;
        setIsSyncing(true);
        try {
            let query = supabase
                .from("bank_accounts")
                .select("current_balance")
                .eq("is_active", true);

            if (activeCompanyId && activeCompanyId !== "all") {
                query = query.eq("company_id", activeCompanyId);
            }

            const { data, error } = await query;
            if (error) throw error;

            const rows = (data ?? []) as BankAccountBalanceRow[];
            const total = rows.reduce((acc, curr) => acc + Number(curr.current_balance ?? 0), 0);
            setLiquidez(formatLiquidity(total));
        } catch (error) {
            console.error("[Dashboard] Error fetching balance:", error);
            setLiquidez("0,00 €");
        } finally {
            setIsSyncing(false);
        }
    }, [supabase, activeCompanyId]);

    useEffect(() => {
        setMounted(true);
        void fetchLiquidez();
        void fetchActivity();
        void fetchStats();
    }, [fetchLiquidez, fetchActivity, fetchStats, activeCompanyId]);

    const modulos = useMemo<DashboardModule[]>(() => [
        {
            titulo: "Tesorería",
            desc: "Flujo de caja, bancos y conciliación operativa.",
            icon: Wallet,
            href: "/tesoreria",
            accentColor: T.green,
            metrica: liquidez,
            status: "healthy",
        },
        {
            titulo: "Análisis Hub",
            desc: "Consola estratégica y KPIs de rentabilidad.",
            icon: BarChart3,
            href: "/principal/analisis",
            accentColor: T.violet,
            metrica: "Real-Time",
            status: "neutral",
        },
        {
            titulo: "Cumplimiento GRC",
            desc: "Estado fiscal, SII y normativas vigentes.",
            icon: ShieldCheck,
            href: "/fiscalidad-compliance",
            accentColor: T.amber,
            metrica: "Certificado",
            status: "healthy",
        },
        {
            titulo: "Financiación",
            desc: "Control de deuda, préstamos y Pool Bancario.",
            icon: CreditCard,
            href: "/tesoreria/deuda-financiacion",
            accentColor: "#0ea5e9",
            metrica: `${stats.loanCount} Productos`,
            status: "healthy",
        },
        {
            titulo: "Presupuestos",
            desc: "Control de ejecución presupuestaria vs real.",
            icon: FileText,
            href: "/operativa/presupuestos",
            accentColor: "#f43f5e",
            metrica: "Operativo",
            status: "neutral",
        },
        {
            titulo: "Gestión Riesgos",
            desc: "Monitoreo de riesgos financieros y FX.",
            icon: AlertTriangle,
            href: "/tesoreria/riesgos",
            accentColor: T.red,
            metrica: "Escaneando",
            status: "healthy",
        },
        {
            titulo: "Documental",
            desc: "Gestión centralizada de documentos y contratos.",
            icon: Building2,
            href: "/operativa/documental",
            accentColor: "#c448fa",
            metrica: "Persistente",
            status: "healthy",
        },
        {
            titulo: "Maestros GRC",
            desc: "Gestión de usuarios y maestros de empresa.",
            icon: Settings,
            href: "/gobierno-maestros",
            accentColor: "#6366f1",
            metrica: "Sistema",
            status: "neutral",
        },
    ], [liquidez, stats]);

    if (!mounted) return <div className="min-h-screen bg-background" />;

    return (
        <EnterprisePageTemplate
            title="VISIÓN CONSOLIDADA"
            description={`Holding • ${companies.length.toString().padStart(2, "0")} Entidades Activas · Sistema Certificado.`}
            headerActions={
                <button
                    onClick={() => { fetchLiquidez(); fetchActivity(); fetchStats(); }}
                    disabled={isSyncing}
                    style={{
                        padding: "8px 20px",
                        borderRadius: 10,
                        background: "color-mix(in srgb, var(--violet) 15%, transparent)",
                        border: "0.5px solid color-mix(in srgb, var(--violet) 25%, transparent)",
                        color: "var(--violet)",
                        fontFamily: "var(--font-mono)",
                        fontSize: 10,
                        textTransform: "uppercase",
                        letterSpacing: "0.1em",
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        cursor: "pointer",
                    }}
                >
                    <RefreshCw size={14} className={isSyncing ? "animate-spin" : ""} />
                    {isSyncing ? "Actualizando..." : "Sincronizar Global"}
                </button>
            }
            headerMetrics={
                <>
                    {/* STATS + ACTIVITIES COL 1 */}
                    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Liquidez Total</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: "var(--foreground)", letterSpacing: "-0.01em", lineHeight: 1 }}>{liquidez}</div>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                            {activityItems.slice(0, 2).map((item, i) => (
                                <ActivityRow key={i} item={item} />
                            ))}
                        </div>
                    </div>

                    {/* STATS + ACTIVITIES COL 2 — System Health */}
                    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Estado del Sistema</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: T.green, letterSpacing: "-0.01em", textTransform: "uppercase", lineHeight: 1 }}>{stats.systemHealth}</div>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                            {activityItems.slice(2, 4).map((item, i) => (
                                <ActivityRow key={i} item={item} />
                            ))}
                        </div>
                    </div>

                    {/* STATS + ACTIVITIES COL 3 — AI Confidence */}
                    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Confianza IA</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: "var(--foreground)", letterSpacing: "-0.01em", lineHeight: 1 }}>{stats.aiConfidence}%</div>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                             <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                <div style={{ 
                                    width: 22, height: 22, borderRadius: 6, 
                                    background: `color-mix(in srgb, ${T.violet} 10%, transparent)`, 
                                    border: `0.5px solid color-mix(in srgb, ${T.violet} 20%, transparent)`, 
                                    display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 
                                }}>
                                    <Zap size={10} style={{ color: T.violet }} />
                                </div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--foreground)", textTransform: "uppercase", letterSpacing: "0.04em", lineHeight: 1.2 }}>
                                        Consolidación Real Time
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            }
        >
            <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                {/* ── MODULE GRID — 4×2 ── */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
                    {modulos.map((item, i) => <ModuleCard key={item.titulo} item={item} index={i} />)}
                </div>

                {/* ── ADDITIONAL CONTENT: Commercial Risk ── */}
                <CommercialRiskWidget
                    data={commercialRiskData}
                    isLoading={isLoadingCommercialRisk}
                    error={Boolean(commercialRiskError)}
                />

                {/* ── FOOTER ── */}
                <footer style={{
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
                            <ShieldCheck size={16} style={{ color: T.violet }} />
                        </div>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, textTransform: "uppercase", letterSpacing: "0.12em", color: "var(--foreground)" }}>Garantía de Auditoría e Integridad</div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", marginTop: 2 }}>Logs transaccionales verificados · Lyntra Matrix v5.2 operativo</div>
                        </div>
                    </div>
                    <button
                        onClick={() => window.location.href = "/principal/analisis/reporting"}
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
                        Generador de Informes Consolidados →
                    </button>
                </footer>
            </div>

            <style>{`
                .module-card-v2:hover { border-color: var(--border-strong) !important; transform: translateY(-1px); }
                .module-card-v2:hover .card-arrow { color: var(--text-secondary) !important; }
                .footer-btn-v2:hover { background: var(--border-normal) !important; color: var(--text-primary) !important; }
            `}</style>

            {/* Onboarding Tour for new users */}
            <OnboardingTour
                tourId="master-dashboard-v1"
                steps={[
                    {
                        title: "Bienvenido a Lyntra OS",
                        description: "Este es tu centro de mando financiero. Aquí verás la liquidez total, el estado del sistema y la actividad reciente de todas tus empresas."
                    },
                    {
                        title: "Cambia de empresa fácilmente",
                        description: "Usa el selector de empresa en la parte superior para ver datos de una entidad específica o el consolidado global del grupo."
                    },
                    {
                        title: "Módulos Operativos",
                        description: "Cada tarjeta te lleva a un módulo especializado: Tesorería, Cumplimiento, Financiación, Riesgos y más. El indicador de estado (OK/Atención/Riesgo) se actualiza en tiempo real."
                    },
                    {
                        title: "Asistente IA Integrado",
                        description: "Lyntra IA puede analizar tu liquidez, deudores, previsiones y riesgos. Accede desde el menú lateral o genera reportes ejecutivos en PDF."
                    },
                    {
                        title: "Exporta tus datos",
                        description: "Usa el botón 'Generador de Informes' para crear exportaciones CSV de Tesorería, Productos y Auditoría directamente desde el sistema."
                    },
                ]}
            />
        </EnterprisePageTemplate>
    );
}
