"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
    FolderTree,
    Search,
    Filter,
    ArrowUpRight,
    FileText,
    Download,
    Eye,
    Clock7,
    Activity,
    HardDrive,
    Trash2,
    Database,
    Tag,
    Share2,
    MoreVertical
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

import { T } from "@/shared/components/v2/tokens";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { useDocuments } from "@/hooks/useDocuments";
import { useDocumentalStats } from "@/hooks/useDocumental";

function formatBytes(bytes: number, decimals: number = 2) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

export default function DocumentosRepository() {
    const { documents, isLoading } = useDocuments();
    const { data: stats } = useDocumentalStats();

    return (
        <EnterprisePageTemplate
            title="REPOSITORIO DE DOCUMENTOS"
            description="Explorador universal de archivos, gestión de metadatos y control de versiones."
            breadcrumb={[{ label: "DOCUMENTAL", href: "/operativa/documental" }, "REPOSITORIO"]}
            headerActions={
                <div style={{ display: "flex", gap: 12 }}>
                    <div style={{ position: "relative" }}>
                        <Search size={14} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
                        <input 
                            placeholder="FILTRAR POR NOMBRE O TAG..." 
                            style={{
                                height: 42, width: 280, borderRadius: 12, background: "var(--bg-surface2)", 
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
                        <Filter size={14} /> Filtros Avanzados
                    </button>
                </div>
            }
            headerMetrics={
                <>
                    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Total Documentos</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 24, fontWeight: 800, color: "var(--foreground)", letterSpacing: "-0.01em", lineHeight: 1 }}>
                                {stats.totalFiles.toLocaleString()}
                            </div>
                        </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Espacio Ocupado</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 24, fontWeight: 800, color: T.violet, letterSpacing: "-0.01em", lineHeight: 1 }}>
                                {stats.totalSize.toFixed(2)} TB
                            </div>
                        </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Estado Ingesta</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 24, fontWeight: 800, color: T.green, letterSpacing: "-0.01em", lineHeight: 1 }}>
                                LIVE
                            </div>
                        </div>
                    </div>
                </>
            }
        >
            <div style={{ 
                background: "var(--color-card-bg)", 
                border: "0.5px solid var(--border-normal)",
                borderRadius: 20,
                overflow: "hidden",
                boxShadow: "var(--card-shadow)"
            }}>
                <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                    <thead>
                        <tr style={{ background: "var(--bg-surface2)", borderBottom: "0.5px solid var(--border-normal)" }}>
                            <th style={{ padding: "18px 24px", fontFamily: "var(--font-mono)", fontSize: 9, textTransform: "uppercase", letterSpacing: "0.12em", color: "var(--text-muted)" }}>Archivo / Metadata</th>
                            <th style={{ padding: "18px 24px", fontFamily: "var(--font-mono)", fontSize: 9, textTransform: "uppercase", letterSpacing: "0.12em", color: "var(--text-muted)" }}>Tipo</th>
                            <th style={{ padding: "18px 24px", fontFamily: "var(--font-mono)", fontSize: 9, textTransform: "uppercase", letterSpacing: "0.12em", color: "var(--text-muted)" }}>Tamaño</th>
                            <th style={{ padding: "18px 24px", fontFamily: "var(--font-mono)", fontSize: 9, textTransform: "uppercase", letterSpacing: "0.12em", color: "var(--text-muted)" }}>Fecha / Mod</th>
                            <th style={{ padding: "18px 24px", textAlign: "right" }}></th>
                        </tr>
                    </thead>
                    <tbody style={{ fontFamily: "var(--font-sans)" }}>
                        {isLoading ? (
                            <tr>
                                <td colSpan={5} style={{ padding: 60, textAlign: "center", color: "var(--text-muted)", fontSize: 11, fontFamily: "var(--font-mono)", textTransform: "uppercase" }}>
                                    Cargando repositorio...
                                </td>
                            </tr>
                        ) : documents.length === 0 ? (
                            <tr>
                                <td colSpan={5} style={{ padding: 100, textAlign: "center" }}>
                                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
                                        <div style={{ width: 48, height: 48, borderRadius: 14, background: "var(--bg-surface2)", border: "0.5px solid var(--border-normal)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                            <FolderTree size={20} style={{ color: "var(--text-muted)" }} />
                                        </div>
                                        <div>
                                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, fontWeight: 700, textTransform: "uppercase", color: "var(--foreground)" }}>Sin Documentos</div>
                                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", marginTop: 4 }}>No se han encontrado archivos en la base de datos central.</div>
                                        </div>
                                    </div>
                                </td>
                            </tr>
                        ) : documents.map((doc: any, i) => (
                            <tr key={doc.id} style={{ borderBottom: "0.5px solid var(--border-subtle)", transition: "all 150ms ease" }} className="table-row-v2">
                                <td style={{ padding: "18px 24px" }}>
                                    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                                        <div style={{ width: 36, height: 36, borderRadius: 10, background: "rgba(124, 92, 252, 0.05)", border: "0.5px solid rgba(124, 92, 252, 0.15)", display: "flex", alignItems: "center", justifyContent: "center", color: T.violet }}>
                                            <FileText size={18} />
                                        </div>
                                        <div>
                                            <div style={{ fontSize: 12, fontWeight: 700, color: "var(--foreground)", letterSpacing: "-0.01em" }}>{doc.file_name}</div>
                                            <div style={{ fontSize: 9, fontFamily: "var(--font-mono)", color: "var(--text-secondary)", marginTop: 2, textTransform: "uppercase" }}>ID: {doc.id.slice(0, 8)} | Meta Linked</div>
                                        </div>
                                    </div>
                                </td>
                                <td style={{ padding: "18px 24px" }}>
                                    <span style={{ fontSize: 9, fontFamily: "var(--font-mono)", color: "var(--text-muted)", textTransform: "uppercase", background: "var(--bg-surface2)", padding: "3px 8px", borderRadius: 5 }}>
                                        {doc.file_type || "DOCUMENTO"}
                                    </span>
                                </td>
                                <td style={{ padding: "18px 24px" }}>
                                    <div style={{ fontSize: 11, fontWeight: 600, color: "var(--foreground)" }}>{formatBytes(doc.file_size)}</div>
                                </td>
                                <td style={{ padding: "18px 24px" }}>
                                    <div style={{ fontSize: 11, color: "var(--text-secondary)" }}>{new Date(doc.created_at).toLocaleDateString()}</div>
                                    <div style={{ fontSize: 8, fontFamily: "var(--font-mono)", color: "var(--text-muted)", textTransform: "uppercase" }}>{new Date(doc.created_at).toLocaleTimeString()}</div>
                                </td>
                                <td style={{ padding: "18px 24px", textAlign: "right" }}>
                                    <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
                                        <button className="icon-btn-v2" title="Previsualizar"><Eye size={14} /></button>
                                        <button className="icon-btn-v2" title="Descargar"><Download size={14} /></button>
                                        <button className="icon-btn-v2" title="Opciones" style={{ color: T.violet }}><MoreVertical size={14} /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <style>{`
                .table-row-v2:hover { background: var(--bg-surface2); cursor: pointer; }
                .icon-btn-v2 {
                    width: 32, height: 32; borderRadius: 8px; border: 0.5px solid var(--border-normal);
                    background: var(--bg-surface1); color: var(--text-muted); display: flex;
                    align-items: center; justify-content: center; cursor: pointer; transition: all 150ms;
                }
                .icon-btn-v2:hover { background: var(--foreground); color: var(--background); border-color: var(--foreground); }
                .search-input-v2:focus { border-color: var(--violet) !important; background: var(--bg-surface1) !important; }
            `}</style>
        </EnterprisePageTemplate>
    );
}
