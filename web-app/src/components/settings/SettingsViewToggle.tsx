"use client";

import React from "react";
import { LayoutGrid, List } from "lucide-react";
import { cn } from "@/lib/utils";

interface SettingsViewToggleProps {
    view: "cards" | "list";
    onViewChange: (view: "cards" | "list") => void;
}

export function SettingsViewToggle({ view, onViewChange }: SettingsViewToggleProps) {
    return (
        <div className="flex items-center gap-1 p-1 bg-muted/40 rounded-xl border border-border">
            <button
                onClick={() => onViewChange("cards")}
                className={cn(
                    "p-2 rounded-lg transition-all",
                    view === "cards"
                        ? "bg-background text-accent shadow-sm border border-border"
                        : "text-muted-foreground hover:bg-muted/50"
                )}
            >
                <LayoutGrid className="h-4 w-4" />
            </button>
            <button
                onClick={() => onViewChange("list")}
                className={cn(
                    "p-2 rounded-lg transition-all",
                    view === "list"
                        ? "bg-background text-accent shadow-sm border border-border"
                        : "text-muted-foreground hover:bg-muted/50"
                )}
            >
                <List className="h-4 w-4" />
            </button>
        </div>
    );
}
