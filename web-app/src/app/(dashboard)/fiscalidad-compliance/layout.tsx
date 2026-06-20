"use client";

import React from "react";
import {
    Calendar,
    FileText,
    FileSpreadsheet,
    Cpu,
    BadgeCheck,
    Box
} from "lucide-react";
import { ModuleSubNav } from "@/shared/components/ModuleSubNav";

const tabs = [
    { id: "fiscal-calendar", label: "Calendario Fiscal",      icon: Calendar,         href: "/fiscalidad-compliance/calendar" },
    { id: "iva-igic",        label: "IVA / IGIC",             icon: FileText,         href: "/fiscalidad-compliance/tax/vat" },
    { id: "retenciones",     label: "Retenciones",            icon: FileText,         href: "/fiscalidad-compliance/tax/withholdings" },
    { id: "modelos",         label: "Modelos & Declaraciones",icon: FileSpreadsheet,  href: "/fiscalidad-compliance/tax/models" },
    { id: "sii",             label: "SII / SII-IGIC",         icon: Cpu,              href: "/fiscalidad-compliance/tax/sii" },
    { id: "validacion",      label: "Validación NIF/VAT",     icon: BadgeCheck,       href: "/fiscalidad-compliance/validation" },
    { id: "archivo",         label: "Archivo Legal",          icon: Box,              href: "/fiscalidad-compliance/archive" },
];

export default function FiscalidadLayout({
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
