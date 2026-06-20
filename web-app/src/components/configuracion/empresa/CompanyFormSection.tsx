'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { LucideIcon, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CompanyFormSectionProps {
    title: string;
    description?: string;
    icon?: LucideIcon;
    children: React.ReactNode;
    connection?: string;
    critical?: boolean;
}

export function CompanyFormSection({
    title,
    description,
    icon: Icon,
    children,
    connection,
    critical = false
}: CompanyFormSectionProps) {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="p-10 rounded-[4rem] bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 space-y-8 group hover:bg-white/[0.04] hover:border-slate-300 dark:border-white/10 transition-all shadow-2xl relative overflow-hidden"
        >
            {/* Critical Indicator */}
            {critical && (
                <div className="absolute top-0 right-0 h-24 w-24 overflow-hidden pointer-events-none">
                    <div className="absolute top-4 right-[-32px] w-[120px] bg-[#C448FA]/20 border border-[#C448FA]/30 rotate-45 flex items-center justify-center py-1">
                        <span className="text-[8px] font-black text-[#C448FA] uppercase tracking-widest italic animate-pulse">Critical</span>
                    </div>
                </div>
            )}

            {/* Header */}
            <div className="space-y-4">
                <div className="flex items-center gap-4">
                    {Icon && (
                        <div className="h-12 w-12 rounded-2xl bg-[#C448FA]/10 flex items-center justify-center border border-[#C448FA]/20 group-hover:scale-110 group-hover:rotate-6 transition-all shadow-xl shadow-sm dark:shadow-[#C448FA]/10">
                            <Icon className="h-6 w-6 text-[#C448FA]" />
                        </div>
                    )}
                    <div className="space-y-1">
                        <h3 className="text-xl font-black text-slate-800 dark:text-white uppercase italic tracking-tighter leading-tight">{title}</h3>
                        {description && (
                            <p className="text-[10px] font-black text-slate-500 dark:text-white/30 uppercase tracking-[0.2em] leading-relaxed max-w-xl">
                                {description}
                            </p>
                        )}
                    </div>
                </div>

                {connection && (
                    <div className="flex items-center gap-3 px-4 py-2 bg-slate-100 dark:bg-white/5 rounded-2xl border border-slate-200 dark:border-white/5 text-[9px] font-black uppercase text-slate-500 dark:text-white/30 tracking-widest italic opacity-40 group-hover:opacity-100 transition-opacity">
                        <Info className="h-3 w-3 text-[#C448FA]" />
                        Afecta a: <span className="text-slate-800 dark:text-white ml-1">{connection}</span>
                    </div>
                )}
            </div>

            {/* Content */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10 pt-4">
                {children}
            </div>
        </motion.div>
    );
}
