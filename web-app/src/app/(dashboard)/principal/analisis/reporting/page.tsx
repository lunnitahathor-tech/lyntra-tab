 "use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Activity, ArrowLeft, BarChart3, FileText, Landmark, ShieldCheck, Sparkles, TrendingUp } from "lucide-react";
import { useReportingStats } from "@/hooks/useTreasury";
import { useCompany } from "@/contexts/CompanyContext";
import { useToast } from "@/contexts/ToastContext";
import { T } from "@/shared/components/v2/tokens";

// ── Components ───────────────────────────────────────────────────────────────

function ActivityRow({ item }: { item: any }) {
    const Icon = item.icon || FileText;
    const color = item.color || (item.type === "success" ? T.green : item.type === "info" ? T.violet : T.muted);
    return (
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ 
                width: 22, height: 22, borderRadius: 6, 
                background: `color-mix(in srgb, ${color} 10%, transparent)`, 
                border: `0.5px solid color-mix(in srgb, ${color} 20%, transparent)`, 
                display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 
            }}>
                <Icon size={10} style={{ color }} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ 
                    fontFamily: "var(--font-mono)", fontSize: 9, 
                    color: "var(--foreground)", textTransform: "uppercase", 
                    letterSpacing: "0.04em", lineHeight: 1.2, 
                    overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" 
                }}>
                    {item.label}
                </div>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", marginTop: 1 }}>{item.time}</div>
            </div>
        </div>
    );
}

function ReportCard({ template }: { template: any }) {
    const Icon = template.icon;
    return (
        <motion.div
            whileHover={{ translateY: -3 }}
            style={{
                position: "relative",
                background: `linear-gradient(135deg, color-mix(in srgb, ${template.color} 12%, var(--bg-card)) 0%, color-mix(in srgb, var(--violet) 4%, var(--bg-card)) 100%)`,
                backdropFilter: "blur(8px)",
                borderTop: "0.5px solid color-mix(in srgb, var(--violet), transparent 40%)",
                borderRight: "0.5px solid color-mix(in srgb, var(--violet), transparent 40%)",
                borderBottom: "0.5px solid color-mix(in srgb, var(--violet), transparent 40%)",
                borderLeft: `3px solid ${template.color}`,
                boxShadow: "var(--card-shadow)",
                borderRadius: 14,
                padding: "18px 20px",
                display: "flex",
                flexDirection: "column",
                gap: 16,
                cursor: "pointer",
                transition: "all 200ms ease",
                overflow: "hidden",
            }}
            className="module-card-v2"
        >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div style={{ width: 34, height: 34, borderRadius: 9, background: `${template.color}15`, border: `0.5px solid ${template.color}25`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <Icon size={16} style={{ color: template.color }} />
                </div>
                <span style={{ padding: "2px 8px", borderRadius: 4, background: "var(--bg-surface2)", border: "0.5px solid var(--border-normal)", fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--foreground)", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                    {template.type}
                </span>
            </div>
            <div>
                <h3 style={{ fontFamily: "var(--font-display, 'Syne', sans-serif)", fontWeight: 700, fontSize: 13, color: "var(--foreground)", textTransform: "uppercase", letterSpacing: "0.02em", lineHeight: 1.2 }}>{template.title}</h3>
                <p style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.04em", lineHeight: 1.5, marginTop: 4 }}>Perfil analítico V5</p>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: "auto", borderTop: "0.5px solid rgba(255,255,255,0.05)", paddingTop: 10 }}>
                <Activity size={10} style={{ color: template.color }} />
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Ready to export</span>
            </div>
        </motion.div>
    );
}

// ── Data ─────────────────────────────────────────────────────────────────────

const reportTemplates = [
    { title: "Financiero & P&L",             type: "PDF",  icon: BarChart3,   color: T.violet },
    { title: "Matriz de Liquidez Global",  type: "XLSX", icon: Landmark,    color: T.green },
    { title: "Auditoría GRC & Compliance", type: "PDF",  icon: ShieldCheck, color: T.amber },
    { title: "Proyección de Deuda",         type: "PPTX", icon: TrendingUp,  color: T.red },
];

// ── Main Component ──────────────────────────────────────────────────────────

export default function ReportingHubPage() {
    const router = useRouter();
    const { toast } = useToast();
    const { activeCompanyId } = useCompany();
    const { data, isLoading } = useReportingStats(activeCompanyId);

    if (isLoading) {
        return <div className="min-h-screen bg-transparent p-12 flex items-center justify-center text-[10px] font-mono animate-pulse uppercase tracking-[0.2em] text-[#C448FA]">Invocando Motor de Reporting V5...</div>
    }

    const stats = data?.stats || { total_reports: 0, growth_pct: 0, engine_status: "Offline", next_run: "N/A" };
    const initialActivity = data?.recent_activity || [];

    return (
        <div style={{ minHeight: "100vh", padding: "24px 28px", display: "flex", flexDirection: "column", gap: 20 }}
             className="animate-in fade-in duration-500">

            {/* ── HERO ── */}
            <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                style={{
                    position: "relative",
                    overflow: "hidden",
                    borderRadius: 18,
                    background: "linear-gradient(135deg, color-mix(in srgb, var(--violet), transparent 82%) 0%, color-mix(in srgb, var(--sidebar), transparent 88%) 100%)",
                    backdropFilter: "blur(12px)",
                    border: "0.5px solid color-mix(in srgb, var(--violet), var(--color-card-border) 40%)",
                    padding: "28px 36px",
                    display: "flex",
                    flexDirection: "column",
                    gap: 16,
                    boxShadow: "var(--card-shadow)",
                }}
            >
                {/* BG decoration */}
                <div style={{ position: "absolute", top: -60, right: "10%", width: 250, height: 250, borderRadius: "50%", background: "var(--violet-glow)", filter: "blur(80px)", pointerEvents: "none" }} />

                {/* HEADER ROW */}
                <div style={{ display: "flex", flexDirection: "column", gap: 8, position: "relative", zIndex: 1 }}>
                    <button onClick={() => router.push("/principal/analisis")} style={{
                        display: "flex", alignItems: "center", gap: 8, padding: "0", background: "none", border: "none",
                        fontFamily: "var(--font-mono)", fontSize: 9, color: T.violet, textTransform: "uppercase",
                        letterSpacing: "0.15em", cursor: "pointer", marginBottom: 4
                    }}>
                        <ArrowLeft size={11} /> Volver a Analítica
                    </button>
                    <h1 style={{ 
                        fontFamily: "var(--font-display, 'Syne', sans-serif)", 
                        fontWeight: 700, 
                        fontSize: 28, 
                        color: "var(--foreground)", 
                        textTransform: "uppercase", 
                        letterSpacing: "0.04em", 
                        lineHeight: 1, 
                        margin: 0,
                    }}>
                        CONSOLA DE <span style={{ color: T.violet }}>REPORTES</span>
                    </h1>
                    <p style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-secondary)", letterSpacing: "0.04em", lineHeight: 1.7, textTransform: "uppercase", margin: 0 }}>
                        Generación automatizada de informes financieros y consolidados. <span style={{ color: "var(--foreground)" }}>Motor de exportación V5 activo.</span>
                    </p>
                </div>

                {/* DASHBOARD GRID (3 Columns) */}
                <div style={{ 
                    display: "grid", 
                    gridTemplateColumns: "repeat(3, 1fr)", 
                    gap: 32, 
                    position: "relative", 
                    zIndex: 1,
                    borderTop: "0.5px solid var(--border-subtle)",
                    paddingTop: 16,
                }}>
                    {/* COL 1 */}
                    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Informes Generados</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: "var(--foreground)", letterSpacing: "-0.01em", lineHeight: 1 }}>{stats.total_reports} <span style={{ fontSize: 10, color: T.green }}>+{stats.growth_pct}%</span></div>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                            {initialActivity.slice(0, 2).map((item: any, i: number) => (
                                <ActivityRow key={i} item={item} />
                            ))}
                        </div>
                    </div>

                    {/* COL 2 */}
                    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Estado del Motor</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: T.green, letterSpacing: "-0.01em", textTransform: "uppercase", lineHeight: 1 }}>{stats.engine_status}</div>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                            {initialActivity.slice(2, 4).map((item: any, i: number) => (
                                <ActivityRow key={i} item={item} />
                            ))}
                        </div>
                    </div>

                    {/* COL 3 */}
                    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Próxima Automatización</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: "var(--foreground)", letterSpacing: "-0.01em", lineHeight: 1 }}>{stats.next_run}</div>
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* ── REPORT TEMPLATES GRID ── */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
                {reportTemplates.map((item) => (
                    <ReportCard key={item.title} template={item} />
                ))}
            </div>

            {/* ── BRAIN AI ACTION ── */}
            <div style={{
                position: "relative",
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "20px 24px",
                background: "linear-gradient(135deg, color-mix(in srgb, var(--violet), transparent 94%) 0%, color-mix(in srgb, var(--sidebar), transparent 96%) 100%)",
                backdropFilter: "blur(12px)",
                border: "0.5px solid color-mix(in srgb, var(--violet), var(--color-card-border) 40%)",
                boxShadow: "var(--card-shadow)",
                borderRadius: 18,
                overflow: "hidden",
            }}>
                <div style={{ position: "absolute", top: 0, left: 0, bottom: 0, width: 3, background: T.violet }} />
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                    <div style={{ width: 44, height: 44, borderRadius: 12, background: "rgba(124, 92, 252, 0.1)", border: "0.5px solid rgba(124, 92, 252, 0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <Sparkles size={20} style={{ color: T.violet }} />
                    </div>
                    <div>
                        <div style={{ fontFamily: "var(--font-display, 'Syne', sans-serif)", fontWeight: 700, fontSize: 16, color: "var(--foreground)", textTransform: "uppercase", letterSpacing: "0.02em" }}>Generador Maestro Brain AI</div>
                        <p style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-secondary)", marginTop: 4, textTransform: "uppercase" }}>Crea un resumen ejecutivo consolidado utilizando lenguaje natural y visión 360 del grupo.</p>
                    </div>
                </div>
                <button
                    onClick={() => toast("Iniciando Brain Consolidation...", "success")}
                    style={{
                        padding: "10px 24px", borderRadius: 8, cursor: "pointer",
                        border: "none", background: T.violet,
                        fontFamily: "var(--font-sans)", fontWeight: 700, fontSize: 11, color: "#FFFFFF",
                        textTransform: "uppercase", letterSpacing: "0.1em",
                        transition: "all 200ms ease",
                    }}
                    className="brain-btn"
                >
                    Ejecutar Neuro-Consolidación →
                </button>
            </div>

            <style>{`
                .module-card-v2:hover { border-color: color-mix(in srgb, var(--violet), transparent 20%) !important; transform: translateY(-4px); }
                .brain-btn:hover { filter: brightness(1.1); transform: scale(1.02); }
            `}</style>
        </div>
    );
}
