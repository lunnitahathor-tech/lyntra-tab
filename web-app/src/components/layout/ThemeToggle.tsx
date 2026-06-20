"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
    const { theme, setTheme, resolvedTheme } = useTheme();
    const current = theme === "system" ? resolvedTheme : theme;

    return (
        <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Cambiar tema"
            onClick={() => setTheme(current === "dark" ? "light" : "dark")}
            className="rounded-xl border border-border bg-background/40 backdrop-blur-xl hover:bg-accent dark:bg-background/40 dark:hover:bg-accent"
        >
            <Sun className="h-4 w-4 dark:hidden" />
            <Moon className="hidden h-4 w-4 dark:block" />
        </Button>
    );
}
