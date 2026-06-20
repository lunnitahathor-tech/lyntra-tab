"use client";

import React from "react";
import { 
    Landmark, 
    LayoutDashboard, 
    CreditCard, 
    History, 
    Briefcase, 
    Settings,
    AlertTriangle,
    Zap,
    CheckSquare,
    Banknote
} from "lucide-react";
import { ModuleSubNav } from "@/shared/components/ModuleSubNav";

const tabs = [
    { id: "resumen", label: "Resumen", icon: LayoutDashboard, href: "/tesoreria/bancos" },
    { id: "entidades", label: "Entidades", icon: Landmark, href: "/tesoreria/bancos/entidades" },
    { id: "cuentas", label: "Cuentas", icon: Landmark, href: "/tesoreria/bancos/cuentas" },
    { id: "transacciones", label: "Transacciones", icon: History, href: "/tesoreria/bancos/transacciones" },
    { id: "conciliacion", label: "Conciliación", icon: CheckSquare, href: "/tesoreria/conciliacion" },
    { id: "transferencias", label: "Transferencias", icon: Zap, href: "/tesoreria/transferencias" },
    { id: "pagos", label: "Pagos y Remesas", icon: CreditCard, href: "/tesoreria/pagos-remesas" },
    { id: "productos", label: "Productos", icon: Briefcase, href: "/tesoreria/bancos/productos" },
    { id: "deuda", label: "Deuda", icon: Banknote, href: "/tesoreria/bancos/deuda" },
    { id: "riesgo", label: "Riesgo", icon: AlertTriangle, href: "/tesoreria/bancos/riesgo" },
    { id: "configuracion", label: "Configuración", icon: Settings, href: "/tesoreria/bancos/configuracion" },
];

export default function BancosLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="min-h-[calc(100vh-46px)] bg-transparent">
            <ModuleSubNav tabs={tabs} />
            <div className="animate-in fade-in duration-700">
                {children}
            </div>
        </div>
    );
}
