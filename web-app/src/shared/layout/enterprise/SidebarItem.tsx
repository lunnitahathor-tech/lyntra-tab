"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { ChevronDown } from "lucide-react";

interface SidebarItemProps {
    id: string;
    label: string;
    href: string;
    icon: React.ElementType;
    isCollapsed: boolean;
    hasDropdown?: boolean;
    isExpanded?: boolean;
    onToggle?: () => void;
    level?: number;
    iconColor?: string;
    exact?: boolean;
}

export function SidebarItem({
    label,
    href,
    icon: Icon,
    isCollapsed,
    hasDropdown,
    isExpanded,
    onToggle,
    level = 0,
    iconColor,
    exact = false
}: SidebarItemProps) {
    const pathname = usePathname();
    const isActive = exact 
        ? pathname === href 
        : (pathname === href || 
          (href !== "/" && pathname.startsWith(href + "/")) ||
          (href.includes('workspace/') && pathname.startsWith('/' + href.split('workspace/')[1])));

        const inner = (
        <>
            <div 
                className={cn(
                    "flex items-center justify-center shrink-0 transition-all duration-500",
                    isCollapsed ? "w-6 h-6" : "w-4 h-4 mr-3",
                    isActive ? "scale-110" : "scale-100 group-hover:scale-110",
                )}
                style={!isActive && iconColor ? {
                    color: iconColor,
                    filter: `drop-shadow(0 0 10px ${iconColor}) saturate(1.8)`
                } : undefined}
            >
                <Icon size={isCollapsed ? 20 : 14} strokeWidth={isActive ? 3 : 2} />
            </div>

            {!isCollapsed && (
                <span className={cn(
                    "text-xs whitespace-nowrap overflow-hidden transition-all tracking-normal block flex-1 min-w-0 text-left",
                    isActive ? "font-bold text-sidebar-primary-foreground" : "font-medium text-sidebar-foreground group-hover:opacity-100"
                )}>
                    {label}
                </span>
            )}

            {!isCollapsed && hasDropdown && (
                <div 
                    onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        if (onToggle) onToggle();
                    }}
                    className="ml-auto pl-2 p-1 hover:bg-sidebar-accent rounded-md transition-colors"
                >
                    <ChevronDown className={cn(
                        "h-3 w-3 transition-transform duration-500",
                        isExpanded ? "rotate-180" : "rotate-0",
                        isActive ? "text-sidebar-primary-foreground" : "text-sidebar-foreground"
                    )} />
                </div>
            )}

            {isActive && !isCollapsed && (
                <div
                    className="absolute left-1 top-1/2 -translate-y-1/2 w-1.5 h-6 rounded-full"
                    style={{
                        backgroundColor: 'var(--sidebar-primary)',
                        boxShadow: `0 0 15px var(--sidebar-primary)`
                    }}
                />
            )}
        </>
    );

    const classes = cn(
        "flex items-center w-full group relative cursor-pointer transition-all duration-300 rounded-xl",
        isCollapsed ? "justify-center p-3" : "px-4 py-3",
        isActive
            ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-xl"
            : "hover:bg-sidebar-accent text-sidebar-foreground",
        level > 0 && !isCollapsed && "ml-4 py-2.5"
    );

    if (href === "#") {
        return (
            <div className="w-full">
                <button
                    type="button"
                    onClick={(e) => {
                        e.preventDefault();
                        if (onToggle) onToggle();
                    }}
                    className={classes}
                >
                    {inner}
                </button>
            </div>
        );
    }

    return (
        <div className="w-full">
            <Link href={href} className={classes}>
                {inner}
            </Link>
        </div>
    );
}
