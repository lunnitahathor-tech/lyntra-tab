"use client";

import * as React from "react";

export type ThemeType = "light" | "dark";

interface ThemeContextValue {
  theme: ThemeType;
  mounted: boolean;
  setTheme: (theme: ThemeType) => void;
  toggleTheme: () => void;
}

const ThemeContext = React.createContext<ThemeContextValue | undefined>(undefined);

const STORAGE_KEY = "lyntra-theme";

function isBrowser() {
  return typeof window !== "undefined" && typeof document !== "undefined";
}

function applyTheme(theme: ThemeType) {
  if (!isBrowser()) return;

  const root = document.documentElement;

  root.setAttribute("data-theme", theme);
  root.classList.toggle("dark", theme === "dark");
  root.style.colorScheme = theme;
}

function getPreferredThemeFromSystem(): ThemeType {
  if (!isBrowser()) return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function getStoredTheme(): ThemeType | null {
  if (!isBrowser()) return null;

  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null;
  }
}

function persistTheme(theme: ThemeType) {
  if (!isBrowser()) return;

  try {
    window.localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // noop
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = React.useState<ThemeType>("light");
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    if (!isBrowser()) return;

    const initialTheme = getStoredTheme() ?? getPreferredThemeFromSystem();

    setThemeState(initialTheme);
    applyTheme(initialTheme);
    setMounted(true);

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

    const handleSystemThemeChange = (event: MediaQueryListEvent) => {
      const storedTheme = getStoredTheme();

      // Si el usuario ya eligió manualmente un tema, no lo pisamos.
      if (storedTheme) return;

      const nextTheme: ThemeType = event.matches ? "dark" : "light";
      setThemeState(nextTheme);
      applyTheme(nextTheme);
    };

    const handleStorageChange = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;

      const nextTheme = getStoredTheme() ?? getPreferredThemeFromSystem();
      setThemeState(nextTheme);
      applyTheme(nextTheme);
    };

    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", handleSystemThemeChange);
    } else {
      mediaQuery.addListener(handleSystemThemeChange);
    }

    window.addEventListener("storage", handleStorageChange);

    return () => {
      if (typeof mediaQuery.removeEventListener === "function") {
        mediaQuery.removeEventListener("change", handleSystemThemeChange);
      } else {
        mediaQuery.removeListener(handleSystemThemeChange);
      }

      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  const setTheme = React.useCallback((nextTheme: ThemeType) => {
    persistTheme(nextTheme);
    setThemeState(nextTheme);
    applyTheme(nextTheme);
  }, []);

  const toggleTheme = React.useCallback(() => {
    setThemeState((currentTheme) => {
      const nextTheme: ThemeType = currentTheme === "dark" ? "light" : "dark";
      persistTheme(nextTheme);
      applyTheme(nextTheme);
      return nextTheme;
    });
  }, []);

  const value = React.useMemo<ThemeContextValue>(
    () => ({
      theme,
      mounted,
      setTheme,
      toggleTheme,
    }),
    [theme, mounted, setTheme, toggleTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useThemeContext() {
  const context = React.useContext(ThemeContext);

  if (!context) {
    throw new Error("useThemeContext must be used within ThemeProvider");
  }

  return context;
}
