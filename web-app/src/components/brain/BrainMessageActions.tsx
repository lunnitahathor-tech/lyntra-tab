"use client";

import React from "react";
import { Copy, Reply, Trash2, MoreVertical, Check, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

interface BrainMessageActionsProps {
    onCopy?: () => void;
    onReply?: () => void;
    onRetry?: () => void;
    showRetry?: boolean;
    className?: string;
    isMobile?: boolean;
}

export function BrainMessageActions({ onCopy, onReply, onRetry, showRetry, className, isMobile }: BrainMessageActionsProps) {
    const [copied, setCopied] = React.useState(false);

    const handleCopy = () => {
        if (onCopy) onCopy();
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className={cn(
            "flex items-center gap-0.5 p-1 rounded-lg bg-white dark:bg-[#101010]/95 backdrop-blur-md border border-slate-300 dark:border-white/10 shadow-2xl transition-all duration-200",
            !isMobile && "opacity-0 group-hover:opacity-100",
            isMobile ? "relative mt-2" : "absolute right-0 top-0 -translate-y-1/2",
            className
        )}>
            <ActionButton
                icon={copied ? Check : Copy}
                onClick={handleCopy}
                title="Copy text"
                active={copied}
            />
            <ActionButton
                icon={Reply}
                onClick={onReply}
                title="Reply"
            />
            {showRetry && (
                <ActionButton
                    icon={RefreshCw}
                    onClick={onRetry}
                    title="Retry failing items"
                />
            )}
            <div className="w-[1px] h-4 bg-slate-200 dark:bg-white/10 mx-1" />
            <ActionButton
                icon={MoreVertical}
                onClick={() => { }}
                title="More"
            />
        </div>
    );
}

function ActionButton({ icon: Icon, onClick, title, active }: any) {
    return (
        <button
            onClick={onClick}
            className={cn(
                "h-7 w-7 flex items-center justify-center rounded-md transition-colors",
                active ? "text-green-400 bg-green-400/10" : "text-white/40 hover:text-white/90 hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5"
            )}
            title={title}
        >
            <Icon className="h-3.5 w-3.5" />
        </button>
    );
}
