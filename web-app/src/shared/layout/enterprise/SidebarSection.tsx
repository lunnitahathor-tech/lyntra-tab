"use client";

import React from "react";

interface SidebarSectionProps {
    label: string;
    isCollapsed: boolean;
    children: React.ReactNode;
}

export function SidebarSection({ label, isCollapsed, children }: SidebarSectionProps) {
    return (
        <div className="space-y-1 py-4">
            {!isCollapsed && (
                <div className="px-4 pb-2">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/40">
                        {label}
                    </span>
                </div>
            )}
            <div className="space-y-1">
                {children}
            </div>
        </div>
    );
}
