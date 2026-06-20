"use client";

import React, { useState } from "react";
import { 
    FileText, 
    Download, 
    CalendarClock, 
    CheckCircle2, 
    BarChart3,
    Clock,
    Lock
} from "lucide-react";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { T } from "@/shared/components/v2/tokens";
import { useCompany } from "@/contexts/CompanyContext";

export default function ReportingDashboard() {
    const { activeCompanyId } = useCompany();
    const [tab, setTab] = useState<"templates" | "history">("templates");
    const [generating, setGenerating] = useState<string | null>(null);

    const templates = [
        { code: "EXEC_BOARD_01", name: "Board Executive Summary", category: "EXECUTIVE", desc: "Consolidated liquidity, runway, AI analysis and FinOps health across entities.", roles: ["CFO", "CEO", "SUPERADMIN"] },
        { code: "TREASURY_POS_01", name: "Treasury Position Snapshot", category: "TREASURY", desc: "Detail of all banking accounts, limits and operational balances.", roles: ["TREASURER", "CFO"] },
        { code: "FISCAL_Q_CLOSE_01", name: "Fiscal Quarter Closure", category: "FISCAL", desc: "Consolidated VAT logs, retentions and reconciled journal integrity.", roles: ["ACCOUNTANT", "CFO", "COMPLIANCE"] }
    ];

    const history = [
        { runId: "r-939a-324f", template: "Board Executive Summary", date: "Hace 2 horas", format: "PDF", author: "SysAdmin", status: "SUCCESS" },
        { runId: "r-922b-112f", template: "Treasury Position Snapshot", date: "Ayer", format: "XLSX", author: "CFO Account", status: "SUCCESS" }
    ];

    const generateReport = async (code: string) => {
        setGenerating(code);
        try {
            const res = await fetch("/api/reports/generate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ templateCode: code, format: "PDF" })
            });
            const data = await res.json();
            if (data.success) {
                alert(`Informe generado con éxito. ID: ${data.executionId}. Referencia encriptada: ${data.reference}`);
            } else {
                alert(`Error: ${data.error}`);
            }
        } catch (e) {
            console.error(e);
            alert("Error general generando reporte");
        }
        setGenerating(null);
    };

    return (
        <EnterprisePageTemplate
            title="EXECUTIVE REPORTING"
            description="Centro de generación formal y distribuible de artefactos PDF/XLSX. Integrado sobre la capa semántica unificada."
            breadcrumb={[{ label: "Global", href: "/" }, "Analítica", "Reporting"]}
            headerMetrics={
                <>
                    <div>
                        <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Reportes Generados (Mensual)</div>
                        <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: "var(--foreground)" }}>214 <span style={{fontSize: 12, fontWeight:400, color: "var(--text-secondary)"}}>Exportes</span></div>
                    </div>
                </>
            }
        >
            <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
                <button onClick={() => setTab("templates")} style={{
                    padding: "8px 20px", borderRadius: 10, cursor: "pointer",
                    fontFamily: "var(--font-mono)", fontSize: 10, textTransform: "uppercase",
                    letterSpacing: "0.08em", fontWeight: 700, transition: "all 150ms",
                    display: "flex", alignItems: "center", gap: 8,
                    background: tab === "templates" ? `color-mix(in srgb, ${T.cyan} 15%, transparent)` : "var(--bg-surface2)",
                    color: tab === "templates" ? T.cyan : "var(--text-secondary)",
                    border: tab === "templates" ? `0.5px solid color-mix(in srgb, ${T.cyan} 30%, transparent)` : "0.5px solid var(--border-normal)",
                }}>
                    <FileText size={12} /> Modelos & Plantillas
                </button>

                <button onClick={() => setTab("history")} style={{
                    padding: "8px 20px", borderRadius: 10, cursor: "pointer",
                    fontFamily: "var(--font-mono)", fontSize: 10, textTransform: "uppercase",
                    letterSpacing: "0.08em", fontWeight: 700, transition: "all 150ms",
                    display: "flex", alignItems: "center", gap: 8,
                    background: tab === "history" ? `color-mix(in srgb, ${T.blue} 15%, transparent)` : "var(--bg-surface2)",
                    color: tab === "history" ? T.blue : "var(--text-secondary)",
                    border: tab === "history" ? `0.5px solid color-mix(in srgb, ${T.blue} 30%, transparent)` : "0.5px solid var(--border-normal)",
                }}>
                    <Clock size={12} /> Historial & Snapshots
                </button>
            </div>

            {tab === "templates" ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                    {templates.map((tpl, idx) => (
                        <div key={idx} style={{ 
                            padding: 24, borderRadius: 16, background: "var(--color-card-bg)", 
                            border: "1px solid var(--border-normal)", display: "flex", justifyContent: "space-between", alignItems: "center"
                        }}>
                             <div style={{ display: "flex", flexDirection: "column", gap: 8}}>
                                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                                      <h3 style={{ fontSize: 15, fontFamily: "var(--font-display)", fontWeight: 700, color: "var(--foreground)"}}>
                                         {tpl.name}
                                      </h3>
                                      <span style={{ fontSize: 10, fontFamily: "var(--font-mono)", padding: "2px 8px", background: "var(--bg-surface3)", borderRadius: 4, border: "0.5px solid var(--border-normal)"}}>
                                          {tpl.category}
                                      </span>
                                  </div>
                                  <p style={{ fontSize: 13, color: "var(--text-secondary)", maxWidth: "600px", lineHeight: "1.4" }}>{tpl.desc}</p>
                                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}>
                                      <Lock size={12} color="var(--text-muted)"/>
                                      <span style={{ fontSize: 11, fontFamily: "var(--font-mono)", color: "var(--text-muted)"}}>Permitted Audiences: {tpl.roles.join(', ')}</span>
                                  </div>
                             </div>
                             <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                                  <button style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid var(--border-normal)", display: "flex", alignItems: "center", gap: 8, fontSize: 12, cursor: "pointer", background: "transparent", color: "var(--text-secondary)" }}>
                                       <CalendarClock size={14}/> Schedule
                                  </button>
                                  <button onClick={() => generateReport(tpl.code)} disabled={generating === tpl.code} style={{ padding: "8px 16px", borderRadius: 8, background: T.cyan, color: "#fff", border: "none", display: "flex", alignItems: "center", gap: 8, fontSize: 12, fontWeight: 600, cursor: generating ? "wait" : "pointer" }}>
                                       {generating === tpl.code ? <Clock size={14} className="animate-spin" /> : <Download size={14}/>} Generar PDF
                                  </button>
                             </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div style={{ padding: "24px 0" }}>
                     <table style={{ width: "100%", textAlign: "left", borderCollapse: "collapse", fontSize: 12, fontFamily: "var(--font-sans)" }}>
                         <thead>
                             <tr style={{ borderBottom: "1px solid var(--border-normal)", color: "var(--text-muted)" }}>
                                 <th style={{ paddingBottom: 8, fontWeight: 400 }}>Fecha Generación</th>
                                 <th style={{ paddingBottom: 8, fontWeight: 400 }}>Plantilla Origen</th>
                                 <th style={{ paddingBottom: 8, fontWeight: 400 }}>Format</th>
                                 <th style={{ paddingBottom: 8, fontWeight: 400 }}>Actor</th>
                                 <th style={{ paddingBottom: 8, fontWeight: 400 }}>Snapshot Status</th>
                                 <th style={{ paddingBottom: 8, fontWeight: 400, textAlign: "right" }}>Recursos</th>
                             </tr>
                         </thead>
                         <tbody>
                             {history.map((h, i) => (
                                 <tr key={i} style={{ borderBottom: "0.5px solid var(--border-subtle)" }}>
                                      <td style={{ padding: "16px 0", color: "var(--foreground)", fontFamily: "var(--font-mono)", fontSize: 11 }}>{h.date}</td>
                                      <td style={{ padding: "16px 0", fontWeight: 600, color: "var(--foreground)" }}>{h.template}</td>
                                      <td style={{ padding: "16px 0", color: "var(--text-secondary)", fontFamily: "var(--font-mono)", fontSize: 11 }}>{h.format}</td>
                                      <td style={{ padding: "16px 0", color: "var(--text-secondary)" }}>{h.author}</td>
                                      <td style={{ padding: "16px 0" }}>
                                          <span style={{ display: "flex", alignItems: "center", gap: 4, color: T.green, fontFamily: "var(--font-mono)", fontSize: 10 }}><CheckCircle2 size={12}/> {h.status}</span>
                                      </td>
                                      <td style={{ padding: "16px 0", textAlign: "right" }}>
                                          <button style={{ padding: "4px 12px", borderRadius: 6, background: "var(--bg-surface2)", border: "0.5px solid var(--border-normal)", color: "var(--foreground)", fontSize: 11, cursor: "pointer" }}>Descargar Blobs</button>
                                      </td>
                                 </tr>
                             ))}
                         </tbody>
                     </table>
                </div>
            )}
        </EnterprisePageTemplate>
    );
}
