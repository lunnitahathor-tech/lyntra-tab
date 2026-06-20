"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, LayoutGroup } from "framer-motion";
import {
    ShieldCheck,
    ShieldAlert,
    Building2,
    Landmark,
    Users,
    KeyRound,
    Database,
    Cable,
    Bell,
    History,
    Settings2,
    Blocks,
    Workflow,
    ChevronRight,
    Sparkles,
    BadgeCheck,
    LockKeyhole,
    ServerCog,
    Coins,
    FileSearch,
    SlidersHorizontal,
    LayoutDashboard,
    FolderTree,
    Inbox,
    Briefcase,
    ListTree,
    SearchCode,
    Link2,
    Clock7,
    ShieldEllipsis,
    Settings,
    Lock,
    Target,
    Zap,
    Activity,
    AlertTriangle
} from "lucide-react";
import { cn } from "@/lib/utils";
import { PermissionGuard } from "@/shared/ui/guards/PermissionGuard";
import { useUser } from "@/contexts/UserContext";
import { hasPermission } from "@/lib/rbac-client";

type GobiernoMaestrosLayoutProps = {
    children: React.ReactNode;
};

type GobiernoMenuItem = {
    id: string;
    label: string;
    description: string;
    icon: React.ComponentType<{ className?: string }>;
    path: string;
    exact?: boolean;
    permission?: { module: string; action: string };
};

const GOBIERNO_MENU_ITEMS: GobiernoMenuItem[] = [
    {
        id: "overview",
        label: "General",
        description: "Visión institucional y control maestro",
        icon: ShieldCheck,
        path: "/gobierno-maestros",
        exact: true,
        permission: { module: "governance", action: "governance.view" }
    },
    {
        id: "empresa",
        label: "Empresa",
        description: "Estructura, perfil y políticas corporativas",
        icon: Building2,
        path: "/gobierno-maestros/empresa",
        permission: { module: "companies", action: "companies.view" }
    },
    {
        id: "bancos",
        label: "Bancos Tesorería",
        description: "Entidades, cuentas, reglas, límites y riesgo",
        icon: Landmark,
        path: "/gobierno-maestros/bancos-tesoreria",
    },
    {
        id: "master",
        label: "Datos Maestros",
        description: "Catálogos, compañías, usuarios y plantillas",
        icon: Database,
        path: "/gobierno-maestros/master",
    },
    {
        id: "usuarios",
        label: "Usuarios",
        description: "Gestión avanzada, equipos y ciclo de vida real",
        icon: Users,
        path: "/gobierno-maestros/users",
        permission: { module: "users", action: "users.view" }
    },
    {
        id: "roles-permisos",
        label: "Roles y Permisos",
        description: "Configuración de matriz, roles y herencia institucional",
        icon: ShieldAlert,
        path: "/gobierno-maestros/roles-permisos",
        permission: { module: "admin", action: "users.manage" }
    },
    {
        id: "seguridad",
        label: "Seguridad",
        description: "Auditoría, sesiones, exportaciones y trazas",
        icon: LockKeyhole,
        path: "/gobierno-maestros/security",
    },
    {
        id: "integraciones",
        label: "Integraciones",
        description: "Conectores, webhooks y nodos externos",
        icon: Cable,
        path: "/gobierno-maestros/integrations",
    },
    {
        id: "configuracion",
        label: "Configuración",
        description: "Administración del sistema, estructura, seguridad, integraciones y control operativo.",
        icon: Settings2,
        path: "/gobierno-maestros/configuracion",
    },
    {
        id: "policies",
        label: "Policies",
        description: "Normas operativas y control institucional",
        icon: KeyRound,
        path: "/gobierno-maestros/policies",
    },
    {
        id: "audit",
        label: "Auditoría",
        description: "Histórico, incidencias y observabilidad",
        icon: History,
        path: "/gobierno-maestros/audit",
        permission: { module: "audit", action: "audit.view" }
    },
    {
        id: "automation",
        label: "Automatización",
        description: "Reglas, workflows y gobierno de procesos",
        icon: Zap,
        path: "/gobierno-maestros/automation",
        permission: { module: "automation", action: "automation.view" }
    },
    {
        id: "finops",
        label: "Consumo FinOps",
        description: "Gobierno de consumo y SRE",
        icon: Coins,
        path: "/gobierno-maestros/finops",
        permission: { module: "automation", action: "automation.view" }
    },
    {
        id: "data-quality",
        label: "Calidad Analítica",
        description: "Catálogo y Semántica",
        icon: ShieldCheck,
        path: "/gobierno-maestros/data-quality",
        permission: { module: "automation", action: "automation.view" }
    },
    {
        id: "gestion-documental",
        label: "Gestión Documental",
        description: "Archivo, Expedientes y OCR",
        icon: FolderTree,
        path: "/gestion-documental",
        permission: { module: "documents", action: "documents.view" }
    },
    {
        id: "risk-counterparty",
        label: "Riesgo Bancario",
        description: "Concentración y riesgo contrapartida",
        icon: Target,
        path: "/gobierno-maestros/gestion-riesgos/bank-concentration",
    },
    {
        id: "risk-fx",
        label: "Exposición FX",
        description: "Riesgo de cambio y divisa",
        icon: Zap,
        path: "/gobierno-maestros/gestion-riesgos/fx-exposure",
    },
    {
        id: "risk-sensitivity",
        label: "Sensibilidad",
        description: "VaR y sensibilidad a tipos",
        icon: Activity,
        path: "/gobierno-maestros/gestion-riesgos/rate-sensitivity",
    },
    {
        id: "risk-hedges",
        label: "Hedges",
        description: "Hedges y coberturas activas",
        icon: ShieldCheck,
        path: "/gobierno-maestros/gestion-riesgos/hedges",
    },
    {
        id: "risk-stress",
        label: "Stress Testing",
        description: "Simulación de escenarios críticos",
        icon: AlertTriangle,
        path: "/gobierno-maestros/gestion-riesgos/stress",
    },
];

function isItemActive(
    pathname: string,
    item: GobiernoMenuItem
): boolean {
    if (item.exact) {
        return pathname === item.path;
    }

    return pathname === item.path || pathname.startsWith(`${item.path}/`);
}

function GobiernoSubMenu() {
    const pathname = usePathname();
    const { user } = useUser();

    const filteredItems = React.useMemo(() => {
        return GOBIERNO_MENU_ITEMS.filter(item => {
            if (item.permission) {
                return hasPermission(user, item.permission.module, item.permission.action);
            }
            return true;
        });
    }, [user]);

    return (
        <div className="relative mb-6">
            <div className="absolute inset-0 rounded-[1.5rem] bg-gradient-to-r from-[#C448FA]/5 via-transparent to-[#3B82F6]/5 blur-lg opacity-40 pointer-events-none" />
            <div className="relative flex items-center gap-1.5 overflow-x-auto no-scrollbar rounded-[1.5rem] border border-slate-300 dark:border-white/10 bg-white/[0.02] p-1.5 shadow-sm dark:shadow-[0_10px_40px_rgba(0,0,0,0.3)] backdrop-blur-3xl">
                {filteredItems.map((item) => {
                    const active = isItemActive(pathname, item);

                    return (
                        <Link key={item.id} href={item.path} className="shrink-0">
                            <motion.div
                                whileHover={{ y: -1 }}
                                whileTap={{ scale: 0.98 }}
                                className={cn(
                                    "group relative flex items-center gap-2 rounded-xl border px-3 py-2 transition-all duration-300",
                                    active
                                        ? "border-[#C448FA]/30 bg-[#C448FA]/10 shadow-sm dark:shadow-[0_0_15px_rgba(196,72,250,0.1)]"
                                        : "border-transparent bg-transparent hover:border-slate-300 dark:border-white/10 hover:bg-white/[0.04]"
                                )}
                            >
                                <item.icon
                                    className={cn(
                                        "h-3.5 w-3.5 transition-colors",
                                        active ? "text-[#C448FA]" : "text-white/35 group-hover:text-slate-700 dark:text-white/70"
                                    )}
                                />

                                <div className="flex flex-col items-start">
                                    <span
                                        className={cn(
                                            "text-[9px] font-black uppercase tracking-[0.22em]",
                                            active ? "text-white" : "text-slate-500 dark:text-white/40 group-hover:text-white/75"
                                        )}
                                    >
                                        {item.label}
                                    </span>
                                    <span
                                        className={cn(
                                            "text-[8px] font-bold uppercase tracking-[0.12em]",
                                            active ? "text-white/45" : "text-slate-500 dark:text-white/20 group-hover:text-white/35"
                                        )}
                                    >
                                        {item.description}
                                    </span>
                                </div>

                                {active && (
                                    <motion.div
                                        layoutId="gobierno-maestros-active-pill"
                                        className="ml-1 h-1.5 w-1.5 rounded-full bg-[#C448FA] shadow-sm dark:shadow-[0_0_12px_rgba(196,72,250,0.95)]"
                                    />
                                )}
                            </motion.div>
                        </Link>
                    );
                })}
            </div>
        </div>
    );
}

function GobiernoHeroHeader() {
    const pathname = usePathname();

    const currentItem =
        GOBIERNO_MENU_ITEMS.find((item) => isItemActive(pathname, item)) ??
        GOBIERNO_MENU_ITEMS[0];

    return (
        <div className="flex flex-col gap-5">
            {/* Bloque A: Cabecera compacta única */}
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6 rounded-[1.5rem] border border-slate-300 dark:border-white/10 bg-white/50 dark:bg-white/[0.02] p-5 shadow-sm dark:shadow-[0_10px_30px_rgba(0,0,0,0.2)] backdrop-blur-2xl">
                <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2 text-[9px] font-black uppercase tracking-[0.2em] text-[#C448FA]/80">
                        <ShieldCheck className="h-3 w-3" />
                        Gobierno y Maestros <ChevronRight className="h-2 w-2 inline" /> {currentItem.label}
                    </div>
                    <div>
                        <h1 className="text-2xl md:text-3xl font-black uppercase tracking-tight text-slate-800 dark:text-white">
                            {currentItem.label}
                        </h1>
                        <p className="mt-1 text-[10px] md:text-xs font-bold uppercase tracking-[0.1em] text-slate-500 dark:text-white/40 max-w-2xl">
                            {currentItem.description}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-5 xl:ml-auto">
                    <div className="hidden md:flex flex-col items-end mr-2">
                        <span className="text-[8px] font-black uppercase tracking-[0.2em] text-slate-500 dark:text-white/30">Estado del Sistema</span>
                        <div className="flex items-center gap-1.5 mt-0.5">
                            <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-sm dark:shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                            <span className="text-[9px] font-bold uppercase tracking-widest text-slate-800 dark:text-white">Sincronizado</span>
                        </div>
                    </div>
                    <button className="h-9 px-5 rounded-xl bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-black hover:bg-slate-700 text-[9px] font-black uppercase tracking-widest transition-all shadow-md flex items-center justify-center gap-2">
                        <Sparkles className="h-3 w-3" />
                        Validar Integridad
                    </button>
                </div>
            </div>

            {/* Bloque B: Subnavegación */}
            <LayoutGroup>
                <GobiernoSubMenu />
            </LayoutGroup>
        </div>
    );
}

function GobiernoQuickRail() {
    const quickCards = [
        {
            label: "Seguridad",
            value: "Nivel alto",
            icon: LockKeyhole,
            accent: "text-[#C448FA]",
        },
        {
            label: "Integraciones",
            value: "Conectores activos",
            icon: Cable,
            accent: "text-sky-400",
        },
        {
            label: "Alertas",
            value: "Monitoreo vivo",
            icon: Bell,
            accent: "text-amber-400",
        },
        {
            label: "Parámetros",
            value: "Controlados",
            icon: SlidersHorizontal,
            accent: "text-emerald-400",
        },
    ];

    return (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 bg-white/50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 p-3 rounded-2xl">
            {quickCards.map((card) => (
                <div
                    key={card.label}
                    className="flex items-center justify-between px-4 py-2.5 rounded-xl border border-transparent hover:border-slate-200 hover:bg-slate-50 dark:hover:border-white/5 dark:hover:bg-white/[0.02] transition-colors"
                >
                    <div className="flex flex-col">
                        <span className="text-[8px] font-black uppercase tracking-widest text-slate-400 dark:text-white/40 mb-0.5">
                            {card.label}
                        </span>
                        <span className="text-[10px] font-bold uppercase tracking-wide text-slate-800 dark:text-white">
                            {card.value}
                        </span>
                    </div>
                    <div className={cn("p-1.5 rounded-lg bg-white dark:bg-black/40 border border-slate-100 dark:border-white/5 shadow-sm", card.accent)}>
                        <card.icon className="h-3.5 w-3.5" />
                    </div>
                </div>
            ))}
        </div>
    );
}

export default function GobiernoMaestrosLayout({
    children,
}: GobiernoMaestrosLayoutProps) {
    return (
        <PermissionGuard module="governance" action="governance.view">
            <div className="min-h-screen bg-white dark:bg-[#000000]">
                <main className="relative h-[calc(100vh-5rem)] overflow-y-auto no-scrollbar">
                    <div className="pointer-events-none absolute inset-0">
                        <div className="absolute left-1/2 top-0 h-[900px] w-[900px] -translate-x-1/2 rounded-full bg-[#C448FA]/[0.04] blur-[180px]" />
                        <div className="absolute right-[-10%] top-[10%] h-[700px] w-[700px] rounded-full bg-[#3B82F6]/[0.03] blur-[180px]" />
                    </div>

                    <div className="relative z-10 p-0">
                        {children}
                    </div>
                </main>
            </div>
        </PermissionGuard>
    );
}
