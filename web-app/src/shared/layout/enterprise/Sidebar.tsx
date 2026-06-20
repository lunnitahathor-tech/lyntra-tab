"use client";

import React, { useMemo, useState } from "react";
import {
    LayoutDashboard, Kanban, Calendar, CheckSquare, PieChart, History,
    FileText, CreditCard, Wallet, TrendingUp, ShieldAlert, Globe, Layers,
    Settings, ChevronLeft, ChevronRight, Users, Activity, Cpu,
    Briefcase, AlertTriangle, MessageSquare, Sparkles,
    FileSpreadsheet, ShieldCheck, Box,
    Building2, Landmark, Zap, BadgeCheck, Search,
    Database, Cable, RefreshCw,
    FolderTree, Coins, Server, ActivitySquare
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
    const [expandedMenus, setExpandedMenus] = useState<string[]>([]);

    const toggleMenu = (id: string) => {
        setExpandedMenus(prev => {
            const isExpanding = !prev.includes(id);
            if (isExpanding) {
                setIsCollapsed(false);
                return [...prev, id];
            } else {
                return prev.filter(m => m !== id);
            }
        });
    };

    const isExpanded = (id: string) => expandedMenus.includes(id);

    // ✅ DEFINICIÓN COMPLETA DE NAVEGACIÓN (300+ líneas de estructura)
    const navConfig = useMemo(() => [
        {
            id: "principal",
            label: "Principal",
            icon: LayoutDashboard,
            color: "#BC13FE",
            permission: { module: "dashboard", action: "dashboard.view" },
            items: [
                { label: "Panel Principal", href: "/principal/analisis", icon: LayoutDashboard },
                { label: "Global (Consolidado)", href: "/principal/global", icon: Globe },
                { label: "Empresa (Individual)", href: "/principal/individual", icon: Activity },
                { label: "Consolidación", href: "/principal/consolidacion", icon: Layers },
                { label: "Reporting Ejecutivo", href: "/reporting", icon: FileText },
            ]
        },        {
            id: "operativa",
            label: "Operativa",
            icon: Box,
            color: "#FFFF00",
            permission: { module: "operational", action: "operational.view" },
            items: [
                { label: "Kanban Board", href: "/operativa/kanban", icon: Kanban },
                { label: "Calendario", href: "/operativa/calendar", icon: Calendar },
                { label: "Chat Interno", href: "/operativa/chat", icon: MessageSquare },
                { label: "Tareas", href: "/operativa/tareas", icon: CheckSquare },
                { label: "Archivo Documental", href: "/operativa/documental", icon: FolderTree },
                { label: "Presupuestos", href: "/operativa/presupuestos", icon: FileText },
            ]
        },
        {
            id: "tesoreria",
            label: "Tesorería",
            icon: Landmark,
            color: "#C448FA",
            permission: { module: "treasury", action: "treasury.view" },
            items: [
                { label: "Posición Global", href: "/tesoreria", icon: Wallet, exact: true },
                { label: "Bancos", href: "/tesoreria/bancos", icon: Landmark },
                { label: "Previsiones", href: "/tesoreria/previsiones", icon: TrendingUp },
                { label: "Cash Pooling", href: "/tesoreria/cash-pooling", icon: RefreshCw },
                { label: "Deuda & Financiación", href: "/tesoreria/deuda-financiacion", icon: CreditCard },
                { label: "Gestión de Riesgos", href: "/tesoreria/riesgos", icon: ShieldAlert },
                { label: "Configuración", href: "/tesoreria/configuracion", icon: Settings },
            ]
        },        {
            id: "capital-circulante",
            label: "Capital Circulante",
            icon: Briefcase,
            color: "#C448FA",
            permission: { module: "working_capital", action: "working_capital.view" },
            items: [
                { label: "Dashboard", href: "/capital-circulante", icon: Activity, exact: true },
                { label: "Clientes", href: "/capital-circulante/clientes", icon: Users },
                { label: "Proveedores", href: "/capital-circulante/proveedores", icon: Users },
                { label: "Aging / Antigüedad", href: "/capital-circulante/aging", icon: History },
                { label: "Incidencias & Disputas", href: "/capital-circulante/incidencias", icon: AlertTriangle },
                { label: "Previsión Circulante", href: "/capital-circulante/prevision", icon: TrendingUp },
                { label: "Configuración", href: "/capital-circulante/configuracion", icon: Settings },
            ]
        },
        {
            id: "fiscalidad-compliance",
            label: "Fiscalidad & Compliance",
            icon: ShieldCheck,
            color: "#FFD700",
            permission: { module: "fiscal", action: "fiscal.view" },
            items: [
                { label: "Calendario Fiscal", href: "/fiscalidad-compliance/calendar", icon: Calendar },
                { label: "IVA / IGIC", href: "/fiscalidad-compliance/tax/vat", icon: FileText },
                { label: "Retenciones", href: "/fiscalidad-compliance/tax/withholdings", icon: FileText },
                { label: "Modelos & Declaraciones", href: "/fiscalidad-compliance/tax/models", icon: FileSpreadsheet },
                { label: "SII / SII-IGIC", href: "/fiscalidad-compliance/tax/sii", icon: Cpu },
                { label: "Validación NIF/VAT", href: "/fiscalidad-compliance/validation", icon: BadgeCheck },
                { label: "Archivo Legal", href: "/fiscalidad-compliance/archive", icon: Box },
            ]
        },
        {
            id: "cierre-auditoria",
            label: "Cierre & Auditoría",
            icon: Search,
            color: "#00FFCC",
            permission: { module: "audit", action: "audit.view" },
            items: [
                { label: "Checklist de Cierre", href: "/cierre-auditoria/checklist", icon: CheckSquare },
                { label: "Evidencias", href: "/cierre-auditoria/evidence", icon: FileText },
                { label: "Bitácora Operativa", href: "/cierre-auditoria/log", icon: History },
                { label: "Certificación de Saldos", href: "/cierre-auditoria/certification", icon: ShieldCheck },
                { label: "Auditoría Interna", href: "/cierre-auditoria/audit", icon: Search },
            ]
        },
        {
            id: "gobierno-maestros",
            label: "Gobierno & Maestros",
            icon: Landmark,
            color: "#FF5F1F",
            permission: { module: "admin", action: "users.manage" }, // Access to governance
            items: [
                { label: "Visión General", href: "/gobierno-maestros", icon: ShieldCheck, exact: true },
                { label: "Estructura del Grupo", href: "/gobierno-maestros/empresa", icon: Building2, permission: { module: "governance", action: "companies.manage" } },
                { label: "Entidades Financieras", href: "/gobierno-maestros/entidades", icon: Landmark },
                { label: "Inventario Maestro", href: "/gobierno-maestros/productos", icon: Layers },
                { label: "Cuentas Bancarias", href: "/gobierno-maestros/productos?type=BANK_ACCOUNT", icon: Landmark },
                { label: "Financiación & Deuda", href: "/gobierno-maestros/productos?type=LOAN", icon: TrendingUp },
                { label: "Tarjetas Corporativas", href: "/gobierno-maestros/productos?type=CARD", icon: CreditCard },
                { label: "Garantías & Avales", href: "/gobierno-maestros/productos?type=ShieldCheck", icon: ShieldCheck },
                { label: "Límites & Alertas", href: "/gobierno-maestros/gestion-riesgos", icon: AlertTriangle },
                { label: "Integraciones", href: "/gobierno-maestros/integrations", icon: Cable },
                { label: "Auditoría Financiera", href: "/gobierno-maestros/audit", icon: History },
                { label: "Usuarios", href: "/gobierno-maestros/users", icon: Users, permission: { module: "users", action: "users.view" } },
                { label: "Automatización", href: "/gobierno-maestros/automation", icon: Zap, permission: { module: "automation", action: "automation.view" } },
                { label: "Consumo FinOps", href: "/gobierno-maestros/finops", icon: Coins, permission: { module: "automation", action: "automation.view" } },
                { label: "Roles y Permisos", href: "/gobierno-maestros/roles-permisos", icon: ShieldAlert, permission: { module: "admin", action: "users.manage" } },
            ]
        },
        {
            id: "lyntra-ia",
            label: "Lyntra IA",
            icon: Sparkles,
            color: "#FF00FF",
            permission: { module: "system", action: "system.root" },
            items: [
                { label: "Chat Conversacional", href: "/lyntra-ia/chat", icon: MessageSquare },
                { label: "Brain Terminal", href: "/lyntra-ia/queries", icon: Cpu },
                { label: "Alertas Predictivas", href: "/lyntra-ia/predictive-alerts", icon: Zap },
                { label: "Generador de Reportes", href: "/lyntra-ia/report-generation", icon: PieChart },
            ]
        },
        {
            id: "plataforma-devops",
            label: "Plataforma & DevOps",
            icon: Server,
            color: "#00E0FF",
            permission: { module: "system", action: "system.root" },
            items: [
                { label: "Lifecycle & Tenants", href: "/plataforma-devops", icon: Database, exact: true },
                { label: "Billing & Suscripciones", href: "/plataforma-devops/billing", icon: Coins },
                { label: "Security & Hardening", href: "/plataforma-devops/security", icon: ShieldCheck },
                { label: "System Health & SRE", href: "/plataforma-devops/health", icon: ActivitySquare }
            ]
        }
    ], []);

    // ✅ AUTO-EXPANSIÓN BASADA EN RUTA
    React.useEffect(() => {
        const currentSection = navConfig.find(section =>
            section.items.some(item => pathname.startsWith(item.href))
        );
        if (currentSection && !expandedMenus.includes(currentSection.id)) {
            setExpandedMenus(prev => [...prev, currentSection.id]);
        }
    }, [expandedMenus, navConfig, pathname]);

    return (
        <aside className={cn(
            "h-screen bg-sidebar/80 backdrop-blur-xl border-r border-sidebar-border flex flex-col transition-all duration-500 relative z-[100] shadow-2xl overflow-hidden",
            isCollapsed ? "w-20" : "w-64"
        )}>
            {/* Ambient Background Glow */}
            <div className="absolute inset-0 pointer-events-none opacity-20">
                <div className="absolute top-[-10%] left-[-10%] w-[120%] h-[40%] bg-primary/10 blur-[100px] rounded-full" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[120%] h-[40%] bg-accent/5 blur-[100px] rounded-full" />
            </div>

            {/* Toggle Button */}
            <button 
                onClick={() => {
                    const nextCollapsed = !isCollapsed;
                    setIsCollapsed(nextCollapsed);
                    if (nextCollapsed) {
                        setExpandedMenus([]); // Limpieza total al plegar manualmente
                    }
                }} 
                className="absolute -right-3 top-12 h-6 w-6 rounded-full bg-primary border border-white/20 flex items-center justify-center text-primary-foreground z-[60] hover:scale-110 transition-transform"
            >
                {isCollapsed ? <ChevronRight size={12} strokeWidth={3} /> : <ChevronLeft size={12} strokeWidth={3} />}
            </button>

            {/* Header: Logo */}
            <div className={cn("pt-8 px-6 mb-8 flex flex-col items-center transition-all", isCollapsed ? "px-0" : "items-start")}>
                <Logo size={isCollapsed ? 32 : 48} withText={!isCollapsed} />
            </div>

            {/* Main Navigation */}
            <nav className="flex-1 overflow-y-auto no-scrollbar scroll-smooth px-3 space-y-2 pb-24 relative z-10 custom-scrollbar">
                {navConfig.map((section: any) => {
                    // 1. Check if section itself is visible
                    if (section.permission && !hasPermission(user, section.permission.module, section.permission.action)) {
                        return null;
                    }

                    // 2. Filter internal items
                    const filteredItems = section.items.filter((item: any) => {
                        if (item.permission) {
                            return hasPermission(user, item.permission.module, item.permission.action);
                        }
                        return true;
                    });

                    if (filteredItems.length === 0) return null;

                    return (
                        <div key={section.id} className="space-y-1">
                            {isCollapsed ? (
                                /* ✅ MODO COLAPSADO: Click expands sidebar and menu */
                                <div 
                                    onClick={() => toggleMenu(section.id)}
                                    className={cn(
                                        "w-full h-12 flex items-center justify-center rounded-xl cursor-pointer transition-all hover:bg-accent-soft bg-surface-2 group",
                                        pathname.startsWith('/' + section.items[0].href.split('/')[1]) && "bg-accent-soft shadow-lg border border-primary/20"
                                    )}
                                >
                                    <section.icon size={22} strokeWidth={2.5} style={{ color: section.color }} className="group-hover:scale-110 transition-transform" />
                                </div>
                            ) : (
                                /* ✅ MODO EXPANDIDO: Árbol de navegación tradicional */
                                <>
                                    <SidebarItem
                                        id={section.id}
                                        label={section.label}
                                        href="#"
                                        icon={section.icon}
                                        iconColor={section.color}
                                        isCollapsed={false}
                                        hasDropdown
                                        isExpanded={isExpanded(section.id)}
                                        onToggle={() => toggleMenu(section.id)}
                                    />
                                    {isExpanded(section.id) && (
                                        <div className="space-y-1 mt-1 border-l border-border-subtle ml-6">
                                            {filteredItems.map((item) => (
                                                <SidebarItem
                                                    key={item.label}
                                                    id={item.label.toLowerCase().replace(/ /g, '-')}
                                                    label={item.label}
                                                    href={item.href}
                                                    icon={item.icon}
                                                    iconColor={section.color}
                                                    isCollapsed={false}
                                                    level={1}
                                                    exact={(item as any).exact}
                                                />
                                            ))}
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    );
                })}
            </nav>

            {/* Sticky Configuration Button */}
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
