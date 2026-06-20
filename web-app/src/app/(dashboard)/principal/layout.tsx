"use client";

import React from "react";
import {
    Globe,
    Activity,
    LayoutDashboard,
    BarChart3,
    Landmark,
    Briefcase,
    AlertTriangle,
    PieChart
} from "lucide-react";
import { ModuleSubNav } from "@/shared/components/ModuleSubNav";

const tabs = [
    { id: "exec-console", label: "Panél Principal",  icon: LayoutDashboard, href: "/principal/analisis"  },
    { id: "global",       label: "Global",           icon: Globe,           href: "/principal/global"    },
    { id: "individual",   label: "Empresa",          icon: Activity,        href: "/principal/individual" },
    { id: "riesgo",       label: "Deuda & Riesgo",   icon: AlertTriangle,   href: "/principal/analisis/riesgo" },
    { id: "reporting",    label: "Reporting BI AI",  icon: PieChart,        href: "/principal/analisis/reporting" },
];

import { PermissionGuard } from "@/shared/ui/guards/PermissionGuard";

export default function PrincipalLayout({ children }: { children: React.ReactNode }) {
    return (
        <PermissionGuard module="dashboard" action="dashboard.view">
            <div className="lyntra-base min-h-screen flex flex-col">
                <ModuleSubNav tabs={tabs} />
                <div className="flex-1 animate-in fade-in duration-500">
                    {children}
                </div>
            </div>
        </PermissionGuard>
    );
}
