'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Building2,
    ShieldCheck,
    Landmark,
    TrendingUp,
    Workflow,
    Zap,
    Cpu,
    User,
    Search,
    ChevronRight,
    Settings2,
    Palette
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { usePermissions, PermissionKey } from '@/hooks/usePermissions';

interface MenuItem {
    id: string;
    label: string;
    icon: any;
    href: string;
    permission?: PermissionKey;
    subItems?: MenuItem[];
}

const MENU_GROUPS = [
    {
        group: "Corporativo",
        items: [
            { id: 'empresa', label: 'Empresa', icon: Building2, href: '/configuracion/empresa', permission: 'settings.view' },
            { id: 'usuarios', label: 'Usuarios & Seguridad', icon: ShieldCheck, href: '/configuracion/usuarios-seguridad', permission: 'settings.security.view' },
        ]
    },
    {
        group: "Tesorería & Finanzas",
        items: [
            { id: 'bancos', label: 'Bancos & Tesorería', icon: Landmark, href: '/configuracion/bancos-tesoreria', permission: 'settings.view' },
            { id: 'cashflow', label: 'Cashflow', icon: TrendingUp, href: '/configuracion/cashflow', permission: 'settings.view' },
        ]
    },
    {
        group: "Ecosistema",
        items: [
            { id: 'operativa', label: 'Operativa', icon: Workflow, href: '/configuracion/operativa', permission: 'settings.view' },
            { id: 'integraciones', label: 'Integraciones', icon: Zap, href: '/configuracion/integraciones', permission: 'settings.view' },
        ]
    },
    {
        group: "Infraestructura",
        items: [
            { id: 'sistema', label: 'Sistema', icon: Cpu, href: '/configuracion/sistema', permission: 'settings.system.view' },
        ]
    },
    {
        group: "Personal",
        items: [
            {
                id: 'perfil',
                label: 'Mi Perfil',
                icon: User,
                href: '/configuracion/mi-perfil',
                subItems: [
                    { id: 'personalizacion', label: 'Personalización', icon: Palette, href: '/configuracion/personalizacion' }
                ]
            },
        ]
    }
];

export function SidebarMenu() {
    const pathname = usePathname();
    const { can } = usePermissions();
    const [searchQuery, setSearchQuery] = useState('');

    const filteredGroups = globalThis.Array.from(MENU_GROUPS).map((group: any) => ({
        ...group,
        items: globalThis.Array.from(group.items).filter((rawItem: any) => {
            const item = rawItem as MenuItem;
            // Permission check
            const hasPermission = !item.permission || can(item.permission as PermissionKey);
            // Search check
            const labelStr = item.label ? (item.label + '') : '';
            const queryLower = typeof searchQuery === 'string' ? (searchQuery as any).toLowerCase() : '';
            const labelLower = typeof labelStr === 'string' ? (labelStr as any).toLowerCase() : '';
            const matchesSearch = labelLower.includes(queryLower);
            return hasPermission && matchesSearch;
        })
    })).filter((group: any) => group.items.length > 0);

    return (
        <div className="w-80 h-full border-r border-slate-200 dark:border-white/5 bg-white dark:bg-[#000000]/40 backdrop-blur-2xl flex flex-col p-6 space-y-8 overflow-y-auto no-scrollbar">
            {/* Search Bar */}
            <div className="relative group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-mut group-hover:text-primary transition-colors" />
                <input
                    type="text"
                    placeholder="Buscar ajuste..."
                    value={searchQuery}
                    onChange={(e: any) => setSearchQuery(e.target.value)}
                    className="w-full bg-surf-2 border border-border-subtle rounded-2xl h-12 pl-12 pr-4 text-[10px] uppercase font-black tracking-widest text-prim placeholder:text-mut focus:outline-none focus:border-primary/50 transition-all font-sans"
                />
            </div>

            {/* Navigation */}
            <nav className="flex-1 space-y-8">
                {globalThis.Array.from(filteredGroups).map((group: any) => (
                    <div key={group.group} className="space-y-3">
                        <h4 className="px-4 text-[9px] font-black text-slate-500 dark:text-white/20 uppercase tracking-[0.3em] font-mono italic">
                            {group.group}
                        </h4>
                        <div className="space-y-1">
                            {globalThis.Array.from(group.items).map((rawItem: any) => {
                                const item = rawItem as MenuItem;
                                const isActive = pathname === item.href || (item.subItems && globalThis.Array.from(item.subItems).some((sub: any) => pathname === sub.href));
                                return (
                                    <div key={item.id} className="space-y-1">
                                        <Link href={item.href}>
                                            <motion.div
                                                whileHover={{ x: 4, backgroundColor: 'var(--bg-accent-soft)' }}
                                                className={cn(
                                                    "flex items-center justify-between p-4 rounded-2xl transition-all group",
                                                    isActive
                                                        ? "bg-primary/10 border border-primary/20 text-prim"
                                                        : "text-sec hover:text-prim border border-transparent"
                                                )}
                                            >
                                                <div className="flex items-center gap-4">
                                                    <item.icon className={cn(
                                                        "h-5 w-5 transition-transform group-hover:scale-110",
                                                        isActive ? "text-primary drop-shadow-[0_0_8px_rgba(124,92,252,0.4)]" : "text-current"
                                                    )} />
                                                    <span className="text-[11px] font-black uppercase tracking-widest italic">{item.label}</span>
                                                </div>
                                                {isActive && <ChevronRight className="h-4 w-4 text-primary" strokeWidth={3} />}
                                            </motion.div>
                                        </Link>

                                        {/* Subitems (e.g. Personalización under Mi Perfil) */}
                                        {item.subItems && isActive && (
                                            <div className="ml-10 space-y-1 pt-1">
                                                {globalThis.Array.from(item.subItems).map((rawSub: any) => {
                                                    const sub = rawSub as MenuItem;
                                                    const isSubActive = pathname === sub.href;
                                                    return (
                                                        <Link key={sub.id} href={sub.href}>
                                                            <div className={cn(
                                                                "flex items-center gap-3 p-3 rounded-xl transition-all",
                                                                isSubActive ? "text-prim font-black" : "text-mut hover:text-prim"
                                                            )}>
                                                                <sub.icon className={cn("h-3 w-3", isSubActive ? "text-primary" : "")} />
                                                                <span className="text-[9px] uppercase tracking-[0.2em]">{sub.label}</span>
                                                            </div>
                                                        </Link>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </nav>

            {/* Footer Branding */}
            <div className="pt-6 border-t border-border-subtle">
                <div className="flex items-center gap-3 px-4 py-3 bg-primary/5 rounded-2xl border border-primary/20 shadow-lg shadow-primary/5 group hover:border-primary/40 transition-all">
                    <Settings2 className="h-5 w-5 text-primary group-hover:rotate-12 transition-transform" />
                    <div className="flex flex-col">
                        <span className="text-[9px] font-black text-primary uppercase tracking-tighter">Node Protocol</span>
                        <span className="text-[7px] font-bold text-mut uppercase tracking-widest font-mono italic">v14.Enterprise</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
