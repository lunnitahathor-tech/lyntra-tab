"use client";

import React, { useState, useEffect, useCallback } from "react";
import { 
    FolderTree, 
    Inbox, 
    Briefcase, 
    Link2, 
    RefreshCw, 
    ShieldCheck, 
    AlertCircle, 
    FileText, 
    Activity,
    UploadCloud,
    SearchCode,
    Clock7,
    Workflow
} from "lucide-react";
import { useCompany } from "@/contexts/CompanyContext";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { T } from "@/shared/components/v2/tokens";

// Types
type DocumentMeta = {
    id: string;
    filename: string;
    status: string;
    provider?: { provider_type: string; connection_name: string };
    expediente?: { name: string };
    created_at: string;
};

type Provider = {
    id: string;
    connection_name: string;
    provider_type: string;
    status: string;
    base_path?: string;
};

type Expediente = {
    id: string;
    name: string;
    description: string;
    status: string;
    owner?: { full_name: string; email: string };
};

export default function DocumentManagementPage() {
    const { activeCompanyId } = useCompany();
    const [tab, setTab] = useState<"dashboard" | "explorer" | "expedientes" | "connections">("dashboard");
    const [loading, setLoading] = useState(true);

    const [docs, setDocs] = useState<DocumentMeta[]>([]);
    const [providers, setProviders] = useState<Provider[]>([]);
    const [expedientes, setExpedientes] = useState<Expediente[]>([]);

    const companyQuery = activeCompanyId && activeCompanyId !== "all" ? `?company_id=${activeCompanyId}` : "";

    const fetchAll = useCallback(async () => {
        setLoading(true);
        try {
            const [dRes, pRes, eRes] = await Promise.all([
                fetch(`/api/documents${companyQuery}`),
                fetch(`/api/documents/providers${companyQuery}`),
                fetch(`/api/documents/expedientes${companyQuery}`)
            ]);
            if (dRes.ok) setDocs((await dRes.json()).data || []);
            if (pRes.ok) setProviders((await pRes.json()).data || []);
            if (eRes.ok) setExpedientes((await eRes.json()).data || []);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    }, [companyQuery]);

    useEffect(() => { fetchAll(); }, [fetchAll]);

    const activeProviders = providers.filter(p => p.status === 'ACTIVE').length;

    // Actions Fake Mocks for the UI form submissions (they would naturally call the endpoints we built)
    const handleAddExpediente = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        await fetch(`/api/documents/expedientes`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ company_id: activeCompanyId, name: fd.get("name"), description: fd.get("description") })
        });
        fetchAll();
    };

    const tabs = [
        { id: "dashboard", label: "Dashboard", icon: Activity },
        { id: "explorer", label: "Explorador (0-Binary)", icon: FolderTree },
        { id: "expedientes", label: "Expedientes", icon: Briefcase },
        { id: "connections", label: "Conexiones Externas", icon: Link2 }
    ];

    return (
        <EnterprisePageTemplate
            title="GESTIÓN DOCUMENTAL"
            description="Motor documental Multi-Company sin almacenamiento binario interno."
            breadcrumb={[{ label: "Corporativo", href: "/" }, "Gestión Documental"]}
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
                    Sincronizar Arquitectura
                </button>
            }
            headerMetrics={
                <>
                    <div>
                        <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Metadatos Activos</div>
                        <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: "var(--foreground)" }}>{docs.length}</div>
                    </div>
                    <div>
                        <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Nodos Externos</div>
                        <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: activeProviders > 0 ? T.green : T.amber }}>{activeProviders} Activos</div>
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

            {loading && docs.length === 0 ? (
                 <div style={{ padding: 40, textAlign: "center", color: "var(--text-muted)", fontFamily: "var(--font-mono)", fontSize: 11 }}>Sincronizando nodos documentales...</div>
            ) : tab === "dashboard" ? (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 16 }}>
                    <div style={{ padding: 20, borderRadius: 16, background: "var(--color-card-bg)", border: "0.5px solid var(--color-card-border)" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, color: T.violet, marginBottom: 16 }}>
                            <Workflow size={16} />
                            <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 14 }}>Resumen de Operatividad</span>
                        </div>
                        <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 12 }}>
                           <li style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                               <span style={{ color: "var(--text-secondary)" }}>Documentos Indexados (Metadatos)</span>
                               <span style={{ fontFamily: "var(--font-mono)", fontWeight: 700 }}>{docs.length}</span>
                           </li>
                           <li style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                               <span style={{ color: "var(--text-secondary)" }}>Expedientes de Agrupación</span>
                               <span style={{ fontFamily: "var(--font-mono)", fontWeight: 700 }}>{expedientes.length}</span>
                           </li>
                           <li style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                               <span style={{ color: "var(--text-secondary)" }}>Lecturas OCR/Mistral Pendientes</span>
                               <span style={{ fontFamily: "var(--font-mono)", fontWeight: 700, color: T.amber }}>0</span>
                           </li>
                        </ul>
                    </div>

                    <div style={{ padding: 20, borderRadius: 16, background: "var(--color-card-bg)", border: "0.5px solid var(--color-card-border)" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, color: T.green, marginBottom: 16 }}>
                            <ShieldCheck size={16} />
                            <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 14 }}>Estatus de Arquitectura "0-Binary"</span>
                        </div>
                        <p style={{ fontSize: 12, color: "var(--text-secondary)", lineHeight: 1.6 }}>
                            Lyntra actúa únicamente como administrador de índices y permisos. Ningún archivo físico se carga dentro del núcleo transaccional. Esto exonera al sistema de responsabilidades legales de custodia y abarata drásticamente el coste TCO.
                        </p>
                    </div>
                </div>
            ) : tab === "explorer" ? (
                <div style={{ padding: 20, borderRadius: 16, background: "var(--color-card-bg)", border: "0.5px solid var(--color-card-border)" }}>
                     <h3 style={{ fontSize: 14, fontFamily: "var(--font-display)", fontWeight: 700, marginBottom: 16 }}>Explorador Canónico</h3>
                     <table style={{ width: "100%", textAlign: "left", borderCollapse: "collapse", fontSize: 12 }}>
                         <thead>
                             <tr style={{ borderBottom: "1px solid var(--border-normal)", color: "var(--text-muted)" }}>
                                 <th style={{ paddingBottom: 8, fontWeight: 400 }}>Archivo (Ref)</th>
                                 <th style={{ paddingBottom: 8, fontWeight: 400 }}>Status</th>
                                 <th style={{ paddingBottom: 8, fontWeight: 400 }}>Proveedor Ex.</th>
                                 <th style={{ paddingBottom: 8, fontWeight: 400 }}>Expediente</th>
                             </tr>
                         </thead>
                         <tbody>
                             {docs.map(d => (
                                 <tr key={d.id} style={{ borderBottom: "0.5px solid var(--border-normal)" }}>
                                     <td style={{ padding: "12px 0", fontWeight: 700 }}>{d.filename}</td>
                                     <td style={{ padding: "12px 0", fontFamily: "var(--font-mono)", fontSize: 10, color: T.violet }}>{d.status}</td>
                                     <td style={{ padding: "12px 0", color: "var(--text-secondary)" }}>{d.provider?.provider_type || 'N/A'}</td>
                                     <td style={{ padding: "12px 0", color: "var(--text-secondary)" }}>{d.expediente?.name || 'Huérfano'}</td>
                                 </tr>
                             ))}
                             {docs.length === 0 && (
                                 <tr><td colSpan={4} style={{ padding: 20, textAlign: "center", color: "var(--text-muted)", fontSize: 11 }}>No hay metadata descubierta.</td></tr>
                             )}
                         </tbody>
                     </table>
                </div>
            ) : tab === "expedientes" ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                     <div style={{ padding: 20, borderRadius: 16, background: "var(--color-card-bg)", border: "0.5px solid var(--color-card-border)" }}>
                         <h3 style={{ fontSize: 14, fontFamily: "var(--font-display)", fontWeight: 700, marginBottom: 16 }}>Nuevo Expediente de Agrupación</h3>
                         <form onSubmit={handleAddExpediente} style={{ display: "flex", alignItems: "flex-end", gap: 12 }}>
                             <div style={{ flex: 1 }}>
                                 <label style={{ display: "block", fontSize: 10, color: "var(--text-secondary)", marginBottom: 4 }}>Nombre Clave</label>
                                 <input type="text" name="name" required style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: "1px solid var(--border-normal)", background: "var(--bg-surface)", color: "var(--foreground)"}} />
                             </div>
                             <div style={{ flex: 2 }}>
                                 <label style={{ display: "block", fontSize: 10, color: "var(--text-secondary)", marginBottom: 4 }}>Descripción / Motivo Fiscal</label>
                                 <input type="text" name="description" required style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: "1px solid var(--border-normal)", background: "var(--bg-surface)", color: "var(--foreground)"}} />
                             </div>
                             <button type="submit" style={{ padding: "10px 16px", borderRadius: 8, background: T.violet, color: "#fff", border: "none", cursor: "pointer", fontSize: 12, fontWeight: 700 }}>
                                 Crear Folio
                             </button>
                         </form>
                     </div>
                     <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 12 }}>
                        {expedientes.map(exp => (
                            <div key={exp.id} style={{ padding: 16, borderRadius: 12, border: "0.5px solid var(--border-normal)", background: "var(--bg-surface)" }}>
                                 <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>{exp.name}</div>
                                 <div style={{ fontSize: 11, color: "var(--text-secondary)", marginBottom: 12 }}>{exp.description}</div>
                                 <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                     <div style={{ fontSize: 9, fontFamily: "var(--font-mono)", padding: "2px 8px", background: `color-mix(in srgb, ${T.violet} 15%, transparent)`, color: T.violet, borderRadius: 4 }}>{exp.status}</div>
                                     <div style={{ fontSize: 9, fontFamily: "var(--font-mono)", color: "var(--text-muted)" }}>{exp.owner?.full_name || 'Sistema'}</div>
                                 </div>
                            </div>
                        ))}
                     </div>
                </div>
            ) : (
                <div style={{ padding: 20, borderRadius: 16, background: "var(--color-card-bg)", border: "0.5px solid var(--color-card-border)" }}>
                     <h3 style={{ fontSize: 14, fontFamily: "var(--font-display)", fontWeight: 700, marginBottom: 16 }}>Nodos de Almacenamiento Conectados</h3>
                     <table style={{ width: "100%", textAlign: "left", borderCollapse: "collapse", fontSize: 12 }}>
                         <thead>
                             <tr style={{ borderBottom: "1px solid var(--border-normal)", color: "var(--text-muted)" }}>
                                 <th style={{ paddingBottom: 8, fontWeight: 400 }}>Conexión</th>
                                 <th style={{ paddingBottom: 8, fontWeight: 400 }}>Tipo (Provider)</th>
                                 <th style={{ paddingBottom: 8, fontWeight: 400 }}>Ruta Lógica</th>
                                 <th style={{ paddingBottom: 8, fontWeight: 400 }}>Status</th>
                             </tr>
                         </thead>
                         <tbody>
                             {providers.map(p => (
                                 <tr key={p.id} style={{ borderBottom: "0.5px solid var(--border-normal)" }}>
                                     <td style={{ padding: "12px 0", fontWeight: 700 }}>{p.connection_name}</td>
                                     <td style={{ padding: "12px 0", fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-secondary)" }}>{p.provider_type}</td>
                                     <td style={{ padding: "12px 0", color: "var(--text-muted)" }}>{p.base_path || 'Root /'}</td>
                                     <td style={{ padding: "12px 0", color: p.status === 'ACTIVE' ? T.green : T.red }}>{p.status}</td>
                                 </tr>
                             ))}
                             {providers.length === 0 && (
                                 <tr><td colSpan={4} style={{ padding: 20, textAlign: "center", color: "var(--text-muted)", fontSize: 11 }}>Módulo desacoplado. No hay proveedores físicos enlazados.</td></tr>
                             )}
                         </tbody>
                     </table>
                </div>
            )}
        </EnterprisePageTemplate>
    );
}
