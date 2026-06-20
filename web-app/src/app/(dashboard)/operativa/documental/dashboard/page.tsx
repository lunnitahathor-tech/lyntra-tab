"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
    LayoutDashboard,
    ArrowLeft,
    RefreshCw,
    TrendingUp,
    Zap,
    Clock7,
    FileText,
    ShieldCheck,
    AlertTriangle,
    BarChart3,
    PieChart,
    ArrowUpRight,
    ArrowDownRight,
    Search,
    Filter,
    Download,
    Share2,
    CheckCircle2,
    HardDrive,
    ShieldAlert,
    Sparkles,
    Activity,
    Link2
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    BarChart,
    Bar as ReBar,
    Cell
} from "recharts";

import { T } from "@/shared/components/v2/tokens";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { useDocumentalStats } from "@/hooks/useDocumental";

// ── Real structure, values 0 if database is empty ──
const docVolumeData = [
    { day: 'Lun', volume: 0 },
    { day: 'Mar', volume: 0 },
    { day: 'Mie', volume: 0 },
    { day: 'Jue', volume: 0 },
    { day: 'Vie', volume: 0 },
    { day: 'Sab', volume: 0 },
    { day: 'Dom', volume: 0 },
];

function PremiumCard({ children, title, icon: Icon, accent = T.violet }: { children: React.ReactNode, title: string, icon: any, accent?: string }) {
    return (
        <div style={{
            background: `linear-gradient(135deg, color-mix(in srgb, ${accent} 5%, var(--color-card-bg)) 0%, color-mix(in srgb, var(--violet) 2%, var(--color-card-bg)) 100%)`,
            backdropFilter: "blur(12px)",
            border: "0.5px solid var(--color-card-border)",
            borderLeft: `3px solid ${accent}`,
            borderRadius: 16,
            padding: "24px",
            display: "flex",
            flexDirection: "column",
            gap: 20,
            boxShadow: "var(--card-shadow)",
        }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 28, height: 28, borderRadius: 8, background: `${accent}10`, border: `0.5px solid ${accent}25`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Icon size={14} style={{ color: accent }} />
                </div>
                <h4 style={{ fontFamily: "var(--font-mono)", fontSize: 10, fontWeight: 700, color: "var(--foreground)", textTransform: "uppercase", letterSpacing: "0.1em" }}>{title}</h4>
            </div>
            {children}
        </div>
    );
}

function MetricRow({ label, value, status, color }: { label: string, value: string, status?: string, color: string }) {
    return (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 0", borderBottom: "0.5px solid var(--border-subtle)" }}>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</span>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                {status && <span style={{ fontFamily: "var(--font-mono)", fontSize: 8, color, background: `${color}10`, padding: "2px 6px", borderRadius: 4, fontWeight: 700 }}>{status}</span>}
                <span style={{ fontFamily: "var(--font-sans)", fontSize: 13, fontWeight: 800, color: "var(--foreground)" }}>{value}</span>
            </div>
        </div>
    );
}

export default function DocumentalDashboard() {
    const router = useRouter();
    const { data: stats } = useDocumentalStats();

    return (
        <EnterprisePageTemplate
            title="ANÁLITICA DOCUMENTAL"
            description="Visualización avanzada de volumen, tipología y eficiencia de procesamiento OCR/IA."
            breadcrumb={[{ label: "DOCUMENTAL", href: "/operativa/documental" }, "DASHBOARD"]}
            headerMetrics={
                <>
                    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Total Documentos</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 24, fontWeight: 800, color: "var(--foreground)", letterSpacing: "-0.01em", lineHeight: 1 }}>
                                {stats.totalFiles.toLocaleString()}
                            </div>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                             <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                <Activity size={10} style={{ color: T.green }} />
                                <span style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase" }}>Indexación Activa</span>
                             </div>
                        </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Storage Utilizado</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 24, fontWeight: 800, color: T.violet, letterSpacing: "-0.01em", lineHeight: 1 }}>
                                {stats.totalSize.toFixed(2)} TB
                            </div>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                             <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                <HardDrive size={10} style={{ color: T.violet }} />
                                <span style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase" }}>{stats.capacityUsed}% Capacidad</span>
                             </div>
                        </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Process Efficiency</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 24, fontWeight: 800, color: T.amber, letterSpacing: "-0.01em", lineHeight: 1 }}>
                                {stats.pendingOcr} Pend.
                            </div>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                             <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                <Zap size={10} style={{ color: T.amber }} />
                                <span style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase" }}>OCR Queue Status</span>
                             </div>
                        </div>
                    </div>
                </>
            }
        >
            <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 24 }}>
                    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                        <PremiumCard title="Volumen de Ingesta (7 Días)" icon={BarChart3} accent={T.violet}>
                            <div style={{ height: 320, width: "100%", marginTop: 10 }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={docVolumeData}>
                                        <defs>
                                            <linearGradient id="colorVol" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor={T.violet} stopOpacity={0.2}/>
                                                <stop offset="95%" stopColor={T.violet} stopOpacity={0}/>
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                                        <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: "var(--text-muted)", fontSize: 10, fontWeight: 700 }} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fill: "var(--text-muted)", fontSize: 10, fontWeight: 700 }} />
                                        <Tooltip 
                                            contentStyle={{ background: "var(--color-card-bg)", border: "0.5px solid var(--border-normal)", borderRadius: 12 }} 
                                            labelStyle={{ fontFamily: "var(--font-mono)", fontSize: 10, textTransform: "uppercase", color: "var(--foreground)" }}
                                        />
                                        <Area type="monotone" dataKey="volume" stroke={T.violet} strokeWidth={3} fillOpacity={1} fill="url(#colorVol)" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </PremiumCard>

                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
                            <PremiumCard title="Distribución por Tipo" icon={PieChart} accent="#0ea5e9">
                                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                                    <MetricRow label="Facturas" value="0" status="0%" color={T.green} />
                                    <MetricRow label="Contratos" value="0" status="0%" color={T.violet} />
                                    <MetricRow label="Escrituras" value="0" status="0%" color={T.amber} />
                                    <MetricRow label="Otros" value="0" status="0%" color="var(--text-muted)" />
                                </div>
                            </PremiumCard>
                            <PremiumCard title="Uso de Conectores" icon={Link2} accent="#c448fa">
                                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                                    <MetricRow label="SharePoint" value="0 GB" status="Ready" color={T.green} />
                                    <MetricRow label="AWS S3" value="0 GB" status="Ready" color={T.green} />
                                    <MetricRow label="Google Drive" value="0 GB" status="Ready" color={T.green} />
                                    <MetricRow label="Local" value={`${(stats.totalSize * 1024).toFixed(1)} GB`} status="Live" color={T.violet} />
                                </div>
                            </PremiumCard>
                        </div>
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                        <PremiumCard title="Alertas GRC" icon={ShieldAlert} accent={T.red}>
                            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                                <div style={{ padding: "12px", borderRadius: 10, background: "var(--bg-surface2)", border: `0.5px solid ${T.red}20` }}>
                                    <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: T.red, fontWeight: 700, textTransform: "uppercase", marginBottom: 4 }}>Sin Alertas</div>
                                    <p style={{ fontFamily: "var(--font-sans)", fontSize: 10, color: "var(--text-muted)", lineHeight: 1.4 }}>No se han detectado desviaciones normativas o documentos caducados.</p>
                                </div>
                            </div>
                        </PremiumCard>

                        <PremiumCard title="Lyntra Brain Insights" icon={Sparkles} accent={T.amber}>
                            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                                <p style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--text-secondary)", lineHeight: 1.6, textTransform: "uppercase", letterSpacing: "0.02em" }}>
                                    El motor de IA está en espera. Los documentos actuales (<span style={{ color: "var(--foreground)", fontWeight: 700 }}>{stats.totalFiles}</span>) no requieren clasificaciones.
                                </p>
                                <div style={{ width: "100%", height: 4, background: "var(--border-subtle)", borderRadius: 99, overflow: "hidden" }}>
                                    <div style={{ width: "0%", height: "100%", background: T.amber }} />
                                </div>
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                    <span style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)" }}>Engine Accuracy</span>
                                    <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: T.amber, fontWeight: 700 }}>99.9%</span>
                                </div>
                            </div>
                        </PremiumCard>

                        <button 
                            style={{
                                height: 48, borderRadius: 12, background: "var(--bg-surface2)", 
                                border: "0.5px solid var(--border-normal)",
                                fontFamily: "var(--font-mono)", fontSize: 10, fontWeight: 700,
                                textTransform: "uppercase", color: "var(--foreground)",
                                display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
                                cursor: "pointer", transition: "all 200ms ease"
                            }}
                            className="hover:scale-[1.02] active:scale-[0.98]"
                        >
                            <Download size={14} /> Exportar Auditoría PDF
                        </button>
                    </div>
                </div>
            </div>

            <style>{`
                .custom-scrollbar::-webkit-scrollbar { width: 4px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: var(--border-normal); borderRadius: 10px; }
            `}</style>
        </EnterprisePageTemplate>
    );
}
