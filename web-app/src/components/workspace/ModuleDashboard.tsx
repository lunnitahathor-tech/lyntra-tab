"use client";

import React from "react";
import { motion } from "framer-motion";
import { LucideIcon, LayoutGrid, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { SubmoduleCard } from "./SubmoduleCard";

interface Submodule {
    id: string;
    title: string;
    description: string;
    href: string;
    icon: LucideIcon;
    metric?: string;
}

interface ModuleDashboardProps {
    category: string;
    description: string;
    color: string;
    submodules: Submodule[];
}

export function ModuleDashboard({
    category,
    description,
    color,
    submodules
}: ModuleDashboardProps) {
    return (
        <div className="flex flex-col h-full bg-white dark:bg-[#070707] relative overflow-hidden p-8 lg:p-12">
            {/* Ambient Background Glow */}
            <div 
                className="absolute top-[-10%] left-[-10%] w-[120%] h-[40%] blur-[120px] rounded-full opacity-20 pointer-events-none transition-all duration-1000"
                style={{ backgroundColor: color }}
            />
            <div className="absolute bottom-[-10%] right-[-10%] w-[120%] h-[40%] bg-slate-100 dark:bg-white/5 blur-[120px] rounded-full opacity-10 pointer-events-none" />

            <div className="relative z-10 max-w-7xl mx-auto w-full">
                {/* Header Section */}
                <header className="mb-20 space-y-6">
                    <div className="flex items-center gap-4 mb-2">
                        <Link href="/" className="h-10 w-10 flex items-center justify-center rounded-xl bg-white/[0.04] border border-white/[0.06] hover:bg-white/[0.08] hover:text-white transition-all text-slate-500 dark:text-white/30">
                            <ArrowLeft size={18} />
                        </Link>
                        <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.06] shadow-sm">
                            <div className="h-2 w-2 rounded-full animate-pulse shadow-sm dark:shadow-[0_0_8px_rgba(255,255,255,0.4)]" style={{ backgroundColor: color }} />
                            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 dark:text-white/40 leading-none">
                                HUB OPERATIVO CENTRALIZADO
                            </span>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <h1 
                            className="text-6xl md:text-8xl font-black text-slate-800 dark:text-white uppercase italic tracking-tighter leading-[0.85] select-none"
                            style={{ 
                                textShadow: `0 0 40px ${color}10`
                            }}
                        >
                            {category}
                        </h1>
                        <p className="text-sm md:text-base text-slate-500 dark:text-white/30 font-bold uppercase tracking-widest max-w-2xl leading-relaxed">
                            {description}
                        </p>
                    </div>

                    <div className="flex items-center gap-6 pt-6">
                        <div className="flex -space-x-3">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="h-10 w-10 rounded-full border-2 border-[#070707] bg-white dark:bg-slate-800 flex items-center justify-center overflow-hidden">
                                    <div className="h-full w-full bg-gradient-to-br from-white/10 to-white/5" />
                                </div>
                            ))}
                        </div>
                        <div className="h-px w-20 bg-slate-200 dark:bg-white/10" />
                        <span className="text-[10px] font-black text-white/25 uppercase tracking-widest">
                            {submodules.length} MÓDULOS ACTIVOS
                        </span>
                    </div>
                </header>

                {/* Submodules Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-32">
                    {submodules.map((sm, idx) => (
                        <motion.div
                            key={sm.id}
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: idx * 0.1 }}
                        >
                            <SubmoduleCard 
                                {...sm}
                                color={color}
                            />
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    );
}
