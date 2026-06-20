"use client";

import React from "react";
import { usePathname, useRouter } from "next/navigation";
import { 
    Activity,
    Layers,
    Landmark,
    CreditCard,
    Box
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

const tabs = [
    { id: "posicion", label: "Posición", icon: Activity, href: "/deuda-financiacion" },
    { id: "todas", label: "Todas", icon: Layers, href: "/deuda-financiacion/operaciones" },
    { id: "prestamos", label: "Préstamos", icon: Landmark, href: "/deuda-financiacion/operaciones/prestamos" },
    { id: "polizas", label: "Pólizas y Líneas", icon: CreditCard, href: "/deuda-financiacion/operaciones/polizas" },
    { id: "leasing", label: "Leasing y Renting", icon: Box, href: "/deuda-financiacion/operaciones/leasing" },
];

export default function DeudaFinanciacionLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const router = useRouter();

    return (
        <div className="min-h-screen bg-white dark:bg-black">
            {/* Module-level navigation Tabs */}
            <div className="sticky top-0 z-50 bg-white dark:bg-black/80 backdrop-blur-xl border-b border-slate-200 dark:border-white/5 px-12 py-5">
                <div className="flex gap-10">
                    {tabs.map((tab) => {
                        const isActive = pathname === tab.href;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => router.push(tab.href)}
                                className={cn(
                                    "flex items-center gap-2 px-1 py-1 transition-all relative group",
                                    isActive ? "text-slate-800 dark:text-white" : "text-slate-500 dark:text-white/70 hover:text-slate-800 dark:text-white"
                                )}
                            >
                                <tab.icon size={16} className={cn(isActive && "text-[#C448FA]")} />
                                <span className={cn(
                                    "text-[10px] font-black uppercase tracking-[0.2em] italic",
                                    isActive ? "text-slate-800 dark:text-white" : "text-slate-500 dark:text-white/70 group-hover:text-slate-800 dark:text-white"
                                )}>
                                    {tab.label}
                                </span>
                                {isActive && (
                                    <motion.div 
                                        layoutId="activeTabModule"
                                        className="absolute -bottom-[21px] left-0 right-0 h-[2px] bg-[#C448FA] shadow-sm dark:shadow-[0_0_15px_rgba(196,72,250,0.6)]" 
                                    />
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>
            
            <div className="animate-in fade-in duration-700">
                {children}
            </div>
        </div>
    );
}
