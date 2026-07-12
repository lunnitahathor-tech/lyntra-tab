"use client";

import React, { useState } from "react";
import { CheckCircle2, Clock, XCircle, RefreshCw, Send, HelpCircle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { BrainExternalDelivery, getDeliveryStatusColor, retryBrainDelivery } from "@/lib/brain/deliveries";

interface BrainDeliveryBadgeProps {
    delivery: BrainExternalDelivery;
    onRetryComplete?: () => void;
}

export function BrainDeliveryBadge({ delivery, onRetryComplete }: BrainDeliveryBadgeProps) {
    const [isRetrying, setIsRetrying] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleRetry = async () => {
        if (isRetrying) return;
        setIsRetrying(true);
        setError(null);
        try {
            await retryBrainDelivery(delivery.id);
            if (onRetryComplete) onRetryComplete();
        } catch (e: any) {
            setError(e.message);
        } finally {
            setIsRetrying(false);
        }
    };

    const StatusIconComponent = getStatusIcon(delivery.delivery_status);
    const colorClass = getDeliveryStatusColor(delivery.delivery_status);

    return (
        <div className="group/delivery relative inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-white/[0.03] border border-slate-200 dark:border-white/5 hover:border-slate-300 dark:border-white/10 transition-colors cursor-default">
            {React.createElement(StatusIconComponent, { className: cn("h-3 w-3", colorClass, isRetrying && "animate-spin") })}
            <span className={cn("text-[10px] font-mono font-bold tracking-tight uppercase", colorClass)}>
                {delivery.delivery_status}
            </span>
            <span className="text-[9px] text-slate-500 dark:text-white/20 font-mono">
                {delivery.delivery_channel}
            </span>

            {delivery.delivery_status === 'FAILED' && (
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        handleRetry();
                    }}
                    disabled={isRetrying}
                    className="ml-1 h-4 w-4 rounded bg-red-400/20 text-red-400 flex items-center justify-center hover:bg-red-400/30 transition-colors"
                    title="Retry Delivery"
                >
                    {isRetrying ? <Loader2 className="h-2 w-2 animate-spin" /> : <RefreshCw className="h-2 w-2" />}
                </button>
            )}

            {/* Tooltip on hover */}
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-white dark:bg-[#101010] border border-slate-300 dark:border-white/10 rounded-lg shadow-2xl opacity-0 group-hover/delivery:opacity-100 pointer-events-none transition-opacity z-30 min-w-[160px]">
                <div className="text-[10px] font-bold text-[#C448FA] uppercase mb-1">Delivery Detail</div>
                <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                        <span className="text-slate-500 dark:text-white/40">Destination:</span>
                        <span className="text-slate-700 dark:text-white/90 font-mono italic">{delivery.destination_label}</span>
                    </div>
                    {delivery.error_message && (
                        <div className="text-[10px] text-red-400 bg-red-400/5 p-1 rounded border border-red-400/10 mt-1">
                            {delivery.error_message}
                        </div>
                    )}
                    {(delivery as any).attempt_count > 0 && (
                        <div className="flex justify-between text-[11px]">
                            <span className="text-slate-500 dark:text-white/40">Attempts:</span>
                            <span className="text-slate-700 dark:text-white/90">{(delivery as any).attempt_count}</span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

function getStatusIcon(status: BrainExternalDelivery['delivery_status']) {
    switch (status) {
        case 'DELIVERED': return CheckCircle2;
        case 'FAILED': return XCircle;
        case 'PENDING': return Clock;
        case 'SENT': return Send;
        case 'CANCELLED': return XCircle;
        default: return HelpCircle;
    }
}
