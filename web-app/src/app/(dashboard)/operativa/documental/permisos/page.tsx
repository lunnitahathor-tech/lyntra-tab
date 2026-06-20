"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
    ShieldCheck,
    Lock,
    Users,
    KeyRound,
    Plus,
    Activity,
    ShieldAlert,
    ArrowUpRight,
    Search,
    UserCheck,
    LockKeyhole,
    Globe,
    Zap,
    BadgeCheck,
    Fingerprint
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

import { T } from "@/shared/components/v2/tokens";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";

function RoleCard({ role, users, security, scope }: any) {
    return (
        <div style={{
            padding: "20px 24px", background: "var(--bg-surface1)", 
            border: "0.5px solid var(--border-normal)", borderRadius: 16,
            display: "flex", alignItems: "center", justifyContent: "space-between",
            transition: "all 200ms ease", cursor: "pointer"
        }} className="role-card-v2">
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div style={{ width: 40, height: 40, borderRadius: 10, background: "rgba(124, 92, 252, 0.05)", border: "0.5px solid rgba(124, 92, 252, 0.15)", display: "flex", alignItems: "center", justifyContent: "center", color: T.violet }}>
                    <Users size={20} />
                </div>
                <div>
                    <div style={{ fontSize: 13, fontWeight: 800, color: "var(--foreground)", textTransform: "uppercase", letterSpacing: "-0.01em" }}>{role}</div>
                    <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", marginTop: 2, letterSpacing: "0.05em" }}>Alcance: {scope}</div>
                </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
                <div style={{ textAlign: "right" }}>
                    <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase" }}>Usuarios</div>
                    <div style={{ fontFamily: "var(--font-mono)", fontSize: 13, fontWeight: 700, color: "var(--foreground)" }}>{users}</div>
                </div>
                <div style={{ 
                    fontFamily: "var(--font-mono)", fontSize: 8, color: T.green, fontWeight: 700, 
                    textTransform: "uppercase", padding: "3px 8px", background: `${T.green}10`, borderRadius: 99 
                }}>
                    {security}
                </div>
                <button className="icon-btn-minimal" style={{ color: T.violet }}><ArrowUpRight size={16} /></button>
            </div>
        </div>
    );
}

export default function DocumentalPermisos() {
    // Systems defaults or real DB roles
    const rolesArray = [
        { role: 'Administrador GDoc', users: 1, security: 'MAX', scope: 'Global' },
        { role: 'Gestor Documental', users: 0, security: 'HIGH', scope: 'Functional' },
    ];

    return (
        <EnterprisePageTemplate
            title="PERMISOS & GRC"
            description="Matriz de seguridad, control de acceso basado en roles (RBAC) y auditoría de integridad."
            breadcrumb={[{ label: "DOCUMENTAL", href: "/operativa/documental" }, "PERMISOS"]}
            headerActions={
                <button style={{
                    height: 48, padding: "0 24px", borderRadius: 14, background: T.violet, color: "white", 
                    fontFamily: "var(--font-mono)", fontSize: 10, fontWeight: 700, textTransform: "uppercase", 
                    letterSpacing: "0.08em", display: "flex", alignItems: "center", gap: 12, cursor: "pointer", 
                    border: "none", boxShadow: `0 8px 24px color-mix(in srgb, var(--violet) 25%, transparent)`
                }}>
                    <Plus size={18} /> Crear Rol
                </button>
            }
        >
            <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 24 }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                    {/* PROTECTION BANNER */}
                    <div style={{ 
                        padding: "20px 28px", background: `linear-gradient(90deg, ${T.green}05 0%, transparent 100%)`, 
                        border: `0.5px solid ${T.green}20`, borderRadius: 16,
                        display: "flex", alignItems: "center", justifyContent: "space-between"
                    }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                            <div style={{ width: 44, height: 44, borderRadius: 12, background: `${T.green}10`, display: "flex", alignItems: "center", justifyContent: "center", color: T.green }}>
                                <Fingerprint size={24} />
                            </div>
                            <div>
                                <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, fontWeight: 900, textTransform: "uppercase", color: "var(--foreground)" }}>Protocolo de Identidad Blindado</div>
                                <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", marginTop: 2 }}>MFA ACTIVADO · CIFRADO AES-256 · LOGS AUDITABLES</div>
                            </div>
                        </div>
                        <div style={{ display: "flex", gap: 10 }}>
                             <BadgeCheck size={16} style={{ color: T.green }} />
                        </div>
                    </div>

                    {/* ROLE LIST */}
                    <div style={{
                        background: "var(--color-card-bg)", border: "0.5px solid var(--border-normal)",
                        borderRadius: 24, padding: 32, display: "flex", flexDirection: "column", gap: 24,
                        boxShadow: "var(--card-shadow)"
                    }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <h4 style={{ fontFamily: "var(--font-mono)", fontSize: 10, fontWeight: 900, textTransform: "uppercase", color: "var(--foreground)", letterSpacing: "0.1em" }}>Matriz de Acceso Documental</h4>
                            <span style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: T.violet, fontWeight: 700 }}>2 DEFINIDOS</span>
                        </div>

                        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                            {rolesArray.map((r, i) => <RoleCard key={i} {...r} />)}
                        </div>
                    </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                    <div style={{
                        background: "var(--color-card-bg)", borderRadius: 20, padding: 24, border: "0.5px solid var(--border-normal)",
                        display: "flex", flexDirection: "column", gap: 16, boxShadow: "var(--card-shadow)"
                    }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <ShieldAlert size={16} style={{ color: T.amber }} />
                            <h5 style={{ fontFamily: "var(--font-mono)", fontSize: 9, fontWeight: 900, textTransform: "uppercase", color: "var(--foreground)" }}>Amenazas GRC</h5>
                        </div>
                        <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", lineHeight: 1.6, textTransform: "uppercase" }}>
                            El sistema de auditoría proactiva no ha detectado accesos no autorizados en las últimas 24 horas.
                        </div>
                    </div>

                    <div style={{
                        background: "var(--bg-surface2)", borderRadius: 20, padding: 24, border: "0.5px solid var(--border-normal)",
                        display: "flex", flexDirection: "column", gap: 16
                    }}>
                         <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <Globe size={16} style={{ color: T.violet }} />
                            <h5 style={{ fontFamily: "var(--font-mono)", fontSize: 9, fontWeight: 900, textTransform: "uppercase", color: "var(--foreground)" }}>Visibilidad</h5>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                             <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                                 <span style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)" }}>Grado de Control</span>
                                 <span style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: T.violet, fontWeight: 700 }}>100%</span>
                             </div>
                             <div style={{ width: "100%", height: 3, background: "var(--border-subtle)", borderRadius: 99, overflow: "hidden" }}>
                                 <div style={{ width: "100%", height: "100%", background: T.violet }} />
                             </div>
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
                .role-card-v2:hover { border-color: ${T.violet} !important; background: var(--bg-surface2) !important; transform: translateX(2px); }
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
