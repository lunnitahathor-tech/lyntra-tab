"use client";

import React, { useState, useEffect, useCallback } from "react";
import { 
    Coins, 
    CreditCard, 
    Terminal, 
    ShieldCheck, 
    RefreshCw, 
    Box, 
    Layers,
    Activity,
    Clock,
    UserCircle,
    Zap
} from "lucide-react";
import { useCompany } from "@/contexts/CompanyContext";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { T } from "@/shared/components/v2/tokens";
import { useToast } from "@/contexts/ToastContext";

type Plan = {
    id: string;
    code: string;
    name: string;
    base_price: number;
    billing_cycle: string;
    currency: string;
    status: string;
    included_limits: { seats?: number; api_calls?: number };
};

type Subscription = {
    id: string;
    status: string;
    start_date: string;
    renewal_date: string;
    seats_limit: number;
    plan?: { name: string; base_price: number; currency: string };
    tenant?: { name: string; status: string };
};

type LimitHealth = {
    active: boolean;
    commercial_status?: string;
    plan?: { name: string };
    seats_contracted?: number;
    seats_used?: number;
    is_seats_exceeded?: boolean;
    reason?: string;
};

export default function PlatformBillingDashboard() {
    const { activeCompanyId } = useCompany();
    const { toast } = useToast();
    const [tab, setTab] = useState<"subscriptions" | "plans" | "quotas">("subscriptions");
    const [loading, setLoading] = useState(true);

    const [plans, setPlans] = useState<Plan[]>([]);
    const [subs, setSubs] = useState<Subscription[]>([]);
    const [health, setHealth] = useState<LimitHealth | null>(null);

    const fetchAll = useCallback(async () => {
        setLoading(true);
        try {
            const [pRes, sRes, hRes] = await Promise.all([
                fetch(`/api/billing/plans`),
                fetch(`/api/billing/subscriptions`),
                fetch(`/api/billing/limits${activeCompanyId && activeCompanyId !== "all" ? `?company_id=${activeCompanyId}` : ""}`)
            ]);
            if (pRes.ok) setPlans((await pRes.json()).data || []);
            if (sRes.ok) setSubs((await sRes.json()).data || []);
            if (hRes.ok) setHealth((await hRes.json()).data || null);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    }, [activeCompanyId]);

    useEffect(() => { fetchAll(); }, [fetchAll]);

    const activeSubs = subs.filter(t => t.status === 'ACTIVE').length;
    const commercialMRR = subs.filter(t => t.status === 'ACTIVE' || t.status === 'PAST_DUE').reduce((acc, sub) => acc + (sub.plan?.base_price || 0), 0);

    const tabs = [
        { id: "subscriptions", label: "Suscripciones Activas", icon: CreditCard },
        { id: "plans", label: "Catálogo SaaS", icon: Box },
        { id: "quotas", label: "Cuotas & Límites (My Tenant)", icon: Activity }
    ];

    return (
        <EnterprisePageTemplate
            title="BILLING & SUSCRIPCIONES"
            description="Motor Comercial, Upgrade Paths y Cuotas Contractuales para Entidades Financieras."
            breadcrumb={[{ label: "Global", href: "/" }, "Billing & Planes Comerciales"]}
            headerActions={
                <button onClick={fetchAll} style={{
                    padding: "8px 18px", borderRadius: 10, cursor: "pointer",
                    background: `color-mix(in srgb, ${T.yellow} 15%, transparent)`,
                    border: `0.5px solid color-mix(in srgb, ${T.yellow} 25%, transparent)`,
                    color: T.yellow, fontFamily: "var(--font-mono)", fontSize: 10,
                    textTransform: "uppercase", letterSpacing: "0.1em",
                    display: "flex", alignItems: "center", gap: 8,
                }}>
                    <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
                    Sincronizar Panel
                </button>
            }
            headerMetrics={
                <>
                    <div>
                        <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>ARR / MRR (Estimado)</div>
                        <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: T.yellow }}>€ {commercialMRR.toLocaleString('es-ES', { minimumFractionDigits: 2 })}</div>
                    </div>
                    <div>
                        <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Cuentas Activas</div>
                        <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: activeSubs > 0 ? T.green : T.amber }}>{activeSubs}</div>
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
                        background: tab === t.id ? `color-mix(in srgb, ${T.yellow} 15%, transparent)` : "var(--bg-surface2)",
                        color: tab === t.id ? T.yellow : "var(--text-secondary)",
                        border: tab === t.id ? `0.5px solid color-mix(in srgb, ${T.yellow} 30%, transparent)` : "0.5px solid var(--border-normal)",
                    }}>
                        <t.icon size={12} />
                        {t.label}
                    </button>
                ))}
            </div>

            {loading && subs.length === 0 ? (
                 <div style={{ padding: 40, textAlign: "center", color: "var(--text-muted)", fontFamily: "var(--font-mono)", fontSize: 11 }}>Cargando pasarela comercial...</div>
            ) : tab === "subscriptions" ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                     <table style={{ width: "100%", textAlign: "left", borderCollapse: "collapse", fontSize: 12, background: "var(--color-card-bg)", borderRadius: 16, padding: 16 }}>
                         <thead>
                             <tr style={{ borderBottom: "1px solid var(--border-normal)", color: "var(--text-muted)" }}>
                                 <th style={{ padding: 16, fontWeight: 400 }}>Tenant Client</th>
                                 <th style={{ padding: 16, fontWeight: 400 }}>Plan Suscrito</th>
                                 <th style={{ padding: 16, fontWeight: 400 }}>Renovación Próx.</th>
                                 <th style={{ padding: 16, fontWeight: 400 }}>Estado Comercial</th>
                             </tr>
                         </thead>
                         <tbody>
                             {subs.map(s => (
                                 <tr key={s.id} style={{ borderBottom: "0.5px solid var(--border-normal)" }}>
                                     <td style={{ padding: 16 }}>
                                         <div style={{ fontWeight: 700 }}>{s.tenant?.name}</div>
                                         <div style={{ fontSize: 10, color: "var(--text-secondary)", marginTop: 2 }}>Límite Seats: {s.seats_limit}</div>
                                     </td>
                                     <td style={{ padding: 16 }}>
                                         <div style={{ fontWeight: 700, color: T.yellow }}>{s.plan?.name}</div>
                                         <div style={{ fontSize: 10, fontFamily: "var(--font-mono)", color: "var(--text-secondary)", marginTop: 2 }}>{s.plan?.currency} {s.plan?.base_price}</div>
                                     </td>
                                     <td style={{ padding: 16, fontFamily: "var(--font-mono)", fontSize: 10 }}>{new Date(s.renewal_date).toLocaleDateString()}</td>
                                     <td style={{ padding: 16, color: s.status === 'ACTIVE' ? T.green : (s.status === 'TRIAL' ? T.cyan : T.red), fontWeight: 700 }}>{s.status}</td>
                                 </tr>
                             ))}
                             {subs.length === 0 && (
                                 <tr><td colSpan={4} style={{ padding: 20, textAlign: "center", color: "var(--text-muted)", fontSize: 11 }}>Sin historial de facturación.</td></tr>
                             )}
                         </tbody>
                     </table>
                </div>
            ) : tab === "plans" ? (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16 }}>
                    {plans.map(p => (
                        <div key={p.id} style={{ padding: 24, borderRadius: 16, background: "var(--color-card-bg)", border: "1px solid var(--color-card-border)", display: "flex", flexDirection: "column" }}>
                             <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
                                 <div>
                                     <h3 style={{ fontSize: 16, fontFamily: "var(--font-display)", fontWeight: 700 }}>{p.name}</h3>
                                     <span style={{ fontSize: 10, fontFamily: "var(--font-mono)", color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.1em" }}>CODE: {p.code}</span>
                                 </div>
                                 <Box size={24} color={T.yellow} />
                             </div>
                             <div style={{ fontSize: 32, fontWeight: 900, fontFamily: "var(--font-sans)", marginBottom: 4 }}>
                                 {p.base_price}<span style={{ fontSize: 16, color: "var(--text-muted)", fontWeight: 400 }}> {p.currency}/{p.billing_cycle === 'MONTHLY' ? 'mo' : 'yr'}</span>
                             </div>
                             <div style={{ marginTop: 24, flex: 1 }}>
                                  <div style={{ fontSize: 11, fontWeight: 700, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 12 }}>Capacidades</div>
                                  <ul style={{ listStyle: "none", padding: 0, margin: 0, fontSize: 12, display: "flex", flexDirection: "column", gap: 8 }}>
                                      <li style={{ display: "flex", gap: 8, alignItems: "center" }}><ShieldCheck size={14} color={T.green} /> <span style={{ fontFamily: "var(--font-mono)", fontWeight: 700 }}>{p.included_limits.seats}</span> Seats Autorizados</li>
                                      <li style={{ display: "flex", gap: 8, alignItems: "center" }}><Zap size={14} color={T.green} /> Core Treasury Activo</li>
                                  </ul>
                             </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div style={{ padding: 20, borderRadius: 16, background: "var(--color-card-bg)", border: "0.5px solid var(--color-card-border)" }}>
                     <h3 style={{ fontSize: 14, fontFamily: "var(--font-display)", fontWeight: 700, marginBottom: 16, display: "flex", gap: 8, alignItems: "center" }}><UserCircle size={14} color={T.yellow}/> Consumo Contratado por el Tenant Vigente</h3>
                     {health && health.active ? (
                         <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                             <div style={{ padding: 16, borderRadius: 12, background: "var(--bg-surface)", border: "1px solid var(--border-normal)" }}>
                                 <div style={{ fontSize: 10, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8 }}>Seats Operativos</div>
                                 <div style={{ fontSize: 24, fontWeight: 900, color: health.is_seats_exceeded ? T.red : "var(--foreground)" }}>{health.seats_used} <span style={{ fontSize: 14, color: "var(--text-muted)" }}>/ {health.seats_contracted}</span></div>
                                 {health.is_seats_exceeded && <div style={{ fontSize: 10, color: T.red, marginTop: 4 }}>OVER QUOTA! Las prósimas altas de operadores serán bloqueadas corporativamente por Billing API.</div>}
                             </div>
                             <div style={{ padding: 16, borderRadius: 12, background: "var(--bg-surface)", border: "1px solid var(--border-normal)" }}>
                                 <div style={{ fontSize: 10, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8 }}>Estado Franquicia</div>
                                 <div style={{ fontSize: 24, fontWeight: 900, color: T.green }}>{health.commercial_status}</div>
                                 <div style={{ fontSize: 11, color: "var(--text-secondary)", marginTop: 4 }}>Plan: {health.plan?.name}</div>
                             </div>
                         </div>
                     ) : (
                         <div style={{ padding: 20, textAlign: "center", color: "var(--text-muted)", fontSize: 11 }}>{health?.reason || 'Calculando dependencias...'}</div>
                     )}
                </div>
            )}
        </EnterprisePageTemplate>
    );
}
