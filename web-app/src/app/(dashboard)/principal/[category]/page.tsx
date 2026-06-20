"use client";

import React from "react";
import { useParams } from "next/navigation";
import {
    LayoutDashboard,
    Kanban,
    Calendar,
    CheckSquare,
    Banknote,
    PieChart,
    History,
    FileText,
    CreditCard,
    Wallet,
    TrendingUp,
    ShieldAlert,
    Globe,
    Layers,
    BarChart3,
    Settings,
    Users,
    Activity,
    Cpu,
    Briefcase,
    Combine,
    FileSearch,
    MessageSquare,
    Sparkles,
    Box,
    Building2,
    Landmark,
    Zap,
    LayoutGrid,
    Target,
    ShieldCheck,
    FileSpreadsheet
} from "lucide-react";
import { ModuleDashboard } from "@/components/workspace/ModuleDashboard";

const CATEGORIES_DATA: { [key: string]: any } = {
    principal: {
        category: "Principal",
        description: "Dashboard maestros y visión consolidada del grupo.",
        color: "#BC13FE",
        submodules: [
            { id: "db-global", title: "Global (Consolidado)", description: "Visión agregada de todas las entidades", href: "/dashboard/global", icon: Globe, metric: "7 SOCIEDADES" },
            { id: "db-company", title: "Empresa (Individual)", description: "KPIs y métricas por sociedad activa", href: "/dashboard/company", icon: Activity, metric: "LIVE" },
        ]
    },
    operativa: {
        category: "Operativa",
        description: "Gestión de tareas, calendarios y flujos de trabajo operativos.",
        color: "#FFFF00",
        submodules: [
            { id: "op-kanban", title: "Tablero Kanban", description: "Operativa visual de flujo de caja y tareas", href: "/operative/kanban", icon: Kanban, metric: "12 TAREAS" },
            { id: "op-calendar", title: "Calendario Financiero", description: "Vencimientos y eventos de liquidez", href: "/operative/calendar", icon: Calendar, metric: "3 HOY" },
            { id: "op-tasks", title: "Gestión de Tareas", description: "Bandeja de entrada administrativa", href: "/operative/tasks", icon: CheckSquare, metric: "15 PEND." },
        ]
    },
    tesoreria: {
        category: "Tesorería",
        description: "Gestión bancaria, posición de caja y previsión de liquidez.",
        color: "#0070FF",
        submodules: [
            { id: "tr-command", title: "Centro de Mando", description: "Panel de control de tesorería", href: "/treasury/command-center", icon: LayoutGrid },
            { id: "tr-banks", title: "Bancos & Cuentas", description: "Gestión de entidades y saldos", href: "/treasury/banks", icon: Landmark },
            { id: "tr-pos", title: "Posición de Caja", description: "Liquidez real y proyectada", href: "/treasury/cash-position", icon: Wallet, metric: "REAL-TIME" },
            { id: "tr-pay", title: "Pagos", description: "Emisión y gestión de remesas", href: "/treasury/payments", icon: CreditCard },
            { id: "tr-factory", title: "Factoría de Pagos", description: "Automatización y procesamiento masivo", href: "/treasury/payments/factory", icon: Cpu },
            { id: "tr-col", title: "Cobros", description: "Conciliación de ingresos y saldos", href: "/treasury/collections", icon: Banknote },
            { id: "tr-rec", title: "Conciliación", description: "Punteo bancario inteligente", href: "/treasury/reconciliation", icon: FileSearch },
            { id: "tr-for", title: "Previsiones", description: "Forecast de tesorería a corto plazo", href: "/treasury/forecast", icon: TrendingUp },
            { id: "tr-debt", title: "Deuda & Capital", description: "Seguimiento de pasivos financieros", href: "/treasury/debt", icon: Layers },
            { id: "tr-inv", title: "Inversiones (MM)", description: "Gestión de excedentes de caja", href: "/treasury/investments", icon: Sparkles },
            { id: "tr-tx", title: "Transacciones", description: "Audit trail de movimientos bancarios", href: "/treasury/transactions", icon: History },
        ]
    },
    wc: {
        category: "Working Capital",
        description: "Optimización de ciclo de caja, clientes y proveedores.",
        color: "#FF4D00",
        submodules: [
            { id: "wc-cust", title: "Clientes", description: "Gestión de saldos deudores", href: "/working-capital/customers", icon: Users },
            { id: "wc-supp", title: "Proveedores", description: "Gestión de cuentas a pagar", href: "/working-capital/suppliers", icon: Users },
            { id: "wc-aging-c", title: "Aging Clientes", description: "Antigüedad de deuda de clientes", href: "/working-capital/aging-customers", icon: Activity },
            { id: "wc-aging-s", title: "Aging Prov", description: "Antigüedad de pagos a proveedores", href: "/working-capital/aging-suppliers", icon: Activity },
            { id: "wc-kpis", title: "DSO / DPO / CCC", description: "Métricas de ciclo de conversión", href: "/working-capital/kpis", icon: BarChart3 },
        ]
    },
    financing: {
        category: "Financiación",
        description: "Control de préstamos, pólizas y covenants.",
        color: "#9D00FF",
        submodules: [
            { id: "fn-grants", title: "Subvenciones", description: "Gestión de ayudas y fondos públicos", href: "/financing/grants", icon: Sparkles },
            { id: "fn-loans", title: "Préstamos", description: "Cuadro de amortización bancario", href: "/financing/loans", icon: PieChart },
            { id: "fn-lines", title: "Líneas de Crédito", description: "Límites y dispuestos de pólizas", href: "/financing/credit-lines", icon: Briefcase },
            { id: "fn-armor", title: "Amortización", description: "Calendario de devoluciones", href: "/financing/amortization", icon: Calendar },
            { id: "fn-cov", title: "Covenants", description: "Control de ratios financieros", href: "/financing/covenants", icon: ShieldCheck },
            { id: "fn-cost", title: "Coste Financiero", description: "Análisis de tipos y gastos", href: "/financing/cost-of-debt", icon: Activity },
        ]
    },
    risk: {
        category: "Riesgos",
        description: "Exposición FX, coberturas y riesgo país.",
        color: "#FF0000",
        submodules: [
            { id: "rk-exp", title: "Exposición & Coberturas", description: "Riesgo de cambio y tipos", href: "/treasury/risk", icon: Globe },
            { id: "rk-hedges", title: "Derivados FX", description: "Forwards, swaps y opciones", href: "/treasury/risk", icon: ShieldAlert },
            { id: "rk-conc", title: "Riesgo Contrapartida", description: "Límites por entidad financiera", href: "/treasury/risk", icon: Target },
            { id: "rk-sens", title: "Sensibilidad (VaR)", description: "Modelos de estrés de mercado", href: "/treasury/risk", icon: Activity },
        ]
    },
    consolidation: {
        category: "Consolidación",
        description: "Agregación de balances e intercompany.",
        color: "#00ECFF",
        submodules: [
            { id: "co-holding", title: "Holding", description: "Visión corporativa de grupo", href: "/consolidation/holding", icon: Building2 },
            { id: "co-inter", title: "Intercompany", description: "Préstamos y saldos entre empresas", href: "/consolidation/intercompany", icon: Combine },
            { id: "co-elim", title: "Eliminaciones", description: "Ajustes de consolidación", href: "/consolidation/eliminations", icon: ShieldAlert },
            { id: "co-rep", title: "Reporte Consolidado", description: "Balance y PyG agregado", href: "/consolidation/reporting", icon: FileText },
        ]
    },
    analysis: {
        category: "Análisis",
        description: "Reporting ejecutivo y desviación presupuestaria.",
        color: "#4DFF00",
        submodules: [
            { id: "an-cf", title: "Cash Flow", description: "Análisis de origen y aplicación", href: "/analysis/cash-flow", icon: PieChart },
            { id: "an-bud", title: "Presupuestos", description: "Planificación anual y mensual", href: "/analysis/budgets", icon: FileSpreadsheet },
            { id: "an-var", title: "Variaciones", description: "Análisis de desviaciones Real vs Ppto", href: "/analysis/variance", icon: Target },
            { id: "an-acc", title: "Accuracy", description: "Calidad del dato de forecast", href: "/analysis/forecast-accuracy", icon: Activity },
            { id: "an-repo", title: "Informes", description: "Centro de reportes PDF/Excel", href: "/analysis/executive-reports", icon: FileText },
        ]
    },
    ai: {
        category: "Hub IA Brain",
        description: "Inteligencia artificial aplicada a tesorería.",
        color: "#FF00FF",
        submodules: [
            { id: "ai-chat", title: "Chat Conversacional", description: "Asistente inteligente financiero", href: "/ai/chat", icon: MessageSquare, metric: "GEN-AI" },
            { id: "ai-brain", title: "Brain Terminal", description: "Consultas SQL en lenguaje natural", href: "/ai/queries", icon: Cpu },
            { id: "ai-alerts", title: "Alertas Predictivas", description: "Detección temprana de anomalías", href: "/ai/predictive-alerts", icon: Zap },
            { id: "ai-reports", title: "Generador de Reportes", description: "Reporting automatizado por IA", href: "/ai/report-generation", icon: PieChart },
        ]
    }
};

export default function WorkspaceCategoryPage() {
    const params = useParams();
    const category = params?.category as string;

    const data = CATEGORIES_DATA[category] || CATEGORIES_DATA.operativa;

    return (
        <ModuleDashboard {...data} />
    );
}
