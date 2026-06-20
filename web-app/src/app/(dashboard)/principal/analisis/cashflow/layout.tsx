"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";
import {
    Layers,
    Settings2,
    Calendar,
    ShieldCheck,
    Target,
    Globe,
    History,
    Network,
    Filter,
    Tag
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
    { id: "structure", label: "Estructura", icon: Network, path: "/settings/cashflow/structure" },
    { id: "categories", label: "Categorías", icon: Tag, path: "/settings/cashflow/categories" },
    { id: "rules", label: "Reglas", icon: Filter, path: "/settings/cashflow/rules" },
    { id: "calendar", label: "Calendario", icon: Calendar, path: "/settings/cashflow/calendar" },
    { id: "policies", label: "Políticas", icon: ShieldCheck, path: "/settings/cashflow/policies" },
    { id: "scenarios", label: "Escenarios", icon: Target, path: "/settings/cashflow/scenarios" },
    { id: "consolidation", label: "Consolidación", icon: Globe, path: "/settings/cashflow/consolidation" },
    { id: "audit", label: "Auditoría", icon: History, path: "/settings/cashflow/audit" },
];

export default function CashFlowConfigLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();

    const stats = [
        { label: "Categorías Activas", value: "24", color: "text-[#C448FA]" },
        { label: "Reglas Activas", value: "12", color: "text-blue-400" },
        { label: "Escenarios", value: "4", color: "text-emerald-400" },
        { label: "Umbral Global", value: "1.2M€", color: "text-amber-400" },
    ];

    return (
        <div className="flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Top KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {stats.map((stat, i) => (
                    <div key={i} className="p-6 rounded-[2.5rem] bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 backdrop-blur-xl flex flex-col gap-1">
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-white/30">{stat.label}</span>
                        <span className={cn("text-2xl font-black tracking-tighter", stat.color)}>{stat.value}</span>
                    </div>
                ))}
            </div>

            {/* Inner Navigation */}
            <div className="flex items-center gap-2 p-1.5 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-3xl overflow-x-auto no-scrollbar w-fit">
                {NAV_ITEMS.map((item) => {
                    const isActive = pathname === item.path;
                    return (
                        <Link key={item.id} href={item.path}>
                            <motion.div
                                whileHover={{ backgroundColor: "rgba(255,255,255,0.03)" }}
                                whileTap={{ scale: 0.98 }}
                                className={cn(
                                    "flex items-center gap-2 px-6 py-3 rounded-2xl transition-all duration-300 border border-transparent whitespace-nowrap",
                                    isActive
                                        ? "bg-[#C448FA]/10 border-[#C448FA]/20 text-white"
                                        : "text-white/40 hover:text-white"
                                )}
                            >
                                <item.icon className={cn("h-4 w-4", isActive ? "text-[#C448FA]" : "text-slate-500 dark:text-white/40")} />
                                <span className="text-[10px] font-black uppercase tracking-widest">{item.label}</span>
                                {isActive && (
                                    <div className="h-1 w-1 rounded-full bg-[#C448FA] shadow-sm dark:shadow-[0_0_8px_#C448FA]" />
                                )}
                            </motion.div>
                        </Link>
                    );
                })}
            </div>

            {/* Content */}
            <div className="min-h-[600px]">
                {children}
            </div>
        </div>
    );
}
