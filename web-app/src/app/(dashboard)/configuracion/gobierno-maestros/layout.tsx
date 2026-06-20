"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, LayoutGroup } from "framer-motion";
import {
    ShieldCheck,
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
    FileSearch,
    SlidersHorizontal,
} from "lucide-react";
import { cn } from "@/lib/utils";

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
};

const GOBIERNO_MENU_ITEMS: GobiernoMenuItem[] = [
    {
        id: "overview",
        label: "General",
        description: "Visión institucional y control maestro",
        icon: ShieldCheck,
        path: "/configuracion/gobierno-maestros",
        exact: true,
    },
    {
        id: "empresa",
        label: "Empresa",
        description: "Estructura, perfil y políticas corporativas",
        icon: Building2,
        path: "/configuracion/gobierno-maestros/empresa",
    },
    {
        id: "bancos",
        label: "Bancos Tesorería",
        description: "Entidades, cuentas, reglas, límites y riesgo",
        icon: Landmark,
        path: "/configuracion/gobierno-maestros/bancos-tesoreria",
    },
    {
        id: "master",
        label: "Datos Maestros",
        description: "Catálogos, compañías, usuarios y plantillas",
        icon: Database,
        path: "/configuracion/gobierno-maestros/master",
    },
    {
        id: "usuarios",
        label: "Usuarios",
        description: "Usuarios, equipos, roles y acceso",
        icon: Users,
        path: "/configuracion/gobierno-maestros/users",
    },
    {
        id: "seguridad",
        label: "Seguridad",
        description: "Auditoría, sesiones, exportaciones y trazas",
        icon: LockKeyhole,
        path: "/configuracion/gobierno-maestros/security",
    },
    {
        id: "integraciones",
        label: "Integraciones",
        description: "Conectores, webhooks y nodos externos",
        icon: Cable,
        path: "/configuracion/gobierno-maestros/integrations",
    },
    {
        id: "configuracion",
        label: "Configuración",
        description: "Parámetros, personalización y sistema",
        icon: Settings2,
        path: "/configuracion/gobierno-maestros/configuracion",
    },
    {
        id: "policies",
        label: "Policies",
        description: "Normas operativas y control institucional",
        icon: KeyRound,
        path: "/configuracion/gobierno-maestros/policies",
    },
    {
        id: "audit",
        label: "Auditoría",
        description: "Histórico, incidencias y observabilidad",
        icon: History,
        path: "/configuracion/gobierno-maestros/audit",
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

    return (
        <div className="relative">
            <div className="absolute inset-0 rounded-[2rem] bg-gradient-to-r from-accent/10 via-transparent to-primary/10 blur-2xl opacity-60 pointer-events-none" />
            <div className="relative flex items-center gap-2 overflow-x-auto no-scrollbar rounded-[2rem] border border-border bg-card/10 p-2 shadow-xl backdrop-blur-2xl">
                {GOBIERNO_MENU_ITEMS.map((item) => {
                    const active = isItemActive(pathname, item);

                    return (
                        <Link key={item.id} href={item.path} className="shrink-0">
                            <motion.div
                                whileHover={{ y: -1 }}
                                whileTap={{ scale: 0.98 }}
                                className={cn(
                                    "group relative flex items-center gap-3 rounded-2xl border px-4 py-3 transition-all duration-300",
                                    active
                                        ? "border-accent/30 bg-accent/10 shadow-sm dark:shadow-[0_0_20px_rgba(196,72,250,0.12)]"
                                        : "border-transparent bg-transparent hover:border-border hover:bg-muted/40"
                                )}
                            >
                                <item.icon
                                    className={cn(
                                        "h-4 w-4 transition-colors",
                                        active ? "text-accent" : "text-muted-foreground/40 group-hover:text-muted-foreground"
                                    )}
                                />

                                <div className="flex flex-col items-start">
                                    <span
                                        className={cn(
                                            "text-[9px] font-black uppercase tracking-[0.22em]",
                                            active ? "text-foreground" : "text-muted-foreground/50 group-hover:text-muted-foreground"
                                        )}
                                    >
                                        {item.label}
                                    </span>
                                    <span
                                        className={cn(
                                            "text-[8px] font-bold uppercase tracking-[0.12em]",
                                            active ? "text-accent/60" : "text-muted-foreground/20 group-hover:text-muted-foreground/35"
                                        )}
                                    >
                                        {item.description}
                                    </span>
                                </div>

                                {active && (
                                    <motion.div
                                        layoutId="gobierno-maestros-active-pill"
                                        className="ml-1 h-1.5 w-1.5 rounded-full bg-accent shadow-sm dark:shadow-[0_0_12px_rgba(196,72,250,0.95)]"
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
        <div className="relative overflow-hidden rounded-[2.5rem] border border-border bg-card shadow-xl">
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute -top-24 left-1/2 h-[26rem] w-[26rem] -translate-x-1/2 rounded-full bg-accent/5 blur-[140px]" />
                <div className="absolute top-0 right-0 h-[20rem] w-[20rem] rounded-full bg-primary/5 blur-[120px]" />
                <div className="absolute bottom-0 left-0 h-[18rem] w-[18rem] rounded-full bg-muted/2 blur-[100px]" />
                <div className="absolute inset-0 bg-gradient-to-b from-foreground/2 via-transparent to-foreground/1" />
            </div>

            <div className="relative z-10 flex flex-col gap-8 p-8 md:p-10">
                <div className="flex flex-col gap-6 xl:flex-row xl:items-start xl:justify-between">
                    <div className="max-w-4xl">
                        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/10 px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.22em] text-accent-strong shadow-sm dark:shadow-[0_0_20px_rgba(196,72,250,0.12)]">
                            <ShieldCheck className="h-3.5 w-3.5" />
                            Gobierno Superior · Núcleo Maestro
                        </div>

                        <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tight text-foreground">
                            Gobierno <span className="text-accent">y Maestros</span>
                        </h1>

                        <p className="mt-4 max-w-3xl text-sm font-semibold uppercase tracking-[0.12em] text-muted-foreground/60">
                            Control institucional, seguridad, estructura, integraciones,
                            catálogos base y trazabilidad operativa de alto nivel.
                        </p>

                        <div className="mt-6 flex flex-wrap items-center gap-3">
                            <div className="inline-flex items-center gap-2 rounded-2xl border border-border bg-muted/30 px-4 py-2">
                                <BadgeCheck className="h-4 w-4 text-emerald-500" />
                                <span className="text-[9px] font-black uppercase tracking-[0.18em] text-muted-foreground/80">
                                    RBAC Endurecido
                                </span>
                            </div>

                            <div className="inline-flex items-center gap-2 rounded-2xl border border-border bg-muted/30 px-4 py-2">
                                <ServerCog className="h-4 w-4 text-sky-500" />
                                <span className="text-[9px] font-black uppercase tracking-[0.18em] text-muted-foreground/80">
                                    Infraestructura Gobernada
                                </span>
                            </div>

                            <div className="inline-flex items-center gap-2 rounded-2xl border border-border bg-muted/30 px-4 py-2">
                                <History className="h-4 w-4 text-amber-500" />
                                <span className="text-[9px] font-black uppercase tracking-[0.18em] text-muted-foreground/80">
                                    Auditoría Permanente
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="grid min-w-[320px] grid-cols-2 gap-4 xl:w-[420px]">
                        <div className="rounded-[2rem] border border-border bg-muted/20 p-5 backdrop-blur-xl">
                            <div className="mb-3 flex items-center gap-2">
                                <Blocks className="h-4 w-4 text-accent" />
                                <span className="text-[9px] font-black uppercase tracking-[0.18em] text-muted-foreground/40">
                                    Dominio Activo
                                </span>
                            </div>
                            <div className="text-sm font-black uppercase tracking-[0.08em] text-foreground">
                                {currentItem.label}
                            </div>
                            <div className="mt-2 text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground/50">
                                {currentItem.description}
                            </div>
                        </div>

                        <div className="rounded-[2rem] border border-border bg-muted/20 p-5 backdrop-blur-xl">
                            <div className="mb-3 flex items-center gap-2">
                                <Sparkles className="h-4 w-4 text-sky-500" />
                                <span className="text-[9px] font-black uppercase tracking-[0.18em] text-muted-foreground/40">
                                    Estado
                                </span>
                            </div>
                            <div className="text-sm font-black uppercase tracking-[0.08em] text-foreground">
                                Control Maestro
                            </div>
                            <div className="mt-2 text-[10px] font-bold uppercase tracking-[0.12em] text-emerald-500">
                                Activo y Supervisado
                            </div>
                        </div>

                        <div className="rounded-[2rem] border border-border bg-muted/20 p-5 backdrop-blur-xl">
                            <div className="mb-3 flex items-center gap-2">
                                <FileSearch className="h-4 w-4 text-amber-500" />
                                <span className="text-[9px] font-black uppercase tracking-[0.18em] text-muted-foreground/40">
                                    Trazabilidad
                                </span>
                            </div>
                            <div className="text-sm font-black uppercase tracking-[0.08em] text-foreground">
                                Eventos y Logs
                            </div>
                            <div className="mt-2 text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground/40">
                                Observabilidad Enterprise
                            </div>
                        </div>

                        <div className="rounded-[2rem] border border-border bg-muted/20 p-5 backdrop-blur-xl">
                            <div className="mb-3 flex items-center gap-2">
                                <Workflow className="h-4 w-4 text-violet-500" />
                                <span className="text-[9px] font-black uppercase tracking-[0.18em] text-muted-foreground/40">
                                    Enlace
                                </span>
                            </div>
                            <div className="text-sm font-black uppercase tracking-[0.08em] text-foreground">
                                Flujo Canónico
                            </div>
                            <div className="mt-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground/30">
                                Gobierno
                                <ChevronRight className="h-3 w-3 text-muted-foreground/20" />
                                Maestros
                                <ChevronRight className="h-3 w-3 text-muted-foreground/20" />
                                Seguridad
                            </div>
                        </div>
                    </div>
                </div>

                <LayoutGroup>
                    <GobiernoSubMenu />
                </LayoutGroup>
            </div>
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
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            {quickCards.map((card) => (
                <motion.div
                    key={card.label}
                    whileHover={{ y: -2 }}
                    className="rounded-[2rem] border border-border bg-card p-5 shadow-lg backdrop-blur-xl"
                >
                    <div className="mb-4 flex items-center justify-between">
                        <span className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground/30">
                            {card.label}
                        </span>
                        <card.icon className={cn("h-4 w-4", card.accent)} />
                    </div>

                    <div className="text-sm font-black uppercase tracking-[0.08em] text-foreground">
                        {card.value}
                    </div>

                    <div className="mt-2 text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground/30">
                        Nodo institucional
                    </div>
                </motion.div>
            ))}
        </div>
    );
}

export default function GobiernoMaestrosLayout({
    children,
}: GobiernoMaestrosLayoutProps) {
    return (
        <div className="min-h-screen overflow-hidden bg-app">
            <main className="relative h-[calc(100vh-5rem)] overflow-y-auto no-scrollbar">
                <div className="pointer-events-none absolute inset-0">
                    <div className="absolute left-1/2 top-0 h-[900px] w-[900px] -translate-x-1/2 rounded-full bg-accent/[0.06] blur-[180px]" />
                    <div className="absolute right-[-10%] top-[10%] h-[700px] w-[700px] rounded-full bg-primary/[0.05] blur-[180px]" />
                    <div className="absolute bottom-[-10%] left-[-5%] h-[650px] w-[650px] rounded-full bg-foreground/[0.015] blur-[160px]" />
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,var(--accent-soft),transparent_30%)] opaciy-[0.3]" />
                </div>

                <motion.div
                    initial={{ opacity: 0, y: 14, scale: 0.985 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.45, ease: "easeOut" }}
                    className="relative z-10 min-h-full p-4 md:p-8 xl:p-10"
                >
                    <div className="mx-auto flex w-full max-w-[1800px] flex-col gap-8">
                        <GobiernoHeroHeader />
                        <GobiernoQuickRail />

                        <section className="rounded-[2.75rem] border border-border bg-card p-4 md:p-6 xl:p-8 shadow-xl backdrop-blur-2xl">
                            {children}
                        </section>
                    </div>
                </motion.div>
            </main>
        </div>
    );
}
