"use client";

import React, { useMemo, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Loader2, Lock, CheckCircle2, AlertCircle } from "lucide-react";
import { useUser } from "@/contexts/UserContext";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

type ConfirmConfig = {
    title: string;
    body: string;
};

type BaseButtonProps = React.ComponentProps<typeof Button>;

interface ActionButtonProps extends BaseButtonProps {
    requiredLevel?: number;
    onClickAsync?: () => Promise<void>;
    loadingText?: string;
    successText?: string;
    errorText?: string;
    icon?: React.ElementType;
    confirm?: ConfirmConfig;
    hideIfUnauthorized?: boolean;
    silentSuccess?: boolean;
    /** Show brief success animation after async completes */
    showSuccessFlash?: boolean;
}

function getErrorMessage(error: unknown, fallback: string) {
    if (typeof error === "string") return error;
    if (error && typeof error === "object") {
        const anyErr = error as any;
        return anyErr?.message || anyErr?.error || fallback;
    }
    return fallback;
}

type ButtonState = "idle" | "loading" | "success" | "error";

export function ActionButton({
    requiredLevel = 0,
    onClickAsync,
    loadingText,
    successText,
    errorText,
    icon: Icon,
    confirm,
    className,
    children,
    disabled,
    hideIfUnauthorized,
    silentSuccess,
    showSuccessFlash = true,
    onClick,
    type,
    ...rest
}: ActionButtonProps) {
    const { user } = useUser();
    const [state, setState] = useState<ButtonState>("idle");

    const currentLevel = Number(user?.security_level ?? 0);
    const isAuthorized = currentLevel >= requiredLevel;

    const isDisabled = !!(disabled || state === "loading" || !isAuthorized);

    const tooltipText = useMemo(
        () => `Requiere Nivel ${requiredLevel} (Tu Nivel: ${currentLevel})`,
        [requiredLevel, currentLevel]
    );

    const handleClick = useCallback(async (e: React.MouseEvent<HTMLButtonElement>) => {
        if (isDisabled) return;

        // Si NO hay async, respetamos onClick normal
        if (!onClickAsync) {
            onClick?.(e as any);
            return;
        }

        if (confirm) {
            const ok = window.confirm(`${confirm.title}\n\n${confirm.body}`);
            if (!ok) return;
        }

        setState("loading");
        try {
            await onClickAsync();
            setState("success");
            if (successText && !silentSuccess) toast.success(successText);

            // Brief success flash before returning to idle
            if (showSuccessFlash) {
                setTimeout(() => setState("idle"), 1500);
            } else {
                setState("idle");
            }
        } catch (err) {
            console.error("[ActionButton] Error:", err);
            setState("error");
            toast.error(getErrorMessage(err, errorText || "Ha ocurrido un error. Inténtalo de nuevo."));
            setTimeout(() => setState("idle"), 2000);
        }
    }, [isDisabled, onClickAsync, onClick, confirm, successText, silentSuccess, showSuccessFlash, errorText]);

    if (!isAuthorized && hideIfUnauthorized) return null;

    const renderContent = () => {
        switch (state) {
            case "loading":
                return (
                    <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>{loadingText || children}</span>
                    </>
                );
            case "success":
                return (
                    <>
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                        <span>{successText || children}</span>
                    </>
                );
            case "error":
                return (
                    <>
                        <AlertCircle className="h-4 w-4 text-red-400" />
                        <span>{children}</span>
                    </>
                );
            default:
                return (
                    <>
                        {Icon && <Icon className="h-4 w-4" />}
                        <span>{children}</span>
                        {!isAuthorized && <Lock className="h-3 w-3 ml-1 opacity-50" />}
                    </>
                );
        }
    };

    const content = (
        <Button
            {...rest}
            type={type ?? "button"}
            className={cn(
                "gap-2 relative overflow-hidden transition-all duration-300",
                state === "success" && "ring-2 ring-emerald-500/30",
                state === "error" && "ring-2 ring-red-500/30",
                className
            )}
            disabled={isDisabled}
            aria-disabled={isDisabled}
            aria-busy={state === "loading"}
            onClick={handleClick}
        >
            {renderContent()}
        </Button>
    );

    if (!isAuthorized) {
        return (
            <TooltipProvider>
                <Tooltip delayDuration={200}>
                    <TooltipTrigger asChild>
                        <span className="inline-block cursor-not-allowed" tabIndex={0}>
                            {content}
                        </span>
                    </TooltipTrigger>
                    <TooltipContent className="bg-popover text-popover-foreground text-xs font-medium border-border">
                        <p>{tooltipText}</p>
                    </TooltipContent>
                </Tooltip>
            </TooltipProvider>
        );
    }

    return content;
}
