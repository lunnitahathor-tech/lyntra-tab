"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Zap, Shield, Clock, CheckCircle2, XCircle, AlertTriangle,
    Plus, Power, PowerOff, RefreshCw, ChevronRight, Activity, Bell, CalendarClock, Play, HeartPulse, ServerCog
} from "lucide-react";
import { useCompany } from "@/contexts/CompanyContext";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { T } from "@/shared/components/v2/tokens";

// ─── Types ───────────────────────────────────────────────────────────────────
type Rule = {
    id: string;
    name: string;
    description: string;
    trigger_event: string;
    action: string;
    severity: string;
    is_active: boolean;
    created_at: string;
};

type Approval = {
    id: string;
    entity_type: string;
    status: string;
    reason: string;
    created_at: string;
    requester?: { full_name: string };
    approver?: { full_name: string };
};

type Job = {
    id: string;
    job_type: string;
    status: string;
    created_at: string;
    completed_at: string | null;
    error_details: string | null;
    attempts: number;
};

type Schedule = {
    id: string;
    name: string;
    job_type: string;
    schedule_type: string;
    cron_expression: string;
    next_run_at: string;
    is_active: boolean;
};

// ─── Helpers ─────────────────────────────────────────────────────────────────
const severityColor: Record<string, string> = {
    CRITICAL: T.red,
    HIGH: "#f97316",
    MEDIUM: T.amber,
    LOW: T.green,
};

const statusIcon: Record<string, any> = {
    PENDING: Clock,
    PROCESSING: RefreshCw,
    COMPLETED: CheckCircle2,
    FAILED: XCircle,
    APPROVED: CheckCircle2,
    REJECTED: XCircle,
    RETRY: RefreshCw,
    CANCELLED: XCircle,
};

const triggerLabels: Record<string, string> = {
    BALANCE_BELOW_THRESHOLD: "Saldo bajo umbral",
    FORECAST_CASH_GAP: "Gap de caja previsto",
    AGING_CRITICAL: "Aging crítico",
    FISCAL_DEADLINE: "Vencimiento fiscal",
    CHECKLIST_STALLED: "Checklist estancada",
    TASK_OVERDUE: "Tarea vencida",
    IMPORT_FAILED: "Importación fallida",
    AI_RISK_DETECTED: "Riesgo IA detectado",
    RECONCILIATION_MISMATCH: "Descuadre conciliación",
    USER_CREATED: "Usuario creado",
    USER_DEACTIVATED: "Usuario desactivado",
};

const actionLabels: Record<string, string> = {
    CREATE_TASK: "Crear Tarea",
    CREATE_ALERT: "Crear Alerta",
    CREATE_NOTIFICATION: "Notificación",
    CREATE_APPROVAL: "Solicitar Aprobación",
    LOG_AUDIT: "Registrar en Auditoría",
    ENQUEUE_JOB: "Encolar Trabajo",
};

// ── Badge ────────────────────────────────────────────────────────────────────
function StatusBadge({ status, color }: { status: string; color: string }) {
    const Icon = statusIcon[status] || Activity;
    return (
        <span style={{
            display: "inline-flex", alignItems: "center", gap: 4,
            padding: "2px 8px", borderRadius: 6, fontSize: 9,
            fontFamily: "var(--font-mono)", fontWeight: 700,
            textTransform: "uppercase", letterSpacing: "0.08em",
            background: `color-mix(in srgb, ${color} 12%, transparent)`,
            color, border: `0.5px solid color-mix(in srgb, ${color} 25%, transparent)`,
        }}>
            <Icon size={10} />
            {status}
        </span>
    );
}

// ══════════════════════════════════════════════════════════════════════════════
// MAIN PAGE
// ══════════════════════════════════════════════════════════════════════════════
export default function AutomationPage() {
    const { activeCompanyId } = useCompany();
    const [tab, setTab] = useState<"health" | "rules" | "approvals" | "jobs" | "scheduler">("health");
    const [rules, setRules] = useState<Rule[]>([]);
    const [approvals, setApprovals] = useState<Approval[]>([]);
    const [jobs, setJobs] = useState<Job[]>([]);
    const [schedules, setSchedules] = useState<Schedule[]>([]);
    const [health, setHealth] = useState<any>(null);
    const [dlq, setDlq] = useState<Job[]>([]);
    const [loading, setLoading] = useState(true);
    const [runningWorker, setRunningWorker] = useState(false);

    const companyQuery = activeCompanyId && activeCompanyId !== "all" ? `?company_id=${activeCompanyId}` : "";

    const fetchAll = useCallback(async () => {
        setLoading(true);
        try {
            const [rulesRes, approvalsRes, jobsRes, schedRes, healthRes, dlqRes] = await Promise.all([
                fetch(`/api/automation/rules${companyQuery}`),
                fetch(`/api/automation/approvals${companyQuery}`),
                fetch(`/api/automation/jobs${companyQuery}`),
                fetch(`/api/automation/scheduler${companyQuery}`),
                fetch(`/api/automation/health${companyQuery}`),
                fetch(`/api/automation/deadletter${companyQuery}`),
            ]);
            const [rd, ad, jd, sd, hd, dd] = await Promise.all([
                rulesRes.json(), approvalsRes.json(), jobsRes.json(), schedRes.json(), healthRes.json(), dlqRes.json()
            ]);
            
            setRules(rd.data || []);
            setApprovals(ad.data || []);
            setJobs(jd.data || []);
            setSchedules(sd.data || []);
            setHealth(hd.data || null);
            setDlq(dd.data || []);
        } catch (e) {
            console.error("[Automation] Fetch error:", e);
        } finally {
            setLoading(false);
        }
    }, [companyQuery]);

    useEffect(() => { fetchAll(); }, [fetchAll]);

    const toggleRule = async (id: string, isActive: boolean) => {
        await fetch(`/api/automation/rules`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id, is_active: !isActive, company_id: activeCompanyId }),
        });
        fetchAll();
    };

    const resolveApproval = async (id: string, decision: string) => {
        await fetch(`/api/automation/approvals`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ approval_id: id, decision }),
        });
        fetchAll();
    };

    const runWorker = async () => {
        setRunningWorker(true);
        try {
            await fetch('/api/automation/worker/run', { method: "POST" });
        } finally {
            setRunningWorker(false);
            fetchAll();
        }
    };

    const resolveDlq = async (id: string, action: 'RETRY' | 'CANCEL') => {
        await fetch(`/api/automation/deadletter`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ job_id: id, action }),
        });
        fetchAll();
    };

    // ── KPIs ─────────────────────────────────────────────────────────────
    const activeRules = rules.filter(r => r.is_active).length;
    const pendingApprovals = approvals.filter(a => a.status === "PENDING").length;
    const failedJobs = jobs.filter(j => j.status === "FAILED").length;
    const activeScheds = schedules.filter(s => s.is_active).length;

    const tabs = [
        { id: "health" as const, label: "Salud & SRE", count: dlq.length, icon: HeartPulse },
        { id: "rules" as const, label: "Reglas", count: rules.length, icon: Zap },
        { id: "scheduler" as const, label: "Scheduler", count: activeScheds, icon: CalendarClock },
        { id: "approvals" as const, label: "Aprobaciones", count: pendingApprovals, icon: Shield },
        { id: "jobs" as const, label: "Cola de Trabajos", count: jobs.length, icon: Activity },
    ];

    return (
        <EnterprisePageTemplate
            title="AUTOMATIZACIÓN & GOBIERNO"
            description="Reglas de negocio, workflows y cola de ejecución automatizada."
            breadcrumb={[{ label: "Gobierno & Maestros", href: "/gobierno-maestros" }, "Automatización"]}
            headerActions={
                <div style={{ display: "flex", gap: 10 }}>
                    <button onClick={runWorker} disabled={runningWorker} style={{
                        padding: "8px 18px", borderRadius: 10, cursor: runningWorker ? "wait" : "pointer",
                        background: `color-mix(in srgb, ${T.green} 15%, transparent)`,
                        border: `0.5px solid color-mix(in srgb, ${T.green} 25%, transparent)`,
                        color: T.green, fontFamily: "var(--font-mono)", fontSize: 10,
                        textTransform: "uppercase", letterSpacing: "0.1em",
                        display: "flex", alignItems: "center", gap: 8,
                    }}>
                        <Play size={14} />
                        Run Worker
                    </button>
                    <button onClick={fetchAll} style={{
                        padding: "8px 18px", borderRadius: 10, cursor: "pointer",
                        background: `color-mix(in srgb, ${T.violet} 15%, transparent)`,
                        border: `0.5px solid color-mix(in srgb, ${T.violet} 25%, transparent)`,
                        color: T.violet, fontFamily: "var(--font-mono)", fontSize: 10,
                        textTransform: "uppercase", letterSpacing: "0.1em",
                        display: "flex", alignItems: "center", gap: 8,
                    }}>
                        <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
                        Sincronizar
                    </button>
                </div>
            }
            headerMetrics={
                <>
                    <div>
                        <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Reglas Activas</div>
                        <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: T.green }}>{activeRules}</div>
                    </div>
                    <div>
                        <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Aprobaciones Pendientes</div>
                        <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: pendingApprovals > 0 ? T.amber : "var(--foreground)" }}>{pendingApprovals}</div>
                    </div>
                    <div>
                        <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Jobs Fallidos</div>
                        <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: failedJobs > 0 ? T.red : "var(--foreground)" }}>{failedJobs}</div>
                    </div>
                </>
            }
        >
            {/* Tabs */}
            <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
                {tabs.map(t => (
                    <button key={t.id} onClick={() => setTab(t.id)} style={{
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
                        {t.count > 0 && <span style={{
                            padding: "1px 6px", borderRadius: 4, fontSize: 9,
                            background: tab === t.id ? T.violet : "var(--border-normal)",
                            color: tab === t.id ? "#fff" : "var(--text-muted)",
                        }}>{t.count}</span>}
                    </button>
                ))}
            </div>

            {/* ═══ TAB: HEALTH & DLQ ═══ */}
            {tab === "health" && (
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                    {/* SRE Metrics */}
                    {health && (
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12 }}>
                            <div style={{ padding: 16, borderRadius: 12, background: "var(--color-card-bg)", border: `1px solid ${health.status === 'HEALTHY' ? T.green : health.status === 'DEGRADED' ? T.amber : T.red}` }}>
                                <div style={{ fontSize: 10, fontFamily: "var(--font-mono)", color: "var(--text-muted)", textTransform: "uppercase" }}>Estado del Motor</div>
                                <div style={{ fontSize: 18, fontWeight: 700, fontFamily: "var(--font-display)", color: health.status === 'HEALTHY' ? T.green : health.status === 'DEGRADED' ? T.amber : T.red, marginTop: 4 }}>
                                    {health.status}
                                </div>
                                <div style={{ fontSize: 10, color: "var(--text-secondary)", marginTop: 4 }}>DB: {health.db_connected ? "Conectada" : "Fallo"}</div>
                            </div>
                            <div style={{ padding: 16, borderRadius: 12, background: "var(--color-card-bg)", border: "1px solid var(--border-normal)" }}>
                                <div style={{ fontSize: 10, fontFamily: "var(--font-mono)", color: "var(--text-muted)", textTransform: "uppercase" }}>Jobs Procesando & Cola</div>
                                <div style={{ fontSize: 18, fontWeight: 700, fontFamily: "var(--font-display)", color: "var(--foreground)", marginTop: 4 }}>
                                    {health.queue_processing} / {health.queue_pending}
                                </div>
                                <div style={{ fontSize: 10, color: health.stuck_jobs > 0 ? T.red : "var(--text-secondary)", marginTop: 4 }}>
                                    {health.stuck_jobs} Atascados ({">"}30m)
                                </div>
                            </div>
                            <div style={{ padding: 16, borderRadius: 12, background: "var(--color-card-bg)", border: "1px solid var(--border-normal)" }}>
                                <div style={{ fontSize: 10, fontFamily: "var(--font-mono)", color: "var(--text-muted)", textTransform: "uppercase" }}>Dead Letter & Completados</div>
                                <div style={{ fontSize: 18, fontWeight: 700, fontFamily: "var(--font-display)", color: "var(--foreground)", marginTop: 4 }}>
                                    {health.dead_letter} / {health.recent_completed} (24h)
                                </div>
                            </div>
                        </div>
                    )}
                    
                    {/* Alertas */}
                    {health?.alerts?.length > 0 && (
                        <div style={{ padding: 16, borderRadius: 12, background: `color-mix(in srgb, ${T.amber} 10%, transparent)`, border: `1px solid color-mix(in srgb, ${T.amber} 30%, transparent)` }}>
                            <div style={{ fontSize: 11, fontWeight: 700, color: T.amber, display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
                                <AlertTriangle size={14} /> Alertas Operativas
                            </div>
                            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 10, color: "var(--text-secondary)" }}>
                                {health.alerts.map((a: string, idx: number) => <li key={idx}>{a}</li>)}
                            </ul>
                        </div>
                    )}

                    <h3 style={{ fontSize: 12, fontFamily: "var(--font-display)", fontWeight: 700, color: "var(--foreground)", marginTop: 8 }}>
                        Bandeja Dead-Letter (Fallos Terminales)
                    </h3>
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                        {dlq.length === 0 && (
                            <div style={{ padding: 40, textAlign: "center", borderRadius: 16, border: "1px dashed var(--border-normal)" }}>
                                <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text-muted)" }}>DEAD-LETTER VACÍO</div>
                            </div>
                        )}
                        {dlq.map((job) => (
                            <div key={job.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 18px", borderRadius: 14, background: "var(--color-card-bg)", borderLeft: `3px solid ${T.red}` }}>
                                <div>
                                    <div style={{ fontFamily: "var(--font-display)", fontSize: 12, fontWeight: 700, color: "var(--foreground)" }}>{job.job_type}</div>
                                    <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--text-muted)", marginTop: 2 }}>{job.id} · Intentos: {job.attempts}</div>
                                    <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: T.red, marginTop: 4 }}>Error: {job.error_details}</div>
                                </div>
                                <div style={{ display: "flex", gap: 8 }}>
                                    <button onClick={() => resolveDlq(job.id, 'RETRY')} style={{ padding: "6px 12px", borderRadius: 8, fontSize: 9, fontWeight: 700, color: T.violet, background: `color-mix(in srgb, ${T.violet} 10%, transparent)`, cursor: "pointer", border: "none" }}>REINTENTAR</button>
                                    <button onClick={() => resolveDlq(job.id, 'CANCEL')} style={{ padding: "6px 12px", borderRadius: 8, fontSize: 9, fontWeight: 700, color: T.red, background: `color-mix(in srgb, ${T.red} 10%, transparent)`, cursor: "pointer", border: "none" }}>CANCELAR</button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* ═══ TAB: RULES ═══ */}
            {tab === "rules" && (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {rules.length === 0 && !loading && (
                        <div style={{
                            padding: 40, textAlign: "center", borderRadius: 16,
                            background: "var(--color-card-bg)", border: "0.5px solid var(--color-card-border)",
                        }}>
                            <Zap size={32} style={{ color: "var(--text-muted)", margin: "0 auto 12px" }} />
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase" }}>
                                Sin reglas de automatización configuradas
                            </div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--text-muted)", marginTop: 4 }}>
                                Crea reglas desde la API POST /api/automation/rules
                            </div>
                        </div>
                    )}
                    {rules.map((rule, i) => (
                        <motion.div
                            key={rule.id}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.03 }}
                            style={{
                                display: "flex", alignItems: "center", justifyContent: "space-between",
                                padding: "14px 18px", borderRadius: 14,
                                background: "var(--color-card-bg)", border: "0.5px solid var(--color-card-border)",
                                borderLeft: `3px solid ${severityColor[rule.severity] || T.violet}`,
                            }}
                        >
                            <div style={{ display: "flex", alignItems: "center", gap: 14, flex: 1 }}>
                                <div style={{
                                    width: 8, height: 8, borderRadius: "50%",
                                    background: rule.is_active ? T.green : "var(--text-muted)",
                                    boxShadow: rule.is_active ? `0 0 8px ${T.green}` : "none",
                                }} />
                                <div>
                                    <div style={{ fontFamily: "var(--font-display)", fontSize: 12, fontWeight: 700, color: "var(--foreground)" }}>{rule.name}</div>
                                    <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--text-muted)", textTransform: "uppercase", marginTop: 2 }}>
                                        {triggerLabels[rule.trigger_event] || rule.trigger_event} → {actionLabels[rule.action] || rule.action}
                                    </div>
                                </div>
                            </div>
                            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                <StatusBadge status={rule.severity} color={severityColor[rule.severity] || T.violet} />
                                <button
                                    onClick={() => toggleRule(rule.id, rule.is_active)}
                                    title={rule.is_active ? "Desactivar" : "Activar"}
                                    style={{
                                        width: 32, height: 32, borderRadius: 8, cursor: "pointer",
                                        border: "0.5px solid var(--border-normal)", display: "flex",
                                        alignItems: "center", justifyContent: "center",
                                        background: rule.is_active ? `color-mix(in srgb, ${T.green} 10%, transparent)` : "var(--bg-surface2)",
                                        color: rule.is_active ? T.green : "var(--text-muted)", transition: "all 150ms",
                                    }}
                                >
                                    {rule.is_active ? <Power size={14} /> : <PowerOff size={14} />}
                                </button>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}

            {/* ═══ TAB: SCHEDULER ═══ */}
            {tab === "scheduler" && (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {schedules.length === 0 && !loading && (
                        <div style={{
                            padding: 40, textAlign: "center", borderRadius: 16,
                            background: "var(--color-card-bg)", border: "0.5px solid var(--color-card-border)",
                        }}>
                            <CalendarClock size={32} style={{ color: "var(--text-muted)", margin: "0 auto 12px" }} />
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase" }}>
                                Sin tareas programadas
                            </div>
                        </div>
                    )}
                    {schedules.map((sched, i) => (
                        <motion.div key={sched.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                            style={{
                                display: "flex", alignItems: "center", justifyContent: "space-between",
                                padding: "14px 18px", borderRadius: 14,
                                background: "var(--color-card-bg)", border: "0.5px solid var(--color-card-border)",
                                borderLeft: `3px solid ${sched.is_active ? T.violet : "var(--text-muted)"}`,
                            }}
                        >
                            <div style={{ display: "flex", alignItems: "center", gap: 14, flex: 1 }}>
                                <div style={{
                                    width: 8, height: 8, borderRadius: "50%",
                                    background: sched.is_active ? T.violet : "var(--text-muted)",
                                    boxShadow: sched.is_active ? `0 0 8px ${T.violet}` : "none",
                                }} />
                                <div>
                                    <div style={{ fontFamily: "var(--font-display)", fontSize: 12, fontWeight: 700, color: "var(--foreground)" }}>{sched.name}</div>
                                    <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--text-muted)", textTransform: "uppercase", marginTop: 2 }}>
                                        {sched.schedule_type} · {sched.cron_expression || 'N/A'}
                                    </div>
                                </div>
                            </div>
                            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
                                <StatusBadge status={sched.is_active ? 'ACTIVE' : 'INACTIVE'} color={sched.is_active ? T.violet : "var(--text-muted)"} />
                                {sched.next_run_at && (
                                    <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--text-secondary)" }}>
                                        Próx: {new Date(sched.next_run_at).toLocaleString()}
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}

            {/* ═══ TAB: APPROVALS ═══ */}
            {tab === "approvals" && (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {approvals.length === 0 && !loading && (
                        <div style={{
                            padding: 40, textAlign: "center", borderRadius: 16,
                            background: "var(--color-card-bg)", border: "0.5px solid var(--color-card-border)",
                        }}>
                            <Shield size={32} style={{ color: "var(--text-muted)", margin: "0 auto 12px" }} />
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase" }}>
                                Sin aprobaciones pendientes
                            </div>
                        </div>
                    )}
                    {approvals.map((a, i) => {
                        const isPending = a.status === "PENDING";
                        const statusColor = a.status === "APPROVED" ? T.green : a.status === "REJECTED" ? T.red : T.amber;
                        return (
                            <motion.div key={a.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                                style={{
                                    display: "flex", alignItems: "center", justifyContent: "space-between",
                                    padding: "14px 18px", borderRadius: 14,
                                    background: "var(--color-card-bg)", border: "0.5px solid var(--color-card-border)",
                                    borderLeft: `3px solid ${statusColor}`,
                                }}
                            >
                                <div>
                                    <div style={{ fontFamily: "var(--font-display)", fontSize: 12, fontWeight: 700, color: "var(--foreground)" }}>
                                        {a.entity_type}
                                    </div>
                                    <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--text-muted)", marginTop: 2 }}>
                                        Solicitado por: {a.requester?.full_name || "Sistema"} · {new Date(a.created_at).toLocaleDateString()}
                                    </div>
                                    {a.reason && <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--text-secondary)", marginTop: 3 }}>{a.reason}</div>}
                                </div>
                                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                    <StatusBadge status={a.status} color={statusColor} />
                                    {isPending && (
                                        <>
                                            <button onClick={() => resolveApproval(a.id, "APPROVED")} style={{
                                                width: 32, height: 32, borderRadius: 8, cursor: "pointer",
                                                background: `color-mix(in srgb, ${T.green} 12%, transparent)`,
                                                border: `0.5px solid color-mix(in srgb, ${T.green} 25%, transparent)`,
                                                color: T.green, display: "flex", alignItems: "center", justifyContent: "center",
                                            }}>
                                                <CheckCircle2 size={14} />
                                            </button>
                                            <button onClick={() => resolveApproval(a.id, "REJECTED")} style={{
                                                width: 32, height: 32, borderRadius: 8, cursor: "pointer",
                                                background: `color-mix(in srgb, ${T.red} 12%, transparent)`,
                                                border: `0.5px solid color-mix(in srgb, ${T.red} 25%, transparent)`,
                                                color: T.red, display: "flex", alignItems: "center", justifyContent: "center",
                                            }}>
                                                <XCircle size={14} />
                                            </button>
                                        </>
                                    )}
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            )}

            {/* ═══ TAB: JOBS ═══ */}
            {tab === "jobs" && (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {jobs.length === 0 && !loading && (
                        <div style={{
                            padding: 40, textAlign: "center", borderRadius: 16,
                            background: "var(--color-card-bg)", border: "0.5px solid var(--color-card-border)",
                        }}>
                            <Activity size={32} style={{ color: "var(--text-muted)", margin: "0 auto 12px" }} />
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase" }}>
                                Sin trabajos en cola
                            </div>
                        </div>
                    )}
                    {jobs.map((job, i) => {
                        const jColor = job.status === "COMPLETED" ? T.green : job.status === "FAILED" ? T.red : job.status === "PROCESSING" ? T.violet : T.amber;
                        return (
                            <motion.div key={job.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                                style={{
                                    display: "flex", alignItems: "center", justifyContent: "space-between",
                                    padding: "14px 18px", borderRadius: 14,
                                    background: "var(--color-card-bg)", border: "0.5px solid var(--color-card-border)",
                                    borderLeft: `3px solid ${jColor}`,
                                }}
                            >
                                <div>
                                    <div style={{ fontFamily: "var(--font-display)", fontSize: 12, fontWeight: 700, color: "var(--foreground)" }}>{job.job_type}</div>
                                    <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--text-muted)", marginTop: 2 }}>
                                        Intentos: {job.attempts} · {new Date(job.created_at).toLocaleString()}
                                    </div>
                                    {job.error_details && <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: T.red, marginTop: 3 }}>{job.error_details}</div>}
                                </div>
                                <StatusBadge status={job.status} color={jColor} />
                            </motion.div>
                        );
                    })}
                </div>
            )}
        </EnterprisePageTemplate>
    );
}
