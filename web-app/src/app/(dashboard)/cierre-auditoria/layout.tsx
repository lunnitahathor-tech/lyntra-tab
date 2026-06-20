"use client";

import React from "react";
import {
    CheckSquare,
    FileText,
    ShieldCheck,
    Search
} from "lucide-react";
import { ModuleSubNav } from "@/shared/components/ModuleSubNav";

const tabs = [
    { id: "checklist",      label: "Checklist de Cierre",    icon: CheckSquare,  href: "/cierre-auditoria/checklist" },
    { id: "evidencias",     label: "Evidencias",             icon: FileText,     href: "/cierre-auditoria/evidence" },
    { id: "certificacion",  label: "Certificación de Saldos",icon: ShieldCheck,  href: "/cierre-auditoria/certification" },
    { id: "auditoria",      label: "Auditoría Interna",      icon: Search,       href: "/cierre-auditoria/audit" },
];

export default function CierreAuditoriaLayout({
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
