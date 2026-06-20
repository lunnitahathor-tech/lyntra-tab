"use client";

import React, { useState } from "react";
import { 
    ActivitySquare, 
    Settings2, 
    AlertTriangle, 
    CheckCircle2, 
    Zap, 
    Server,
    ShieldAlert,
    Clock
} from "lucide-react";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { T } from "@/shared/components/v2/tokens";
import { useCompany } from "@/contexts/CompanyContext";

export default function SystemHealthDashboard() {
    const { activeCompanyId } = useCompany();

    const [healthScore] = useState(99.9);

    const metrics = {
        coreSystem: { status: "OPERATIONAL", uptime: "99.99%" },
        jobsDeadLetter: 2, 
        jobsPending: 18, 
        securityEventsBlocked: 0,
        syncErrors: 1,
        billingGraceAccounts: 0
    };

    const modules = [
        { name: "Auth & RBAC Edge", status: "ok", desc: "Identity & Context Providers" },
        { name: "PostgreSQL Data Core", status: "ok", desc: "Persistence & Compute" },
        { name: "Asynchronous Worker Engine", status: "degraded", desc: "2 dead-letter jobs requiring clearance" },
        { name: "OpenBanking / Integrations", status: "degraded", desc: "1 webhook synchronization timeout" },
        { name: "Enterprise SRE & Security", status: "ok", desc: "Hardening Posture Maintained" },
        { name: "FinOps Quotas API", status: "ok", desc: "Limits and Controls Enforced" },
        { name: "Semantic Analytical Views", status: "ok", desc: "Data Quality OK" },
    ];

    const alerts = [
        { level: "WARN", type: "WORKER_TIMEOUT", target: "Sync_Bank_Job_2309", time: "Hace 20 min" },
        { level: "WARN", type: "INTEGRATION_SLOW", target: "Banking API Latency High (>2000ms)", time: "Hace 1 hora" }
    ];

    return (
        <EnterprisePageTemplate
            title="SYSTEM HEALTH & OBSERVABILITY"
            description="Lyntra SRE View. Consolidación del Monitor Operativo Transversal (Motor, Integraciones, FinOps y Core)."
            breadcrumb={[{ label: "Global", href: "/" }, "Plataforma", "Health"]}
            headerMetrics={
                <>
                    <div>
                        <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Platform Score (24h)</div>
                        <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: T.green }}>{healthScore}% <span style={{fontSize: 12, fontWeight:400, color: "var(--text-secondary)"}}>OPERATIONAL</span></div>
                    </div>
                    <div>
                        <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Dead Letter Q</div>
                        <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: metrics.jobsDeadLetter > 0 ? T.amber : T.green}}>{metrics.jobsDeadLetter} <span style={{fontSize: 12, fontWeight:400, color: "var(--text-secondary)"}}>Jobs</span></div>
                    </div>
                </>
            }
        >
            <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 24 }}>
                 {/* Main Column */}
                 <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                     <div style={{ padding: "16px 20px", borderRadius: 12, background: "var(--bg-surface)", border: "1px solid var(--border-normal)", display: "flex", flexDirection: "column", gap: 12 }}>
                         <h3 style={{ fontSize: 13, fontFamily: "var(--font-display)", fontWeight: 700, display: "flex", alignItems: "center", gap: 8, color: "var(--foreground)"}}>
                             <Server size={14} color={T.blue}/> Sub-systems Health State
                         </h3>
                         <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                             {modules.map((m, i) => (
                                  <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingBottom: 8, borderBottom: i < modules.length -1 ? "0.5px solid var(--border-normal)" : "none"}}>
                                      <div>
                                           <div style={{ fontSize: 12, fontWeight: 600 }}>{m.name}</div>
                                           <div style={{ fontSize: 10, color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>{m.desc}</div>
                                      </div>
                                      <div>
                                          {m.status === "ok" ? 
                                              (<span style={{ display: "flex", alignItems: "center", gap: 4, color: T.green, fontFamily: "var(--font-mono)", fontSize: 10 }}><CheckCircle2 size={12}/> PASSING</span>) : 
                                              (<span style={{ display: "flex", alignItems: "center", gap: 4, color: T.amber, fontFamily: "var(--font-mono)", fontSize: 10 }}><AlertTriangle size={12}/> DEGRADED</span>)
                                          }
                                      </div>
                                  </div>
                             ))}
                         </div>
                     </div>
                 </div>

                 {/* Side Column Data */}
                 <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                      {alerts.map((al, idx) => (
                          <div key={idx} style={{ padding: 16, borderRadius: 12, background: `color-mix(in srgb, ${T.amber} 10%, transparent)`, border: `1px solid color-mix(in srgb, ${T.amber} 30%, transparent)`, display: "flex", flexDirection: "column", gap: 8 }}>
                               <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 10, fontFamily: "var(--font-mono)"}}>
                                   <div style={{ color: T.amber, fontWeight: 700 }}><ShieldAlert size={10} style={{display: "inline", marginRight: 4}}/> {al.level}</div>
                                   <div style={{ color: "var(--text-muted)" }}>{al.time}</div>
                               </div>
                               <div style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)" }}>{al.type}</div>
                               <div style={{ fontSize: 11, color: "var(--text-secondary)" }}>{al.target}</div>
                          </div>
                      ))}
                 </div>
            </div>
        </EnterprisePageTemplate>
    );
}
