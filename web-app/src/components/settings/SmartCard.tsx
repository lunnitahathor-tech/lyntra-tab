"use client";

import React from "react";
import { LucideIcon, ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface SmartCardProps {
    title: string;
    description: string;
    icon: LucideIcon;
    onClick?: () => void;
    href?: string;
    badge?: string;
    variant?: "default" | "warning" | "error" | "accent";
}

export function SmartCard({ title, description, icon: Icon, onClick, badge, variant = "default" }: SmartCardProps) {
    const variants = {
        default: "hover:border-primary/20 hover:bg-primary/5",
        warning: "hover:border-amber-500/20 hover:bg-amber-500/5",
        error: "hover:border-rose-500/20 hover:bg-rose-500/5",
        accent: "hover:border-accent/20 hover:bg-accent/5",
    };

    return (
        <button
            onClick={onClick}
            className={cn(
                "w-full text-left group transition-all duration-300 active:scale-[0.98]",
            )}
        >
            <Card className={cn(
                "rounded-[2rem] border-border bg-card/40 backdrop-blur-sm overflow-hidden transition-all shadow-sm",
                variants[variant]
            )}>
                <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-5">
                            <div className={cn(
                                "h-14 w-14 rounded-2xl bg-muted/50 flex items-center justify-center transition-colors shadow-inner",
                                "group-hover:bg-background group-hover:shadow-md"
                            )}>
                                <Icon className={cn(
                                    "h-6 w-6 transition-colors",
                                    variant === "accent" ? "text-accent" : "text-muted-foreground group-hover:text-foreground"
                                )} />
                            </div>
                            <div className="space-y-1">
                                <div className="flex items-center gap-3">
                                    <h4 className="text-xs font-black uppercase tracking-widest text-foreground">{title}</h4>
                                    {badge && (
                                        <span className="px-2 py-0.5 rounded-full bg-accent/10 border border-accent/20 text-accent text-[8px] font-black uppercase tracking-tighter">
                                            {badge}
                                        </span>
                                    )}
                                </div>
                                <p className="text-[10px] font-bold text-muted-foreground uppercase opacity-60 tracking-tight">{description}</p>
                            </div>
                        </div>
                        <ChevronRight className="h-4 w-4 text-muted-foreground/30 group-hover:text-accent group-hover:translate-x-1 transition-all" />
                    </div>
                </CardContent>
            </Card>
        </button>
    );
}
