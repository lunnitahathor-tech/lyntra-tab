"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
    Link2,
    Plus,
    Cloud,
    FolderSync,
    Lock,
    Globe,
    Zap,
    RefreshCw,
    Network,
    ShieldCheck,
    Database,
    Activity,
    ArrowUpRight,
    Search,
    Monitor,
    Cpu
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

import { T } from "@/shared/components/v2/tokens";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { useDocumentalStats } from "@/hooks/useDocumental";

function ConnectorCard({ name, type, status, usage, color }: any) {
    return (
        <div style={{
            padding: "24px", background: "var(--bg-surface1)", 
            border: "0.5px solid var(--border-normal)", borderRadius: 20,
            display: "flex", flexDirection: "column", gap: 20,
            transition: "all 200ms ease", cursor: "pointer"
        }} className="connector-card-v2">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: `${color}10`, border: `0.5px solid ${color}20`, display: "flex", alignItems: "center", justifyContent: "center", color: color }}>
                    <Cloud size={24} />
                </div>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: T.green, fontWeight: 700, textTransform: "uppercase", padding: "3px 8px", background: `${T.green}10`, borderRadius: 99 }}>
                    {status}
                </span>
            </div>
            <div>
                <div style={{ fontSize: 14, fontWeight: 800, color: "var(--foreground)", textTransform: "uppercase", letterSpacing: "-0.01em" }}>{name}</div>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", marginTop: 2, letterSpacing: "0.05em" }}>{type}</div>
            </div>
            <div style={{ paddingTop: 16, borderTop: "0.5px solid var(--border-subtle)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ display: "flex", flexDirection: "column" }}>
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase" }}>Uso Actual</span>
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, fontWeight: 700, color: "var(--foreground)" }}>{usage}</span>
                </div>
                <button className="icon-btn-minimal" style={{ color: T.violet }}><ArrowUpRight size={16} /></button>
            </div>
        </div>
    );
}

export default function DocumentalConexiones() {
    const { data: stats } = useDocumentalStats();
    
    // In real mode, if no external connectors configured, we show only local or empty
    const connectors = [
        { name: 'Local Ledger Repository', type: 'INTERNAL STORAGE', status: 'ACTIVE', usage: `${(stats.totalSize * 1024).toFixed(1)} GB`, color: T.violet },
    ];

    return (
        <EnterprisePageTemplate
            title="CONECTORES EXTERNOS"
            description="Gestión de puntos de enlace con almacenamiento cloud y servicios de terceros."
            breadcrumb={[{ label: "DOCUMENTAL", href: "/operativa/documental" }, "CONEXIONES"]}
            headerActions={
                <button style={{
                    height: 48, padding: "0 24px", borderRadius: 14, background: T.violet, color: "white", 
                    fontFamily: "var(--font-mono)", fontSize: 10, fontWeight: 700, textTransform: "uppercase", 
                    letterSpacing: "0.08em", display: "flex", alignItems: "center", gap: 12, cursor: "pointer", 
                    border: "none", boxShadow: `0 8px 24px color-mix(in srgb, var(--violet) 25%, transparent)`
                }}>
                    <Plus size={18} /> Añadir Conector
                </button>
            }
        >
            <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 24 }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                    {/* CONNECTOR GRID */}
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 24 }}>
                         {connectors.map((c, i) => <ConnectorCard key={i} {...c} />)}
                         
                         {/* Empty states for cloud */}
                         <div style={{
                             padding: "24px", background: "rgba(255,255,255,0.02)", 
                             border: "1.5px dashed var(--border-normal)", borderRadius: 20,
                             display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12,
                             opacity: 0.6, cursor: "pointer"
                         }} className="connector-card-v2">
                             <div style={{ width: 36, height: 36, borderRadius: "50%", background: "var(--bg-surface2)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-muted)" }}>
                                 <Monitor size={16} />
                             </div>
                             <span style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 700 }}>Vincular Nuevo Cloud</span>
                         </div>
                    </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                    <div style={{
                        background: "var(--color-card-bg)", borderRadius: 20, padding: 24, border: "0.5px solid var(--border-normal)",
                        display: "flex", flexDirection: "column", gap: 16, boxShadow: "var(--card-shadow)"
                    }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <Network size={16} style={{ color: T.violet }} />
                            <h5 style={{ fontFamily: "var(--font-mono)", fontSize: 9, fontWeight: 900, textTransform: "uppercase", color: "var(--foreground)" }}>Estado de Red</h5>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                             <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                 <span style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)" }}>Uptime Connectors</span>
                                 <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: T.green, fontWeight: 700 }}>99.98%</span>
                             </div>
                             <div style={{ width: "100%", height: 3, background: "var(--border-subtle)", borderRadius: 99, overflow: "hidden" }}>
                                 <div style={{ width: "100%", height: "100%", background: T.green }} />
                             </div>
                        </div>
                    </div>

                    <div style={{
                        background: "var(--bg-surface2)", borderRadius: 20, padding: 24, border: "0.5px solid var(--border-normal)",
                        display: "flex", flexDirection: "column", gap: 16
                    }}>
                         <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <Cpu size={16} style={{ color: T.violet }} />
                            <h5 style={{ fontFamily: "var(--font-mono)", fontSize: 9, fontWeight: 900, textTransform: "uppercase", color: "var(--foreground)" }}>Consolidación</h5>
                        </div>
                        <p style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", lineHeight: 1.6, textTransform: "uppercase" }}>
                            Sincronización bidireccional estable. Todos los metadatos cloud están consolidados en el ledger local.
                        </p>
                        <button style={{
                            height: 38, width: "100%", borderRadius: 10, background: "var(--foreground)",
                            color: "var(--background)", fontFamily: "var(--font-mono)", fontSize: 9, fontWeight: 700,
                            textTransform: "uppercase", cursor: "pointer", border: "none"
                        }}>Ejecutar Sync Global</button>
                    </div>
                </div>
            </div>

            <style>{`
                .connector-card-v2:hover { border-color: ${T.violet} !important; background: var(--bg-surface2) !important; transform: translateY(-2px); }
                .icon-btn-minimal {
                    width: 32px; height: 32px; borderRadius: 8px; border: 0.5px solid var(--border-normal);
                    background: var(--background); color: var(--text-muted); display: flex;
                    align-items: center; justify-content: center; cursor: pointer; transition: all 150ms;
                }
                .icon-btn-minimal:hover { background: var(--foreground); color: var(--background); border-color: var(--foreground); }
            `}</style>
        </EnterprisePageTemplate>
    );
}
