"use client";

import React, { useState, useEffect, useCallback } from "react";
import { 
    Server, 
    Database, 
    Terminal, 
    ShieldCheck, 
    RefreshCw, 
    Box, 
    Layers,
    Activity,
    Clock
} from "lucide-react";
import { useCompany } from "@/contexts/CompanyContext";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { T } from "@/shared/components/v2/tokens";
import { useToast } from "@/contexts/ToastContext";

// Types
type Tenant = {
    id: string;
    name: string;
    slug: string;
    status: string;
    tier: string;
    region: string;
    created_at: string;
};

type Environment = {
    id: string;
    name: string;
    status: string;
    is_protected: boolean;
    tenant?: { name: string };
};

type ProvisionLog = {
    id: string;
    action_type: string;
    status: string;
    started_at: string;
    tenant?: { name: string };
};

export default function PlatformDevopsDashboard() {
    const { activeCompanyId } = useCompany();
    const { toast } = useToast();
    const [tab, setTab] = useState<"tenants" | "environments" | "provisioning">("tenants");
    const [loading, setLoading] = useState(true);

    const [tenants, setTenants] = useState<Tenant[]>([]);
    const [envs, setEnvs] = useState<Environment[]>([]);
    const [logs, setLogs] = useState<ProvisionLog[]>([]);

    const fetchAll = useCallback(async () => {
        setLoading(true);
        try {
            const [tRes, eRes, lRes] = await Promise.all([
                fetch(`/api/platform/tenants`),
                fetch(`/api/platform/environments`),
                fetch(`/api/platform/provision`)
            ]);
            if (tRes.ok) setTenants((await tRes.json()).data || []);
            if (eRes.ok) setEnvs((await eRes.json()).data || []);
            if (lRes.ok) setLogs((await lRes.json()).data || []);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchAll(); }, [fetchAll]);

    const activeTenants = tenants.filter(t => t.status === 'ACTIVE').length;

    // Simulate Add Tenant Bootstrap
    const handleBootstrapTenant = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        toast("Bootstrapping Tenant. Desplegando entornos...", "success");
        await fetch(`/api/platform/tenants`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                name: fd.get("name"), 
                slug: fd.get("slug"),
                tier: fd.get("tier"),
                region: fd.get("region")
            })
        });
        fetchAll();
    };

    const tabs = [
        { id: "tenants", label: "Tenants / Franquicias", icon: Database },
        { id: "environments", label: "Entornos (Isolation)", icon: Layers },
        { id: "provisioning", label: "Provisioning & Pipeline", icon: Terminal }
    ];

    return (
        <EnterprisePageTemplate
            title="PLATAFORMA & DEVOPS"
            description="Motor Multitenant global y ciclo de vida de despliegues. Gobernador de Entornos."
            breadcrumb={[{ label: "Global", href: "/" }, "Plataforma & DevOps"]}
            headerActions={
                <button onClick={fetchAll} style={{
                    padding: "8px 18px", borderRadius: 10, cursor: "pointer",
                    background: `color-mix(in srgb, ${T.cyan} 15%, transparent)`,
                    border: `0.5px solid color-mix(in srgb, ${T.cyan} 25%, transparent)`,
                    color: T.cyan, fontFamily: "var(--font-mono)", fontSize: 10,
                    textTransform: "uppercase", letterSpacing: "0.1em",
                    display: "flex", alignItems: "center", gap: 8,
                }}>
                    <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
                    Health Check
                </button>
            }
            headerMetrics={
                <>
                    <div>
                        <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Tenants Radicados</div>
                        <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: activeTenants > 0 ? T.green : T.amber }}>{activeTenants} Activos</div>
                    </div>
                    <div>
                        <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Regiones Desplegadas</div>
                        <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: "var(--foreground)" }}>1 AWS Zona</div>
                    </div>
                </>
            }
        >
            <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
                {tabs.map(t => (
                    <button key={t.id} onClick={() => setTab(t.id as any)} style={{
                        padding: "8px 20px", borderRadius: 10, cursor: "pointer",
                        fontFamily: "var(--font-mono)", fontSize: 10, textTransform: "uppercase",
                        letterSpacing: "0.08em", fontWeight: 700, transition: "all 150ms",
                        display: "flex", alignItems: "center", gap: 8,
                        background: tab === t.id ? `color-mix(in srgb, ${T.cyan} 15%, transparent)` : "var(--bg-surface2)",
                        color: tab === t.id ? T.cyan : "var(--text-secondary)",
                        border: tab === t.id ? `0.5px solid color-mix(in srgb, ${T.cyan} 30%, transparent)` : "0.5px solid var(--border-normal)",
                    }}>
                        <t.icon size={12} />
                        {t.label}
                    </button>
                ))}
            </div>

            {loading && tenants.length === 0 ? (
                 <div style={{ padding: 40, textAlign: "center", color: "var(--text-muted)", fontFamily: "var(--font-mono)", fontSize: 11 }}>Calculando Health Check de Infraestructura...</div>
            ) : tab === "tenants" ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                     <div style={{ padding: 20, borderRadius: 16, background: "var(--color-card-bg)", border: "0.5px solid var(--color-card-border)" }}>
                         <h3 style={{ fontSize: 14, fontFamily: "var(--font-display)", fontWeight: 700, marginBottom: 16, color: T.cyan }}>Bootstrap Nuevo Tenant (Client Onboarding)</h3>
                         <form onSubmit={handleBootstrapTenant} style={{ display: "flex", alignItems: "flex-end", gap: 12 }}>
                             <div style={{ flex: 1 }}>
                                 <label style={{ display: "block", fontSize: 10, color: "var(--text-secondary)", marginBottom: 4 }}>Nombre Legal Global</label>
                                 <input type="text" name="name" required placeholder="Ej: Holding ACME Corp" style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: "1px solid var(--border-normal)", background: "var(--bg-surface)", color: "var(--foreground)"}} />
                             </div>
                             <div style={{ flex: 1 }}>
                                 <label style={{ display: "block", fontSize: 10, color: "var(--text-secondary)", marginBottom: 4 }}>Slug Interno</label>
                                 <input type="text" name="slug" required placeholder="acme-corp" style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: "1px solid var(--border-normal)", background: "var(--bg-surface)", color: "var(--foreground)"}} />
                             </div>
                             <div style={{ flex: 1 }}>
                                 <label style={{ display: "block", fontSize: 10, color: "var(--text-secondary)", marginBottom: 4 }}>Tier</label>
                                 <select name="tier" required style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: "1px solid var(--border-normal)", background: "var(--bg-surface)", color: "var(--foreground)"}}>
                                     <option value="ENTERPRISE">Enterprise Full</option>
                                     <option value="PROFESSIONAL">Professional</option>
                                     <option value="STARTER">Starter</option>
                                 </select>
                             </div>
                             <button type="submit" style={{ padding: "10px 16px", borderRadius: 8, background: T.cyan, color: "#fff", border: "none", cursor: "pointer", fontSize: 12, fontWeight: 700 }}>
                                 Instanciar Arquitectura
                             </button>
                         </form>
                     </div>
                     <table style={{ width: "100%", textAlign: "left", borderCollapse: "collapse", fontSize: 12, background: "var(--color-card-bg)", borderRadius: 16, padding: 16 }}>
                         <thead>
                             <tr style={{ borderBottom: "1px solid var(--border-normal)", color: "var(--text-muted)" }}>
                                 <th style={{ padding: 16, fontWeight: 400 }}>Tenant</th>
                                 <th style={{ padding: 16, fontWeight: 400 }}>Identifier (Slug)</th>
                                 <th style={{ padding: 16, fontWeight: 400 }}>Estatus</th>
                                 <th style={{ padding: 16, fontWeight: 400 }}>Tier Operativo</th>
                             </tr>
                         </thead>
                         <tbody>
                             {tenants.map(t => (
                                 <tr key={t.id} style={{ borderBottom: "0.5px solid var(--border-normal)" }}>
                                     <td style={{ padding: 16, fontWeight: 700 }}>{t.name}</td>
                                     <td style={{ padding: 16, fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-secondary)" }}>{t.slug}</td>
                                     <td style={{ padding: 16, color: t.status === 'ACTIVE' ? T.green : T.amber }}>{t.status}</td>
                                     <td style={{ padding: 16, color: "var(--text-muted)" }}>{t.tier}</td>
                                 </tr>
                             ))}
                         </tbody>
                     </table>
                </div>
            ) : tab === "environments" ? (
                <div style={{ padding: 20, borderRadius: 16, background: "var(--color-card-bg)", border: "0.5px solid var(--color-card-border)" }}>
                     <h3 style={{ fontSize: 14, fontFamily: "var(--font-display)", fontWeight: 700, marginBottom: 16, display: "flex", gap: 8, alignItems: "center" }}><Layers size={14} color={T.cyan}/> Células de Entorno por Tenant</h3>
                     <table style={{ width: "100%", textAlign: "left", borderCollapse: "collapse", fontSize: 12 }}>
                         <thead>
                             <tr style={{ borderBottom: "1px solid var(--border-normal)", color: "var(--text-muted)" }}>
                                 <th style={{ paddingBottom: 8, fontWeight: 400 }}>Tenant Dueño</th>
                                 <th style={{ paddingBottom: 8, fontWeight: 400 }}>Instancia</th>
                                 <th style={{ paddingBottom: 8, fontWeight: 400 }}>Health Status</th>
                                 <th style={{ paddingBottom: 8, fontWeight: 400, textAlign: "right" }}>Bloqueos (Is Protected)</th>
                             </tr>
                         </thead>
                         <tbody>
                             {envs.map(env => (
                                 <tr key={env.id} style={{ borderBottom: "0.5px solid var(--border-normal)" }}>
                                     <td style={{ padding: "12px 0", fontWeight: 700 }}>{env.tenant?.name || 'Desconocido'}</td>
                                     <td style={{ padding: "12px 0", fontSize: 10, fontFamily: "var(--font-mono)" }}>{env.name}</td>
                                     <td style={{ padding: "12px 0", color: env.status === 'ACTIVE' ? T.green : T.red, fontWeight: 700 }}>{env.status}</td>
                                     <td style={{ padding: "12px 0", textAlign: "right" }}>
                                         {env.is_protected ? <ShieldCheck size={16} color={T.cyan} style={{ marginLeft: "auto" }} /> : <Box size={16} color="var(--text-muted)" style={{ marginLeft: "auto" }} />}
                                     </td>
                                 </tr>
                             ))}
                             {envs.length === 0 && (
                                 <tr><td colSpan={4} style={{ padding: 20, textAlign: "center", color: "var(--text-muted)", fontSize: 11 }}>N/A</td></tr>
                             )}
                         </tbody>
                     </table>
                </div>
            ) : (
                <div style={{ padding: 20, borderRadius: 16, background: "var(--color-card-bg)", border: "0.5px solid var(--color-card-border)" }}>
                     <h3 style={{ fontSize: 14, fontFamily: "var(--font-display)", fontWeight: 700, marginBottom: 16, display: "flex", gap: 8, alignItems: "center" }}><Terminal size={14} color={T.cyan}/> Lifeycle Audit Logs (Release & Bootstraps)</h3>
                     <table style={{ width: "100%", textAlign: "left", borderCollapse: "collapse", fontSize: 12 }}>
                         <thead>
                             <tr style={{ borderBottom: "1px solid var(--border-normal)", color: "var(--text-muted)" }}>
                                 <th style={{ paddingBottom: 8, fontWeight: 400 }}>Timestamp UTC</th>
                                 <th style={{ paddingBottom: 8, fontWeight: 400 }}>Tenant Afectado</th>
                                 <th style={{ paddingBottom: 8, fontWeight: 400 }}>Acción Pipeline</th>
                                 <th style={{ paddingBottom: 8, fontWeight: 400 }}>Resultado Final</th>
                             </tr>
                         </thead>
                         <tbody>
                             {logs.map(log => (
                                 <tr key={log.id} style={{ borderBottom: "0.5px solid var(--border-normal)" }}>
                                     <td style={{ padding: "12px 0", fontFamily: "var(--font-mono)", fontSize: 10 }}>{new Date(log.started_at).toISOString().replace('T', ' ').substring(0, 19)}</td>
                                     <td style={{ padding: "12px 0", fontWeight: 700 }}>{log.tenant?.name || 'Sistema Global'}</td>
                                     <td style={{ padding: "12px 0", fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-secondary)"}}>{log.action_type}</td>
                                     <td style={{ padding: "12px 0", color: log.status === 'SUCCESS' ? T.green : T.red, fontWeight: 700 }}>{log.status}</td>
                                 </tr>
                             ))}
                             {logs.length === 0 && (
                                 <tr><td colSpan={4} style={{ padding: 20, textAlign: "center", color: "var(--text-muted)", fontSize: 11 }}>No existen huellas de pipeline.</td></tr>
                             )}
                         </tbody>
                     </table>
                </div>
            )}
        </EnterprisePageTemplate>
    );
}
