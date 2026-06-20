"use client";

import React from "react";
import { Users, ArrowUpRight, LayoutDashboard } from "lucide-react";
import { ModuleSubNav } from "@/shared/components/ModuleSubNav";

const tabs = [
    { id: "dashboard", label: "Dashboard Hub", icon: LayoutDashboard, href: "/capital-circulante" },
    { id: "proveedores", label: "Gestión de Proveedores", icon: Users, href: "/capital-circulante/proveedores" },
    { id: "pagos", label: "Gestión de Pagos", icon: ArrowUpRight, href: "/capital-circulante/pagos" },
];

export default function ProveedoresLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="min-h-screen bg-white dark:bg-black">
            <ModuleSubNav tabs={tabs} />
            <div className="animate-in fade-in duration-700">
                {children}
            </div>
        </div>
    );
}
