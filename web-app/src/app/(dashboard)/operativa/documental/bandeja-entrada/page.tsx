"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
    Inbox,
    UploadCloud,
    Zap,
    Search,
    Filter,
    ArrowUpRight,
    Scan,
    FileSearch,
    Sparkles,
    AlertTriangle,
    Activity,
    Clock7,
    CheckCircle2
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

import { T } from "@/shared/components/v2/tokens";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { useDocumentalStats } from "@/hooks/useDocumental";

export default function BandejaEntradaDocumental() {
    const { data: stats } = useDocumentalStats();

    return (
        <EnterprisePageTemplate
            title="BANDEJA DE INGESTA"
            description="Recepción centralizada de archivos, procesamiento OCR y pre-clasificación inteligente."
            breadcrumb={[{ label: "DOCUMENTAL", href: "/operativa/documental" }, "BANDEJA DE ENTRADA"]}
            headerActions={
                <button style={{
                    height: 48, padding: "0 24px", borderRadius: 14, background: T.violet, color: "white", 
                    fontFamily: "var(--font-mono)", fontSize: 10, fontWeight: 700, textTransform: "uppercase", 
                    letterSpacing: "0.08em", display: "flex", alignItems: "center", gap: 12, cursor: "pointer", 
                    border: "none", boxShadow: `0 8px 24px color-mix(in srgb, var(--violet) 25%, transparent)`
                }}>
                    <UploadCloud size={18} /> Subir Archivos
                </button>
            }
            headerMetrics={
                <>
                    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Pendientes OCR</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 24, fontWeight: 800, color: T.amber, letterSpacing: "-0.01em", lineHeight: 1 }}>
                                {stats.pendingOcr} Archivos
                            </div>
                        </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Procesados Hoy</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 24, fontWeight: 800, color: T.green, letterSpacing: "-0.01em", lineHeight: 1 }}>
                                0
                            </div>
                        </div>
                    </div>
                </>
            }
        >
            <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 24 }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                    {/* DROPZONE */}
                    <div style={{
                        height: 240, borderRadius: 20, border: `2px dashed ${T.violet}30`,
                        background: `${T.violet}05`, display: "flex", flexDirection: "column",
                        alignItems: "center", justifyContent: "center", gap: 16, cursor: "pointer",
                        transition: "all 200ms ease"
                    }} className="dropzone-v2">
                         <div style={{ width: 64, height: 64, borderRadius: "50%", background: "var(--background)", border: `0.5px solid ${T.violet}20`, display: "flex", alignItems: "center", justifyContent: "center", color: T.violet }}>
                             <UploadCloud size={24} />
                         </div>
                         <div style={{ textAlign: "center" }}>
                             <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, fontWeight: 700, textTransform: "uppercase", color: "var(--foreground)" }}>Arrastra tus archivos aquí</div>
                             <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", marginTop: 4 }}>PDF, TIFF, JPEG O XLSX (HASTA 50MB)</div>
                         </div>
                    </div>

                    {/* PROCESSING QUEUE */}
                    <div style={{
                        background: "var(--color-card-bg)", border: "0.5px solid var(--border-normal)",
                        borderRadius: 20, padding: 24, display: "flex", flexDirection: "column", gap: 20,
                        boxShadow: "var(--card-shadow)"
                    }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                <Scan size={14} style={{ color: T.violet }} />
                                <h4 style={{ fontFamily: "var(--font-mono)", fontSize: 10, fontWeight: 700, color: "var(--foreground)", textTransform: "uppercase", letterSpacing: "0.1em" }}>Cola de Procesamiento</h4>
                            </div>
                            <span style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: T.violet, fontWeight: 700, textTransform: "uppercase", padding: "3px 8px", background: `${T.violet}10`, borderRadius: 99 }}>
                                {stats.pendingOcr} en cola
                            </span>
                        </div>

                        {stats.pendingOcr === 0 ? (
                            <div style={{ padding: 60, textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
                                <div style={{ width: 42, height: 42, borderRadius: 12, background: "var(--bg-surface2)", border: "0.5px solid var(--border-normal)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-muted)" }}>
                                    <Inbox size={20} />
                                </div>
                                <div>
                                    <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, fontWeight: 700, textTransform: "uppercase", color: "var(--foreground)" }}>Sin archivos en espera</div>
                                    <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", marginTop: 4 }}>El motor de ingesta está libre y listo para nuevos archivos.</div>
                                </div>
                            </div>
                        ) : (
                            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                                {/* This would map real pending items if available */}
                            </div>
                        )}
                    </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                    <div style={{
                        background: `linear-gradient(135deg, ${T.violet}10 0%, transparent 100%)`, 
                        borderRadius: 20, padding: 24, border: `0.5px solid ${T.violet}20`,
                        display: "flex", flexDirection: "column", gap: 16
                    }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <Sparkles size={16} style={{ color: T.violet }} />
                            <h5 style={{ fontFamily: "var(--font-mono)", fontSize: 9, fontWeight: 900, textTransform: "uppercase", color: "var(--foreground)" }}>Lyntra Engine</h5>
                        </div>
                        <p style={{ fontFamily: "var(--font-sans)", fontSize: 10, color: "var(--text-secondary)", lineHeight: 1.5, textTransform: "uppercase", letterSpacing: "0.02em" }}>
                            El motor OCR está configurado para auto-extraer metadatos financieros con un **99.2%** de confianza en PDF nativos.
                        </p>
                        <div style={{ padding: 12, background: "var(--bg-surface2)", borderRadius: 10, border: "0.5px solid var(--border-normal)" }}>
                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                                <span style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)" }}>Consumo Engine</span>
                                <span style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: T.violet, fontWeight: 700 }}>Activo / 2%</span>
                            </div>
                            <div style={{ width: "100%", height: 3, background: "var(--border-subtle)", borderRadius: 99, overflow: "hidden" }}>
                                <div style={{ width: "2%", height: "100%", background: T.violet }} />
                            </div>
                        </div>
                    </div>

                    <div style={{
                        background: "var(--color-card-bg)", borderRadius: 20, padding: 24, border: "0.5px solid var(--border-normal)",
                        display: "flex", flexDirection: "column", gap: 16, boxShadow: "var(--card-shadow)"
                    }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <AlertTriangle size={16} style={{ color: T.amber }} />
                            <h5 style={{ fontFamily: "var(--font-mono)", fontSize: 9, fontWeight: 900, textTransform: "uppercase", color: "var(--foreground)" }}>Atención Manual</h5>
                        </div>
                        <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", lineHeight: 1.6, textTransform: "uppercase" }}>
                            No hay documentos que requieran revisión manual de metadatos en este momento.
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
                .dropzone-v2:hover { border-color: ${T.violet} !important; background: ${T.violet}10 !important; }
            `}</style>
        </EnterprisePageTemplate>
    );
}
