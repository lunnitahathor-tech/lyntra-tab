"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
    Briefcase,
    Plus,
    Search,
    Filter,
    ArrowUpRight,
    Activity,
    Clock7,
    Building2,
    Users,
    Layers,
    FileText,
    Archive
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

import { T } from "@/shared/components/v2/tokens";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";

export default function DocumentalExpedientes() {
    // Current "Real Mode" means 0 if no service provides them yet
    const expedientesCount = 0;

    return (
        <EnterprisePageTemplate
            title="GESTIÓN DE EXPEDIENTES"
            description="Agrupaciones lógicas de documentos por caso, entidad o proyecto estratégico."
            breadcrumb={[{ label: "DOCUMENTAL", href: "/operativa/documental" }, "EXPEDIENTES"]}
            headerActions={
                <button style={{
                    height: 48, padding: "0 24px", borderRadius: 14, background: T.violet, color: "white", 
                    fontFamily: "var(--font-mono)", fontSize: 10, fontWeight: 700, textTransform: "uppercase", 
                    letterSpacing: "0.08em", display: "flex", alignItems: "center", gap: 12, cursor: "pointer", 
                    border: "none", boxShadow: `0 8px 24px color-mix(in srgb, var(--violet) 25%, transparent)`
                }}>
                    <Plus size={18} /> Nuevo Expediente
                </button>
            }
            headerMetrics={
                <>
                    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Expedientes Activos</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 24, fontWeight: 800, color: "var(--foreground)", letterSpacing: "-0.01em", lineHeight: 1 }}>
                                {expedientesCount}
                            </div>
                        </div>
                    </div>
                </>
            }
        >
            <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
                {/* GRID OF CASE FILES */}
                {expedientesCount === 0 ? (
                    <div style={{ 
                        padding: 100, textAlign: "center", background: "var(--color-card-bg)", 
                        border: "0.5px solid var(--border-normal)", borderRadius: 24,
                        display: "flex", flexDirection: "column", alignItems: "center", gap: 20
                    }}>
                        <div style={{ width: 56, height: 56, borderRadius: 16, background: "var(--bg-surface2)", border: "0.5px solid var(--border-normal)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-muted)" }}>
                            <Briefcase size={24} />
                        </div>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, fontWeight: 700, textTransform: "uppercase", color: "var(--foreground)" }}>No hay expedientes creados</div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--text-muted)", marginTop: 6 }}>Crea un nuevo expediente para agrupar documentos por caso legal, fiscal o bancario.</div>
                        </div>
                    </div>
                ) : (
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 24 }}>
                        {/* Real mapping here */}
                    </div>
                )}

                {/* ARCHIVE / HISTORY */}
                <div style={{
                    background: "var(--bg-surface2)", borderRadius: 20, padding: 24, 
                    border: "0.5px solid var(--border-normal)", display: "flex", 
                    alignItems: "center", justifyContent: "space-between"
                }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                        <div style={{ width: 36, height: 36, borderRadius: 10, background: "rgba(255,255,255,0.05)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-muted)" }}>
                            <Archive size={16} />
                        </div>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, fontWeight: 700, textTransform: "uppercase", color: "var(--foreground)" }}>Archivo Histórico</div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", marginTop: 2 }}>Visualiza casos cerrados y auditorías pasadas.</div>
                        </div>
                    </div>
                    <button style={{
                        padding: "8px 16px", borderRadius: 8, border: "0.5px solid var(--border-normal)",
                        background: "var(--bg-surface1)", fontFamily: "var(--font-mono)", fontSize: 9,
                        textTransform: "uppercase", color: "var(--foreground)", cursor: "pointer"
                    }}>Ver Archivo →</button>
                </div>
            </div>
        </EnterprisePageTemplate>
    );
}
