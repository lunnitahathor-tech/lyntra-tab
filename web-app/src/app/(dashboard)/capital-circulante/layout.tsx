"use client";

import React from "react";
import {
    Activity,
    Users,
    History,
    AlertTriangle,
    TrendingUp,
    Settings,
    LayoutDashboard
} from "lucide-react";
import { ModuleSubNav } from "@/shared/components/ModuleSubNav";

const tabs = [
    { id: "hub",         label: "Dashboard Hub",         icon: LayoutDashboard, href: "/capital-circulante" },
    { id: "clientes",    label: "Clientes",              icon: Users,           href: "/capital-circulante/clientes" },
    { id: "proveedores", label: "Proveedores",           icon: Users,           href: "/capital-circulante/proveedores" },
    { id: "aging",       label: "Aging / Antigüedad",    icon: History,         href: "/capital-circulante/aging" },
    { id: "incidencias", label: "Incidencias & Disputas",icon: AlertTriangle,   href: "/capital-circulante/incidencias" },
    { id: "prevision",   label: "Previsión Circulante",  icon: TrendingUp,      href: "/capital-circulante/prevision" },
    { id: "config",      label: "Configuración",         icon: Settings,        href: "/capital-circulante/configuracion" },
];

export default function CapitalCirculanteLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="flex flex-col min-h-full">
            <ModuleSubNav tabs={tabs} />
            <main className="flex-1">
                {children}
            </main>
        </div>
    );
}
