"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
    FolderTree, BarChart3, Inbox, SearchCode, Workflow, 
    ShieldEllipsis, Link2, Clock7, ArrowUpRight, Activity, 
    Briefcase, FileText, CheckCircle2, AlertTriangle, 
    Zap, RefreshCcw, Plus, Search, Sparkles
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

import { T } from "@/shared/components/v2/tokens";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { useDocumentalStats } from "@/hooks/useDocumental";

type StatusType = "healthy" | "warning" | "alert" | "neutral";

type DocModule = {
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

function ModuleCard({ item, index }: { item: DocModule; index: number }) {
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
                background: `linear-gradient(135deg, color-mix(in srgb, ${item.accentColor} 8%, var(--color-card-bg)) 0%, color-mix(in srgb, var(--violet) 4%, var(--color-card-bg)) 100%)`,
                backdropFilter: "blur(12px)",
                borderTop: "0.5px solid color-mix(in srgb, var(--violet), transparent 60%)",
                borderRight: "0.5px solid color-mix(in srgb, var(--violet), transparent 60%)",
                borderBottom: "0.5px solid color-mix(in srgb, var(--violet), transparent 60%)",
                borderLeft: `3.5px solid ${item.accentColor}`,
                boxShadow: "var(--card-shadow)",
                borderRadius: 14,
                padding: "20px 18px 18px",
                cursor: "pointer",
                display: "flex",
                flexDirection: "column",
                gap: 14,
                transition: "all 200ms cubic-bezier(0.4, 0, 0.2, 1)",
                overflow: "hidden",
            }}
            className="module-card-v2"
        >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div style={{ 
                    width: 36, height: 36, borderRadius: 10, 
                    background: `color-mix(in srgb, ${item.accentColor} 15%, transparent)`, 
                    border: `0.5px solid color-mix(in srgb, ${item.accentColor} 30%, transparent)`, 
                    display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 
                }}>
                    <Icon size={18} style={{ color: item.accentColor }} />
                </div>
            </div>
            <div>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <h3 style={{ 
                        fontFamily: "var(--font-sans)", fontWeight: 800, fontSize: 13, 
                        color: "var(--foreground)", textTransform: "uppercase", 
                        letterSpacing: "0.02em", lineHeight: 1.2 
                    }}>{item.titulo}</h3>
                    <ArrowUpRight size={13} style={{ color: "var(--text-muted)", flexShrink: 0 }} className="card-arrow" />
                </div>
                <p style={{ 
                    fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-secondary)", 
                    textTransform: "uppercase", letterSpacing: "0.04em", lineHeight: 1.5, marginTop: 4 
                }}>{item.desc}</p>
            </div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "auto" }}>
                <span style={{ 
                    fontFamily: "var(--font-mono)", fontSize: 9, padding: "3px 10px", 
                    borderRadius: 5, background: "var(--bg-surface2)", 
                    border: "0.5px solid var(--border-normal)", color: "var(--foreground)", 
                    letterSpacing: "0.06em", textTransform: "uppercase" 
                }}>
                    {item.metrica}
                </span>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ 
                        width: 7, height: 7, borderRadius: "50%", background: statusColor, 
                        flexShrink: 0, boxShadow: `0 0 10px ${statusColor}` 
                    }} />
                    <span style={{ 
                        fontFamily: "var(--font-mono)", fontSize: 9, fontWeight: 700, 
                        color: statusColor, textTransform: "uppercase", letterSpacing: "0.07em" 
                    }}>
                        {item.status === "healthy" ? "OK" : item.status === "warning" ? "Bandeja" : item.status === "alert" ? "Error" : "Info"}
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
                width: 24, height: 24, borderRadius: 7, 
                background: `color-mix(in srgb, ${item.color} 10%, transparent)`, 
                border: `0.5px solid color-mix(in srgb, ${item.color} 20%, transparent)`, 
                display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 
            }}>
                <Icon size={12} style={{ color: item.color }} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ 
                    fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--foreground)", 
                    textTransform: "uppercase", letterSpacing: "0.04em", lineHeight: 1.2, 
                    overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" 
                }}>
                    {item.label}
                </div>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", marginTop: 1 }}>{item.time}</div>
            </div>
        </div>
    );
}

export default function GestionDocumentalHub() {
    const { data: stats } = useDocumentalStats();
    
    // Updated modules according to user request
    const modulos: DocModule[] = [
        {
            titulo: "Analítica",
            desc: "Analítica avanzada de volumen y tipología documental.",
            icon: BarChart3,
            href: "/operativa/documental/dashboard",
            accentColor: T.violet,
            metrica: `${(stats.totalFiles / 1000).toFixed(1)}K Docs`,
            status: "healthy",
        },
        {
            titulo: "Repositorio",
            desc: "Explorador universal de documentos con metadatos.",
            icon: FolderTree,
            href: "/operativa/documental/documentos",
            accentColor: "#0ea5e9",
            metrica: "V.5.1 Live",
            status: "healthy",
        },
        {
            titulo: "Captura",
            desc: "Recepción de archivos, OCR y clasificación automática.",
            icon: Inbox,
            href: "/operativa/documental/bandeja-entrada",
            accentColor: T.green,
            metrica: `${stats.pendingOcr} Pend.`,
            status: "warning",
        },
        {
            titulo: "Expedientes",
            desc: "Agrupaciones lógicas de documentos por expediente.",
            icon: Briefcase,
            href: "/operativa/documental/expedientes",
            accentColor: T.amber,
            metrica: "124 Activos", // Real metrics would come from another service
            status: "neutral",
        },
        {
            titulo: "Búsqueda",
            desc: "Motor de búsqueda con IA sobre contenido documental.",
            icon: SearchCode,
            href: "/operativa/documental/busqueda-avanzada",
            accentColor: T.red,
            metrica: "AI Eng. Active",
            status: "healthy",
        },
        {
            titulo: "Procesos",
            desc: "Gestión de aprobaciones y firma electrónica digital.",
            icon: Workflow,
            href: "/operativa/documental/workflows",
            accentColor: "#6366f1",
            metrica: "4 Pend. Firma",
            status: "warning",
        },
        {
            titulo: "Gobierno",
            desc: "Matriz de seguridad, auditoría y control de acceso.",
            icon: ShieldEllipsis,
            href: "/operativa/documental/permisos",
            accentColor: "#f43f5e",
            metrica: "Hardened",
            status: "healthy",
        },
        {
            titulo: "Conexiones",
            desc: "Sincronización con SharePoint, S3 y Google Drive.",
            icon: Link2,
            href: "/operativa/documental/conexiones-externas",
            accentColor: "#c448fa",
            metrica: `${stats.totalSize.toFixed(1)} TB Sync`,
            status: "healthy",
        },
    ];

    const activityItems = [
        { icon: Zap,          label: "OCR completado: Factura_Marzo_A2.pdf",   time: "hace 2 min",  color: T.green  },
        { icon: AlertTriangle, label: "Error de sync en SharePoint [HR]",     time: "hace 12 min", color: T.red    },
        { icon: RefreshCcw,    label: "Indexación global de Q1 finalizada",   time: "hace 45 min", color: "#38bdf8" },
        { icon: FileText,      label: "Nueva versión: Política GRC v2.4",     time: "hace 2h",     color: T.violet },
        { icon: CheckCircle2,  label: "Expediente #402 cerrado por Auditoría", time: "hace 4h",     color: T.green  },
    ];

    return (
        <EnterprisePageTemplate
            title="GESTIÓN DOCUMENTAL"
            description="Metadata Hub, Conectores Cloud & Capa de Workflows GRC. Enterprise Intelligence."
            headerActions={
                <div style={{ display: "flex", gap: 12 }}>
                    <div style={{ position: "relative" }}>
                        <Search size={14} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
                        <input 
                            placeholder="BUSCAR DOCUMENTO..." 
                            style={{
                                height: 42, width: 260, borderRadius: 12, background: "var(--bg-surface2)", 
                                border: "0.5px solid var(--border-normal)",
                                paddingLeft: 38, fontSize: 10, fontFamily: "var(--font-mono)", textTransform: "uppercase", 
                                letterSpacing: "0.06em", outline: "none", color: "var(--foreground)",
                                transition: "all 150ms border-color"
                            }}
                            className="search-input-v2"
                        />
                    </div>
                    <button style={{
                        height: 42, padding: "0 20px", borderRadius: 12, background: T.violet, color: "white", 
                        fontFamily: "var(--font-mono)", fontSize: 10, fontWeight: 700, textTransform: "uppercase", 
                        letterSpacing: "0.06em", display: "flex", alignItems: "center", gap: 10, cursor: "pointer", 
                        border: "none", boxShadow: `0 4px 12px color-mix(in srgb, var(--violet) 30%, transparent)`
                    }}>
                        <Plus size={16} /> Subir Archivo
                    </button>
                </div>
            }
            headerMetrics={
                <>
                    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                        <div style={{ paddingLeft: 4 }}>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.12em", marginBottom: 6 }}>Documentos Indexados</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 24, fontWeight: 800, color: "var(--foreground)", letterSpacing: "-0.01em", lineHeight: 1 }}>
                                {stats.totalFiles.toLocaleString()} Archivos
                            </div>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                            {activityItems.slice(0, 2).map((item, i) => <ActivityRow key={i} item={item} />)}
                        </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                        <div style={{ paddingLeft: 4 }}>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.12em", marginBottom: 6 }}>Uso de Almacenamiento</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 24, fontWeight: 800, color: T.violet, letterSpacing: "-0.01em", textTransform: "uppercase", lineHeight: 1 }}>
                                {stats.totalSize.toFixed(1)} TB ({stats.capacityUsed}% Cap.)
                            </div>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                            {activityItems.slice(2, 4).map((item, i) => <ActivityRow key={i} item={item} />)}
                        </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                        <div style={{ paddingLeft: 4 }}>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.12em", marginBottom: 6 }}>Bandeja de Ingesta</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 24, fontWeight: 800, color: T.amber, letterSpacing: "-0.01em", lineHeight: 1 }}>
                                {stats.pendingOcr} Pendientes OCR
                            </div>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                            {activityItems.slice(4, 5).map((item, i) => <ActivityRow key={i} item={item} />)}
                        </div>
                    </div>
                </>
            }
        >
            <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                {/* MODULE GRID */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
                    {modulos.map((item, i) => <ModuleCard key={item.titulo} item={item} index={i} />)}
                </div>

                {/* FOOTER */}
                <div style={{
                    position: "relative",
                    display: "flex", alignItems: "center", justifyContent: "space-between",
                    padding: "18px 24px",
                    background: "var(--color-card-bg)",
                    border: "0.5px solid var(--color-card-border)",
                    boxShadow: "var(--card-shadow)",
                    borderRadius: 14,
                    overflow: "hidden",
                }}>
                    <div style={{ position: "absolute", top: 0, left: 0, bottom: 0, width: 4, background: T.violet }} />
                    <div style={{ display: "flex", alignItems: "center", gap: 14, position: "relative", zIndex: 1 }}>
                        <div style={{ 
                            width: 38, height: 38, borderRadius: 10, 
                            background: "rgba(124, 92, 252, 0.1)", 
                            border: "0.5px solid rgba(124, 92, 252, 0.2)", 
                            display: "flex", alignItems: "center", justifyContent: "center" 
                        }}>
                            <Sparkles size={18} style={{ color: T.violet }} />
                        </div>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, textTransform: "uppercase", letterSpacing: "0.14em", color: "var(--foreground)", fontWeight: 700 }}>Motor de Ingesta Inteligente</div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", marginTop: 2 }}>Sync con SharePoint Activa · Engine OCR v4.2 · AI Metadata Extraction V5</div>
                        </div>
                    </div>
                    <button
                        onClick={() => window.location.href = "/operativa/documental/bandeja-entrada"}
                        style={{
                            padding: "8px 18px", borderRadius: 8, cursor: "pointer",
                            border: "0.5px solid var(--border-normal)",
                            background: "var(--bg-surface2)",
                            fontFamily: "var(--font-mono)", fontSize: 9, textTransform: "uppercase",
                            letterSpacing: "0.12em", color: "var(--foreground)",
                            transition: "all 200ms ease",
                            position: "relative", zIndex: 1,
                            fontWeight: 700
                        }}
                        className="footer-btn-v2"
                    >
                        Procesar Pendientes →
                    </button>
                </div>
            </div>

            <style>{`
                .module-card-v2:hover { 
                    border-color: color-mix(in srgb, var(--violet), transparent 30%) !important; 
                    transform: translateY(-2px); 
                    box-shadow: 0 12px 30px rgba(0,0,0,0.1);
                }
                .module-card-v2:hover .card-arrow { color: var(--foreground) !important; transform: translateX(2px) translateY(-2px); }
                .search-input-v2:focus { border-color: var(--violet) !important; background: var(--bg-surface1) !important; }
                .footer-btn-v2:hover { background: var(--border-normal) !important; color: var(--foreground) !important; transform: translateX(2px); }
            `}</style>
        </EnterprisePageTemplate>
    );
}
