"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
    BarChart3, ArrowUpRight, Landmark, Target, ShieldCheck, 
    TrendingUp, UploadCloud, FileSpreadsheet, FileText, 
    RefreshCcw, Download, Plus, AlertTriangle, CheckCircle2, Sparkles,
    Activity, Clock
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

import { T } from "@/shared/components/v2/tokens";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { useBudgetStats } from "@/hooks/useBudgetStats";

type StatusType = "healthy" | "warning" | "alert" | "neutral";

type BudgetModule = {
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

function ModuleCard({ item, index }: { item: BudgetModule; index: number }) {
    const statusColor = STATUS_COLOR[item.status];
    const Icon = item.icon;
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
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
                        {item.status === "healthy" ? "Correcto" : item.status === "warning" ? "Atención" : item.status === "alert" ? "Riesgo" : "Info"}
                    </span>
                </div>
            </div>
        </motion.div>
    );
}

function ActivityRow({ label, time, color, icon: Icon }: any) {
    return (
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ 
                width: 22, height: 22, borderRadius: 6, 
                background: `color-mix(in srgb, ${color} 10%, transparent)`, 
                border: `0.5px solid color-mix(in srgb, ${color} 20%, transparent)`, 
                display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 
            }}>
                <Icon size={10} style={{ color }} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "white", textTransform: "uppercase", letterSpacing: "0.04em", lineHeight: 1.2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {label}
                </div>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "rgba(255,255,255,0.5)", marginTop: 1 }}>{time}</div>
            </div>
        </div>
    );
}

export default function PresupuestosHub() {
    const { stats, loading } = useBudgetStats();
    
    const fmt = (num: number) => new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(num);

    const modulos: BudgetModule[] = [
        {
            titulo: "Analítica de Ejecución",
            desc: "Seguimiento en tiempo real del consumo de presupuesto OPEX.",
            icon: BarChart3,
            href: "/operativa/presupuestos/analitica",
            accentColor: T.violet,
            metrica: `${fmt(stats.totalConsumed)} Ejec.`,
            status: stats.totalBudget > 0 ? "healthy" : "neutral",
        },
        {
            titulo: "Carga de Presupuestos",
            desc: "Importación masiva de líneas y centros de coste desde ERP.",
            icon: UploadCloud,
            href: "/operativa/presupuestos/carga",
            accentColor: "#0ea5e9",
            metrica: `${stats.pendingVersions} Pendientes`,
            status: stats.pendingVersions > 0 ? "warning" : "healthy",
        },
        {
            titulo: "Departamentos / CC",
            desc: "Gestión por centros de coste y áreas funcionales de la empresa.",
            icon: Landmark,
            href: "/operativa/presupuestos/departamentos",
            accentColor: T.green,
            metrica: `${stats.activePlans} Planes Activos`,
            status: "neutral",
        },
        {
            titulo: "Clientes / Proyectos",
            desc: "Presupuestos asignados a carteras de clientes y proyectos llave en mano.",
            icon: Target,
            href: "/operativa/presupuestos/clientes",
            accentColor: T.amber,
            metrica: "0.0M Pipe",
            status: "neutral",
        },
    ];

    if (loading) {
        return (
            <EnterprisePageTemplate title="PRESUPUESTOS" description="Sincronizando con el motor de cálculo..." breadcrumb={["Operatva", "Presupuestos"]} status="loading">
                 <div className="h-[60vh] flex flex-col items-center justify-center opacity-40">
                    <div className="h-12 w-12 rounded-2xl border-2 border-dashed border-violet-500 animate-spin" />
                    <p className="mt-4 text-[10px] font-black uppercase tracking-widest text-violet-400">Budget_Engine_Sync</p>
                </div>
            </EnterprisePageTemplate>
        );
    }

    return (
        <EnterprisePageTemplate
            title="GOBIERNO PRESUPUESTARIO"
            description="Control de ejecución presupuestaria, OPEX y CAPEX por centros de coste. Ejercicio Fiscal Real."
            breadcrumb={["Operativa", "Presupuestos"]}
            headerMetrics={
                <>
                    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Presupuesto Aprobado (G)</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: "white", letterSpacing: "-0.01em", lineHeight: 1 }}>{fmt(stats.totalBudget)}</div>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                             <ActivityRow label="Motor v5.2 Sincronizado" time="Tiempo Real" color={T.green} icon={RefreshCcw} />
                        </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Ejecución Consolidada</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: T.green, letterSpacing: "-0.01em", textTransform: "uppercase", lineHeight: 1 }}>{stats.consumptionPercentage.toFixed(1)}% Consumido</div>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                             <ActivityRow label={`Ejecutado: ${fmt(stats.totalConsumed)}`} time="Suma de alocaciones" color={T.violet} icon={TrendingUp} />
                        </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Estado de Versiones</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: stats.pendingVersions > 0 ? T.amber : T.green, letterSpacing: "-0.01em", lineHeight: 1 }}>{stats.pendingVersions} Borradores</div>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                             <ActivityRow label="Carga batch disponible" time="Update pendiente" color={T.amber} icon={UploadCloud} />
                        </div>
                    </div>
                </>
            }
        >
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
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
                    border: "0.5px solid var(--border-normal)",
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
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, textTransform: "uppercase", letterSpacing: "0.12em", color: "white" }}>Integridad Presupuestaria Matrix Verified</div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", marginTop: 2 }}>Logs de auditoría verificados · Motor de conciliación v5.2 activo · Re-forecasting dinámico compatible con ERP</div>
                        </div>
                    </div>
                    <button
                        onClick={() => window.location.href = "/operativa/presupuestos/analitica"}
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
                        Generar Informe de Desviación →
                    </button>
                </div>
            </div>

            <style>{`
                .module-card-v2:hover { border-color: ${T.violet} !important; transform: translateY(-1px); }
                .module-card-v2:hover .card-arrow { color: white !important; }
                .footer-btn-v2:hover { background: var(--foreground) !important; color: var(--background) !important; }
            `}</style>
        </EnterprisePageTemplate>
    );
}
