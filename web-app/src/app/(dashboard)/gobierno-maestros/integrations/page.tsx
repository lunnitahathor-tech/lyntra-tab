"use client";

import React, { useState, useEffect, useCallback } from "react";
import { 
    Zap, 
    Activity, 
    Link2, 
    RefreshCw, 
    ShieldCheck, 
    AlertCircle, 
    Network,
    Terminal,
    Webhook,
    Play
} from "lucide-react";
import { useCompany } from "@/contexts/CompanyContext";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { T } from "@/shared/components/v2/tokens";
import { useToast } from "@/contexts/ToastContext";

// Types
type Integration = {
    id: string;
    connection_name: string;
    provider_name: string;
    provider_type: string;
    status: string;
    direction: string;
    last_sync_at: string;
};

type SyncLog = {
    id: string;
    sync_type: string;
    status: string;
    records_processed: number;
    latency_ms: number;
    started_at: string;
    integration?: { connection_name: string; provider_type: string };
};

export default function IntegrationsDashboard() {
    const { activeCompanyId } = useCompany();
    const { toast } = useToast();
    const [tab, setTab] = useState<"connections" | "synclogs" | "webhooks">("connections");
    const [loading, setLoading] = useState(true);

    const [integrations, setIntegrations] = useState<Integration[]>([]);
    const [logs, setLogs] = useState<SyncLog[]>([]);

    const companyQuery = activeCompanyId && activeCompanyId !== "all" ? `?company_id=${activeCompanyId}` : "";

    const fetchAll = useCallback(async () => {
        setLoading(true);
        try {
            const [iRes, lRes] = await Promise.all([
                fetch(`/api/integrations${companyQuery}`),
                fetch(`/api/integrations/sync${companyQuery}`)
            ]);
            if (iRes.ok) setIntegrations((await iRes.json()).data || []);
            if (lRes.ok) setLogs((await lRes.json()).data || []);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    }, [companyQuery]);

    useEffect(() => { fetchAll(); }, [fetchAll]);

    const activeConns = integrations.filter(i => i.status === 'ACTIVE').length;

    // Simulate Add 
    const handleAddIntegration = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        await fetch(`/api/integrations`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                company_id: activeCompanyId, 
                connection_name: fd.get("name"), 
                provider_name: fd.get("provider"),
                provider_type: fd.get("type"),
                base_url: fd.get("url")
            })
        });
        toast("Integración Creada", "success");
        fetchAll();
    };

    // Trigger Manual Sync
    const handleTriggerSync = async (id: string) => {
        try {
            const res = await fetch(`/api/integrations/sync`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ integration_id: id, sync_type: 'MANUAL_RECOVERY' })
            });
            const data = await res.json();
            if (data.success) {
                toast("Sincronización Completada", "success");
                fetchAll();
            } else {
                toast("Fallo al sincronizar: " + data.error, "error");
            }
        } catch (e) {
            toast("Error de red.", "error");
        }
    };

    const tabs = [
        { id: "connections", label: "Conexiones Externas", icon: Link2 },
        { id: "synclogs", label: "Sync Engine & Logs", icon: Terminal },
        { id: "webhooks", label: "Webhooks", icon: Webhook }
    ];

    return (
        <EnterprisePageTemplate
            title="NEXUS INTEGRATION HUB"
            description="Motor Canónico de sincronización externa, importaciones y endpoints corporativos."
            breadcrumb={[{ label: "Gobierno & Maestros", href: "/gobierno-maestros" }, "Integraciones"]}
            headerActions={
                <button onClick={fetchAll} style={{
                    padding: "8px 18px", borderRadius: 10, cursor: "pointer",
                    background: `color-mix(in srgb, ${T.violet} 15%, transparent)`,
                    border: `0.5px solid color-mix(in srgb, ${T.violet} 25%, transparent)`,
                    color: T.violet, fontFamily: "var(--font-mono)", fontSize: 10,
                    textTransform: "uppercase", letterSpacing: "0.1em",
                    display: "flex", alignItems: "center", gap: 8,
                }}>
                    <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
                    Refrescar Canales
                </button>
            }
            headerMetrics={
                <>
                    <div>
                        <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Conectores Activos</div>
                        <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: activeConns > 0 ? T.green : T.amber }}>{activeConns}</div>
                    </div>
                    <div>
                        <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Logs Registrados</div>
                        <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: "var(--foreground)" }}>{logs.length}</div>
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
                        background: tab === t.id ? `color-mix(in srgb, ${T.violet} 15%, transparent)` : "var(--bg-surface2)",
                        color: tab === t.id ? T.violet : "var(--text-secondary)",
                        border: tab === t.id ? `0.5px solid color-mix(in srgb, ${T.violet} 30%, transparent)` : "0.5px solid var(--border-normal)",
                    }}>
                        <t.icon size={12} />
                        {t.label}
                    </button>
                ))}
            </div>

            {loading && integrations.length === 0 ? (
                 <div style={{ padding: 40, textAlign: "center", color: "var(--text-muted)", fontFamily: "var(--font-mono)", fontSize: 11 }}>Mapeando nodos externos...</div>
            ) : tab === "connections" ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                     <div style={{ padding: 20, borderRadius: 16, background: "var(--color-card-bg)", border: "0.5px solid var(--color-card-border)" }}>
                         <h3 style={{ fontSize: 14, fontFamily: "var(--font-display)", fontWeight: 700, marginBottom: 16 }}>Dar de Alta Conector (Secure TLS)</h3>
                         <form onSubmit={handleAddIntegration} style={{ display: "flex", alignItems: "flex-end", gap: 12 }}>
                             <div style={{ flex: 1 }}>
                                 <label style={{ display: "block", fontSize: 10, color: "var(--text-secondary)", marginBottom: 4 }}>Alias Corporativo</label>
                                 <input type="text" name="name" required placeholder="Ej: SAP S/4HANA" style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: "1px solid var(--border-normal)", background: "var(--bg-surface)", color: "var(--foreground)"}} />
                             </div>
                             <div style={{ flex: 1 }}>
                                 <label style={{ display: "block", fontSize: 10, color: "var(--text-secondary)", marginBottom: 4 }}>Dominio / URL</label>
                                 <input type="text" name="url" required placeholder="https://api.empresa.com/v1" style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: "1px solid var(--border-normal)", background: "var(--bg-surface)", color: "var(--foreground)"}} />
                             </div>
                             <div style={{ flex: 1 }}>
                                 <label style={{ display: "block", fontSize: 10, color: "var(--text-secondary)", marginBottom: 4 }}>Tipo de Vendor</label>
                                 <select name="type" required style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: "1px solid var(--border-normal)", background: "var(--bg-surface)", color: "var(--foreground)"}}>
                                     <option value="ERP">Contabilidad / ERP</option>
                                     <option value="BANKING">Banca OpenBanking</option>
                                     <option value="CRM">CRM / Tareas</option>
                                 </select>
                             </div>
                             <input type="hidden" name="provider" value="System Custom" />
                             <button type="submit" style={{ padding: "10px 16px", borderRadius: 8, background: T.violet, color: "#fff", border: "none", cursor: "pointer", fontSize: 12, fontWeight: 700 }}>
                                 Acoplar
                             </button>
                         </form>
                     </div>
                     <table style={{ width: "100%", textAlign: "left", borderCollapse: "collapse", fontSize: 12, background: "var(--color-card-bg)", borderRadius: 16, padding: 16 }}>
                         <thead>
                             <tr style={{ borderBottom: "1px solid var(--border-normal)", color: "var(--text-muted)" }}>
                                 <th style={{ padding: 16, fontWeight: 400 }}>Conexión</th>
                                 <th style={{ padding: 16, fontWeight: 400 }}>Status</th>
                                 <th style={{ padding: 16, fontWeight: 400 }}>Flujo</th>
                                 <th style={{ padding: 16, fontWeight: 400 }}>Última Sync</th>
                                 <th style={{ padding: 16, fontWeight: 400, textAlign: "right" }}>Operativas</th>
                             </tr>
                         </thead>
                         <tbody>
                             {integrations.map(p => (
                                 <tr key={p.id} style={{ borderBottom: "0.5px solid var(--border-normal)" }}>
                                     <td style={{ padding: 16 }}>
                                         <div style={{ fontWeight: 700 }}>{p.connection_name}</div>
                                         <div style={{ fontSize: 10, fontFamily: "var(--font-mono)", color: "var(--text-secondary)", marginTop: 2 }}>{p.provider_type}</div>
                                     </td>
                                     <td style={{ padding: 16, color: p.status === 'ACTIVE' ? T.green : T.amber }}>{p.status}</td>
                                     <td style={{ padding: 16, color: "var(--text-muted)" }}>{p.direction}</td>
                                     <td style={{ padding: 16, color: "var(--text-secondary)", fontSize: 11 }}>{p.last_sync_at ? new Date(p.last_sync_at).toLocaleString() : 'NUNCA'}</td>
                                     <td style={{ padding: 16, textAlign: "right" }}>
                                         <button onClick={() => handleTriggerSync(p.id)} disabled={p.status !== 'ACTIVE'} style={{ background: "transparent", border: `1px solid ${T.violet}`, color: T.violet, padding: "4px 8px", borderRadius: 6, fontSize: 10, cursor: p.status !== 'ACTIVE' ? "not-allowed" : "pointer", opacity: p.status !== 'ACTIVE' ? 0.3 : 1 }}>
                                             Sync Now
                                         </button>
                                     </td>
                                 </tr>
                             ))}
                             {integrations.length === 0 && (
                                 <tr><td colSpan={5} style={{ padding: 20, textAlign: "center", color: "var(--text-muted)", fontSize: 11 }}>Sin nodos conectados. El sistema está aislado.</td></tr>
                             )}
                         </tbody>
                     </table>
                </div>
            ) : tab === "synclogs" ? (
                <div style={{ padding: 20, borderRadius: 16, background: "var(--color-card-bg)", border: "0.5px solid var(--color-card-border)" }}>
                     <h3 style={{ fontSize: 14, fontFamily: "var(--font-display)", fontWeight: 700, marginBottom: 16, display: "flex", gap: 8, alignItems: "center" }}><Terminal size={14} color={T.violet}/> Historial del Sync Engine</h3>
                     <table style={{ width: "100%", textAlign: "left", borderCollapse: "collapse", fontSize: 12 }}>
                         <thead>
                             <tr style={{ borderBottom: "1px solid var(--border-normal)", color: "var(--text-muted)" }}>
                                 <th style={{ paddingBottom: 8, fontWeight: 400 }}>Trace/Hora UTC</th>
                                 <th style={{ paddingBottom: 8, fontWeight: 400 }}>Conexión</th>
                                 <th style={{ paddingBottom: 8, fontWeight: 400 }}>Resultado</th>
                                 <th style={{ paddingBottom: 8, fontWeight: 400 }}>Procesados</th>
                                 <th style={{ paddingBottom: 8, fontWeight: 400 }}>Latencia</th>
                             </tr>
                         </thead>
                         <tbody>
                             {logs.map(log => (
                                 <tr key={log.id} style={{ borderBottom: "0.5px solid var(--border-normal)" }}>
                                     <td style={{ padding: "12px 0", fontFamily: "var(--font-mono)", fontSize: 10 }}>{new Date(log.started_at).toISOString().replace('T', ' ').substring(0, 19)}<br/><span style={{color: "var(--text-muted)", fontSize: 8}}>{log.sync_type}</span></td>
                                     <td style={{ padding: "12px 0", fontWeight: 700 }}>{log.integration?.connection_name || 'Desconocido'}</td>
                                     <td style={{ padding: "12px 0", color: log.status === 'SUCCESS' ? T.green : T.red, fontWeight: 700 }}>{log.status}</td>
                                     <td style={{ padding: "12px 0", color: "var(--foreground)"}}>{log.records_processed} ops</td>
                                     <td style={{ padding: "12px 0", fontFamily: "var(--font-mono)", fontSize: 10 }}>{log.latency_ms}ms</td>
                                 </tr>
                             ))}
                             {logs.length === 0 && (
                                 <tr><td colSpan={5} style={{ padding: 20, textAlign: "center", color: "var(--text-muted)", fontSize: 11 }}>Consola vacía. No existen ciclos de red.</td></tr>
                             )}
                         </tbody>
                     </table>
                </div>
            ) : (
                <div style={{ padding: 20, borderRadius: 16, background: "var(--color-card-bg)", border: "0.5px solid var(--color-card-border)", textAlign: "center" }}>
                     <Network size={32} color={T.violet} style={{ margin: "0 auto 12px", opacity: 0.8 }} />
                     <h3 style={{ fontSize: 14, fontFamily: "var(--font-display)", fontWeight: 700, marginBottom: 8 }}>Estructura de Webhooks Activa</h3>
                     <p style={{ fontSize: 12, color: "var(--text-secondary)", maxWidth: 500, margin: "0 auto 20px", lineHeight: 1.6 }}>Las integraciones reactivas a tiempo real (Event-Driven) están siendo desplegadas. El motor de Lyntra está escuchando en los endpoints designados para recibir transacciones (ej: Transferencias bancarias notificadas por el ERP).</p>
                </div>
            )}
        </EnterprisePageTemplate>
    );
}
