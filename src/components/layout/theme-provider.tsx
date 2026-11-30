"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type Theme = "light" | "dark" | "system";

const STORAGE_KEY = "theme";

interface ThemeContextValue {
  /** The theme actually applied to the document (never "system"). */
  resolvedTheme: "light" | "dark";
  /** The user's stored preference. */
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

/**
 * The theme applied to the document.
 *
 * The blocking bootstrap script in the root layout has already set
 * `data-theme` on <html> before the first paint, so this reads the DOM
 * directly — the server HTML and the first client render therefore agree.
 */
function readAppliedTheme(): "light" | "dark" {
  if (typeof window === "undefined") return "dark";
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function readStoredTheme(): Theme {
  if (typeof window === "undefined") return "system";
  const stored = window.localStorage.getItem(STORAGE_KEY);
  return stored === "light" || stored === "dark" ? stored : "system";
}

function systemTheme(): "light" | "dark" {
  if (typeof window === "undefined") return "dark";
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // The blocking bootstrap script in the root layout has already applied the
  // correct theme to <html> before first paint, so the initial state here can
  // read it directly — no effect-driven state sync is needed.
  const [theme, setThemeState] = useState<Theme>(() => {
    if (typeof window === "undefined") return "system";
    return readStoredTheme();
  });

  const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark">(() => {
    if (typeof window === "undefined") return "dark";
    return readAppliedTheme();
  });

  // Enable colour transitions only after hydration, so the first paint never
  // animates (which would look like a flash).
  useEffect(() => {
    document.documentElement.classList.add("theme-ready");
    return () => document.documentElement.classList.remove("theme-ready");
  }, []);

  // Follow the OS preference while the user has not chosen an explicit theme.
  useEffect(() => {
    if (theme !== "system") return;

    const media = window.matchMedia("(prefers-color-scheme: light)");
    const onChange = (): void => {
      const next = systemTheme();
      document.documentElement.dataset.theme = next;
      setResolvedTheme(next);
    };

    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [theme]);

  const setTheme = useCallback((next: Theme) => {
    const applied = next === "system" ? systemTheme() : next;

    document.documentElement.dataset.theme = applied;
    window.localStorage.setItem(STORAGE_KEY, next);

    setThemeState(next);
    setResolvedTheme(applied);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  }, [resolvedTheme, setTheme]);

  const value = useMemo(
    () => ({ resolvedTheme, theme, setTheme, toggleTheme }),
    [resolvedTheme, theme, setTheme, toggleTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a <ThemeProvider>");
  }
  return context;
}
