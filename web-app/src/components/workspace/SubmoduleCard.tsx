"use client";

import React from "react";
import { motion } from "framer-motion";
import { LucideIcon, ArrowRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface SubmoduleCardProps {
    title: string;
    description: string;
    href: string;
    icon: LucideIcon;
    color: string;
    metric?: string;
}

export function SubmoduleCard({
    title,
    description,
    href,
    icon: Icon,
    color,
    metric
}: SubmoduleCardProps) {
    return (
        <Link href={href}>
            <motion.div
                whileHover={{ y: -5, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="group relative p-6 rounded-[2rem] bg-white dark:bg-slate-900/40 border border-white/[0.06] hover:border-white/20 transition-all duration-300 overflow-hidden shadow-2xl backdrop-blur-sm h-full flex flex-col"
            >
                {/* Accent Background Glow */}
                <div 
                    className="absolute -top-10 -right-10 w-32 h-32 blur-[60px] rounded-full opacity-0 group-hover:opacity-20 transition-opacity duration-500 pointer-events-none"
                    style={{ backgroundColor: color }}
                />

                <div className="flex items-start justify-between mb-6">
                    <div 
                        className="p-4 rounded-2xl border transition-all duration-500 shadow-lg"
                        style={{ 
                            backgroundColor: `${color}10`,
                            borderColor: `${color}30`,
                            color: color,
                            boxShadow: `0 0 20px ${color}15`
                        }}
                    >
                        <Icon size={28} strokeWidth={2.5} />
                    </div>
                    {metric && (
                        <div className="px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.06]">
                            <span className="text-[9px] font-black text-slate-500 dark:text-white/40 uppercase tracking-widest leading-none">
                                {metric}
                            </span>
                        </div>
                    )}
                </div>

                <div className="flex-1">
                    <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase italic tracking-tight mb-2 group-hover:text-primary transition-colors">
                        {title}
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-white/40 font-medium leading-relaxed group-hover:text-slate-700 dark:text-white/60 transition-colors uppercase">
                        {description}
                    </p>
                </div>

                <div className="mt-8 flex items-center justify-between">
                    <div className="h-0.5 w-8 bg-slate-200 dark:bg-white/10 rounded-full group-hover:w-full transition-all duration-500" style={{ backgroundColor: `${color}40` }} />
                    <ArrowRight size={16} className="text-slate-500 dark:text-white/20 group-hover:text-white group-hover:translate-x-1 transition-all" />
                </div>
            </motion.div>
        </Link>
    );
}
