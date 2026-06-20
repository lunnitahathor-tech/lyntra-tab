"use client";

import React from "react";
import { Users, ArrowDownLeft, LayoutDashboard } from "lucide-react";
import { ModuleSubNav } from "@/shared/components/ModuleSubNav";

const tabs = [
    { id: "dashboard", label: "Dashboard Hub", icon: LayoutDashboard, href: "/capital-circulante" },
    { id: "clientes", label: "Gestión de Clientes", icon: Users, href: "/capital-circulante/clientes" },
    { id: "cobros", label: "Gestión de Cobros", icon: ArrowDownLeft, href: "/capital-circulante/cobros" },
];

export default function ClientesLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="min-h-screen bg-white dark:bg-black">
            <ModuleSubNav tabs={tabs} />
            <div className="animate-in fade-in duration-700">
                {children}
            </div>
        </div>
    );
}
