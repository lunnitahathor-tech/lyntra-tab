"use client";

import React, { useState } from "react";
import {
    Kanban, Calendar, CheckSquare, MessageSquare,
    FolderTree, FileText, Landmark, Building2, Users, Zap, ShieldAlert,
    Settings, ChevronLeft, ChevronRight, ShieldCheck, Radar
} from "lucide-react";
import { SidebarItem } from "./SidebarItem";
import { cn } from "@/lib/utils";
import { useUser } from "@/contexts/UserContext";
import { hasPermission } from "@/lib/rbac-client";
import { Logo } from "@/components/ui/Logo";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function Sidebar() {
    const { user } = useUser();
    const pathname = usePathname();
    const [isCollapsed, setIsCollapsed] = useState(false);

    // Menú completamente plano
    const flatMenu = [
        { id: "pizarra", label: "Pizarra", href: "/pizarra", icon: Radar, color: "#C448FE" },
        { id: "kanban", label: "Kanban Board", href: "/operativa/kanban", icon: Kanban, color: "var(--icon-operational)", permission: { module: "operational", action: "operational.view" } },
        { id: "calendar", label: "Calendario", href: "/operativa/calendar", icon: Calendar, color: "var(--icon-operational)", permission: { module: "operational", action: "operational.view" } },
        { id: "chat", label: "Chat Interno", href: "/operativa/chat", icon: MessageSquare, color: "var(--icon-operational)", permission: { module: "operational", action: "operational.view" } },
        { id: "tareas", label: "Tareas", href: "/operativa/tareas", icon: CheckSquare, color: "var(--icon-operational)", permission: { module: "operational", action: "operational.view" } },
        { id: "documental", label: "Archivo Documental", href: "/operativa/documental", icon: FolderTree, color: "var(--icon-operational)", permission: { module: "operational", action: "operational.view" } },
        { id: "presupuestos", label: "Presupuestos", href: "/operativa/presupuestos", icon: FileText, color: "var(--icon-operational)", permission: { module: "operational", action: "operational.view" } },
        
        // Items de Gobierno & Maestros (también planos o como separador, los ponemos planos)
        { id: "gobierno", label: "Gobierno & Maestros", href: "/gobierno-maestros", icon: ShieldCheck, color: "#FF5F1F", permission: { module: "admin", action: "users.manage" }, exact: true },
        { id: "empresa", label: "Estructura del Grupo", href: "/gobierno-maestros/empresa", icon: Building2, color: "#FF5F1F", permission: { module: "governance", action: "companies.manage" } },
        { id: "users", label: "Usuarios", href: "/gobierno-maestros/users", icon: Users, color: "#FF5F1F", permission: { module: "users", action: "users.view" } },
        { id: "automation", label: "Automatización", href: "/gobierno-maestros/automation", icon: Zap, color: "#FF5F1F", permission: { module: "automation", action: "automation.view" } },
        { id: "roles", label: "Roles y Permisos", href: "/gobierno-maestros/roles-permisos", icon: ShieldAlert, color: "#FF5F1F", permission: { module: "admin", action: "users.manage" } },
    ];

    return (
        <aside className={cn(
            "h-screen bg-sidebar/80 backdrop-blur-xl border-r border-sidebar-border flex flex-col transition-all duration-500 relative z-[100] shadow-2xl overflow-hidden",
            isCollapsed ? "w-20" : "w-64"
        )}>
            <div className="absolute inset-0 pointer-events-none opacity-20">
                <div className="absolute top-[-10%] left-[-10%] w-[120%] h-[40%] bg-primary/10 blur-[100px] rounded-full" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[120%] h-[40%] bg-accent/5 blur-[100px] rounded-full" />
            </div>

            <button 
                onClick={() => setIsCollapsed(!isCollapsed)} 
                className="absolute -right-3 top-12 h-6 w-6 rounded-full bg-primary border border-white/20 flex items-center justify-center text-primary-foreground z-[60] hover:scale-110 transition-transform"
            >
                {isCollapsed ? <ChevronRight size={12} strokeWidth={3} /> : <ChevronLeft size={12} strokeWidth={3} />}
            </button>

            <div className={cn("pt-8 px-6 mb-8 flex flex-col items-center transition-all", isCollapsed ? "px-0" : "items-start")}>
                <Logo size={isCollapsed ? 32 : 48} withText={!isCollapsed} />
            </div>

            <nav className="flex-1 overflow-y-auto no-scrollbar scroll-smooth px-3 space-y-2 pb-24 relative z-10 custom-scrollbar">
                {flatMenu.map((item) => {
                    if (item.permission && !hasPermission(user, item.permission.module, item.permission.action)) {
                        return null;
                    }

                    return (
                        <div key={item.id} className="space-y-1">
                            {isCollapsed ? (
                                <Link 
                                    href={item.href}
                                    className={cn(
                                        "w-full h-12 flex items-center justify-center rounded-xl cursor-pointer transition-all hover:bg-accent-soft bg-surface-2 group",
                                        pathname === item.href && "bg-accent-soft shadow-lg border border-primary/20"
                                    )}
                                    title={item.label}
                                >
                                    <item.icon size={22} strokeWidth={2.5} style={{ color: item.color }} className="group-hover:scale-110 transition-transform" />
                                </Link>
                            ) : (
                                <SidebarItem
                                    id={item.id}
                                    label={item.label}
                                    href={item.href}
                                    icon={item.icon}
                                    iconColor={item.color}
                                    isCollapsed={false}
                                    hasDropdown={false}
                                    exact={item.exact}
                                />
                            )}
                        </div>
                    );
                })}
            </nav>

            <div className="absolute bottom-0 left-0 w-full p-4 bg-sidebar/95 backdrop-blur-md border-t border-primary/30 z-50 shadow-[0_-10px_20px_rgba(124,92,252,0.1)]">
                <Link
                    href="/configuracion"
                    className={cn(
                        "flex items-center group relative h-12 rounded-xl transition-all duration-300 w-full overflow-hidden shadow-lg shadow-black/20",
                        "bg-primary text-primary-foreground hover:scale-[1.02] active:scale-95 hover:shadow-primary/30",
                        isCollapsed ? "justify-center" : "px-4"
                    )}
                >
                    <Settings className={cn("shrink-0", isCollapsed ? "h-5 w-5" : "h-4 w-4 mr-3")} strokeWidth={3} />
                    {!isCollapsed && <span className="text-xs font-black uppercase tracking-widest">Configuración</span>}
                    <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                </Link>
            </div>
        </aside>
    );
}
