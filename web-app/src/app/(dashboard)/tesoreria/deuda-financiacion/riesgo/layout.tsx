"use client";

import React from "react";
import { usePathname, useRouter } from "next/navigation";
import { 
    AlertTriangle,
    ShieldCheck,
    PieChart,
    Target,
    Bell
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

const tabs = [
    { id: "covenants", label: "Covenants y Ratios", icon: ShieldCheck, href: "/deuda-financiacion/riesgo/covenants" },
    { id: "riesgo-bancario", label: "Riesgo Bancario", icon: PieChart, href: "/deuda-financiacion/riesgo/riesgo-bancario" },
    { id: "concentracion", label: "Concentración", icon: Target, href: "/deuda-financiacion/riesgo/concentracion" },
    { id: "alertas", label: "Alertas", icon: Bell, href: "/deuda-financiacion/riesgo/alertas" },
];

export default function RiesgoLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const router = useRouter();

    return (
        <div className="min-h-screen bg-white dark:bg-black">
            {/* Sub-navigation Tabs */}
            <div className="sticky top-0 z-30 bg-white dark:bg-black/80 backdrop-blur-xl border-b border-slate-200 dark:border-white/5 px-12 py-4">
                <div className="flex gap-8">
                    {tabs.map((tab) => {
                        const isActive = pathname === tab.href;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => router.push(tab.href)}
                                className={cn(
                                    "flex items-center gap-2 px-4 py-2 rounded-xl transition-all relative group",
                                    isActive ? "text-slate-800 dark:text-white" : "text-slate-500 hover:text-slate-800 dark:text-white"
                                )}
                            >
                                <tab.icon size={16} className={cn(isActive && "text-[#C448FA]")} />
                                <span className="text-[10px] font-black uppercase tracking-[0.2em] italic">{tab.label}</span>
                                {isActive && (
                                    <motion.div 
                                        layoutId="activeTabRisk"
                                        className="absolute -bottom-[17px] left-0 right-0 h-[2px] bg-[#C448FA] shadow-sm dark:shadow-[0_0_10px_rgba(196,72,250,0.5)]" 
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
