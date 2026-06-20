"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
    Workflow,
    Plus,
    GitBranch,
    Play,
    Pause,
    Clock7,
    Zap,
    CheckCircle2,
    Activity,
    AlertTriangle,
    ArrowUpRight,
    Search,
    ChevronRight,
    Settings,
    MoreVertical
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

import { T } from "@/shared/components/v2/tokens";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";

function WorkflowItem({ name, type, status, active }: any) {
    return (
        <div style={{
            padding: "20px 24px", background: "var(--bg-surface1)", 
            border: "0.5px solid var(--border-normal)", borderRadius: 16,
            display: "flex", alignItems: "center", justifyContent: "space-between",
            transition: "all 200ms ease", cursor: "pointer"
        }} className="workflow-card-v2">
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div style={{ width: 40, height: 40, borderRadius: 10, background: "rgba(124, 92, 252, 0.05)", border: "0.5px solid rgba(124, 92, 252, 0.15)", display: "flex", alignItems: "center", justifyContent: "center", color: T.violet }}>
                    <GitBranch size={20} />
                </div>
                <div>
                    <div style={{ fontSize: 13, fontWeight: 800, color: "var(--foreground)", textTransform: "uppercase", letterSpacing: "-0.01em" }}>{name}</div>
                    <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", marginTop: 2, letterSpacing: "0.05em" }}>{type} • {status}</div>
                </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
                <div style={{ textAlign: "right" }}>
                    <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase" }}>Activos</div>
                    <div style={{ fontFamily: "var(--font-mono)", fontSize: 13, fontWeight: 700, color: "var(--foreground)" }}>{active}</div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                    <button className="icon-btn-minimal"><Play size={14} /></button>
                    <button className="icon-btn-minimal" style={{ color: T.violet }}><ArrowUpRight size={16} /></button>
                </div>
            </div>
        </div>
    );
}

export default function DocumentalWorkflows() {
    const activeWorkflows = 0;

    return (
        <EnterprisePageTemplate
            title="WORKFLOWS & FIRMAS"
            description="Diseño y orquestación de circuitos de aprobación, firma digital y procesos operativos."
            breadcrumb={[{ label: "DOCUMENTAL", href: "/operativa/documental" }, "WORKFLOWS"]}
            headerActions={
                <button style={{
                    height: 48, padding: "0 24px", borderRadius: 14, background: T.violet, color: "white", 
                    fontFamily: "var(--font-mono)", fontSize: 10, fontWeight: 700, textTransform: "uppercase", 
                    letterSpacing: "0.08em", display: "flex", alignItems: "center", gap: 12, cursor: "pointer", 
                    border: "none", boxShadow: `0 8px 24px color-mix(in srgb, var(--violet) 25%, transparent)`
                }}>
                    <Plus size={18} /> Crear Workflow
                </button>
            }
            headerMetrics={
                <>
                    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Circuitos Activos</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 24, fontWeight: 800, color: "var(--foreground)", letterSpacing: "-0.01em", lineHeight: 1 }}>
                                {activeWorkflows}
                            </div>
                        </div>
                    </div>
                </>
            }
        >
            <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 24 }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                    {/* SYSTEM ALERT */}
                    <div style={{ 
                        padding: "16px 24px", background: "rgba(124, 92, 252, 0.05)", 
                        border: "0.5px solid rgba(124, 92, 252, 0.2)", borderRadius: 14,
                        display: "flex", alignItems: "center", justifyContent: "space-between"
                    }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                            <Zap size={14} style={{ color: T.violet }} />
                            <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, fontWeight: 700, color: "var(--foreground)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Engine de firma digital activo (V.5)</span>
                        </div>
                        <span style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: T.green, fontWeight: 700 }}>OK</span>
                    </div>

                    {/* WORKFLOW LIST AREA */}
                    <div style={{
                        background: "var(--color-card-bg)", border: "0.5px solid var(--border-normal)",
                        borderRadius: 24, padding: 32, display: "flex", flexDirection: "column", gap: 24,
                        boxShadow: "var(--card-shadow)"
                    }}>
                        <h4 style={{ fontFamily: "var(--font-mono)", fontSize: 10, fontWeight: 900, textTransform: "uppercase", color: "var(--foreground)", letterSpacing: "0.1em" }}>Circuitos de Aprobación</h4>

                        {activeWorkflows === 0 ? (
                            <div style={{ padding: 80, textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
                                <div style={{ width: 48, height: 48, borderRadius: 14, background: "var(--bg-surface2)", border: "0.5px solid var(--border-normal)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-muted)" }}>
                                    <Workflow size={22} />
                                </div>
                                <div>
                                    <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, fontWeight: 700, textTransform: "uppercase", color: "var(--foreground)" }}>Sin circuitos configurados</div>
                                    <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", marginTop: 4 }}>Define secuencias de pasos para automatizar la vida documental.</div>
                                </div>
                            </div>
                        ) : (
                            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                                {/* Real mapping */}
                            </div>
                        )}
                    </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                    <div style={{
                        background: "var(--color-card-bg)", borderRadius: 20, padding: 24, border: "0.5px solid var(--border-normal)",
                        display: "flex", flexDirection: "column", gap: 16, boxShadow: "var(--card-shadow)"
                    }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <Activity size={16} style={{ color: T.violet }} />
                            <h5 style={{ fontFamily: "var(--font-mono)", fontSize: 9, fontWeight: 900, textTransform: "uppercase", color: "var(--foreground)" }}>Rendimiento IA</h5>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                             <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                                 <span style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)" }}>Auto-Aprobación</span>
                                 <span style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: T.green, fontWeight: 700 }}>98.4%</span>
                             </div>
                             <div style={{ width: "100%", height: 3, background: "var(--border-subtle)", borderRadius: 99, overflow: "hidden" }}>
                                 <div style={{ width: "98%", height: "100%", background: T.green }} />
                             </div>
                        </div>
                    </div>

                    <div style={{
                        background: "var(--bg-surface2)", borderRadius: 20, padding: 24, border: "0.5px solid var(--border-normal)",
                        display: "flex", flexDirection: "column", gap: 16
                    }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <CheckCircle2 size={16} style={{ color: T.green }} />
                            <h5 style={{ fontFamily: "var(--font-mono)", fontSize: 9, fontWeight: 900, textTransform: "uppercase", color: "var(--foreground)" }}>Firmas Pendientes</h5>
                        </div>
                        <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", lineHeight: 1.6, textTransform: "uppercase" }}>
                            No existen documentos pendientes de tu firma digital en este momento. Repositorio al día.
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
                .workflow-card-v2:hover { border-color: ${T.violet} !important; background: var(--bg-surface2) !important; transform: translateX(2px); }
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
