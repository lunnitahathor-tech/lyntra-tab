"use client";

import React from "react";
import { LoadingSkeleton } from "./LoadingSkeleton";
import { EmptyState } from "./EmptyState";
import { ErrorState } from "./ErrorState";
import { ChevronRight } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface EnterprisePageTemplateProps {
    title: string;
    description: string;
    breadcrumb?: (string | { label: string; href: string })[];
    children: React.ReactNode;
    status?: 'loading' | 'empty' | 'error' | 'ok';
    errorMessage?: string;
    onRetry?: () => void;
    actions?: React.ReactNode;
    headerActions?: React.ReactNode;
    fullWidth?: boolean;
    noPadding?: boolean;
    headerMetrics?: React.ReactNode;
}

export function EnterprisePageTemplate({
    title,
    description,
    breadcrumb = [],
    children,
    status = 'ok',
    errorMessage,
    onRetry,
    actions,
    headerActions,
    fullWidth = false,
    noPadding = false,
    headerMetrics,
}: EnterprisePageTemplateProps) {
    // Breadcrumb type support
    type BreadcrumbItem = string | { label: string; href: string };

    const renderBreadcrumbItem = (item: BreadcrumbItem, i: number) => {
        if (typeof item === 'string') {
            return <span key={i}>{item}</span>;
        }
        return (
            <a 
                key={i}
                href={item.href} 
                className="hover:text-white transition-colors cursor-pointer"
            >
                {item.label}
            </a>
        );
    };

    // Split title
    const titleWords = title.split(" ");
    const titleMain = titleWords.slice(0, -1).join(" ");
    const titleAccent = titleWords[titleWords.length - 1];

    return (
        <div className={cn(
            "space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-24",
            fullWidth ? "p-0" : "p-6"
        )}>
            {/* Header / Breadcrumb Card (HERO STYLE) */}
            <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="relative overflow-hidden rounded-[2.5rem] border border-primary/10 shadow-xl shadow-primary/5 transition-all duration-500"
                style={{
                    background: "linear-gradient(135deg, var(--bg-surface) 0%, var(--bg-accent-soft) 100%)",
                    backdropFilter: "blur(12px)",
                    padding: "32px 40px",
                    display: "flex",
                    flexDirection: "column",
                    gap: 20,
                }}
            >
                {/* BG decoration */}
                <div 
                    className="absolute -top-16 -right-16 w-64 h-64 rounded-full blur-[80px] pointer-events-none opacity-30" 
                    style={{ background: "var(--accent-primary)" }} 
                />

                {breadcrumb.length > 0 && (
                    <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.15em] text-mut relative z-10" style={{ fontFamily: "var(--font-mono)" }}>
                        {breadcrumb.map((item: any, i) => (
                            <React.Fragment key={i}>
                                <span className="hover:text-prim transition-colors">
                                    {renderBreadcrumbItem(item, i)}
                                </span>
                                {i < breadcrumb.length - 1 && <ChevronRight className="h-3 w-3 opacity-30 mx-1" />}
                            </React.Fragment>
                        ))}
                    </div>
                )}

                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 relative z-10">
                    <div className="flex flex-col gap-2">
                        <h1 className="font-black text-2xl md:text-3xl tracking-tight uppercase leading-none m-0 text-prim italic">
                            {titleMain} <span className="text-primary not-italic">{titleAccent}</span>
                        </h1>
                        <p className="font-mono text-[10px] text-sec uppercase tracking-[0.1em] m-0 opacity-80">
                            {description}
                        </p>
                    </div>

                    {(actions || headerActions) && (
                        <div className="flex items-center gap-3 relative z-10">
                            {headerActions}
                            {actions}
                        </div>
                    )}
                </div>

                {/* Hero Metrics (Analisis style) */}
                {headerMetrics && (
                    <div className="relative z-10 grid grid-cols-3 gap-8 border-t border-border-strong/20 pt-6 mt-2">
                        {headerMetrics}
                    </div>
                )}
            </motion.div>

            {/* Main Content Area (Simplified) */}
            <div className={cn(
                "relative z-10 transition-all duration-500",
                noPadding ? "p-0" : "px-0"
            )}>
                {status === 'loading' && <div className="flex items-center justify-center min-h-[400px]"><LoadingSkeleton /></div>}
                {status === 'empty' && <EmptyState title={`${title} Vacío`} />}
                {status === 'error' && <ErrorState message={errorMessage} onRetry={onRetry} />}
                {status === 'ok' && (
                    <div className="animate-in fade-in duration-700">
                        {children}
                    </div>
                )}
            </div>
        </div>
    );
}
