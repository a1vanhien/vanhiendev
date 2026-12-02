"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";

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
 * The theme applied to the document, read straight from the DOM.
 *
 * `useSyncExternalStore` is used on purpose: the `data-theme` attribute is
 * the single source of truth, and it can be changed from outside React —
 * by the bootstrap script in `<head>`, or by the operating system's
 * preference. Reading it through a store keeps React in sync with the DOM
 * without an effect that writes state back.
 */
function subscribeToTheme(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });

  return () => observer.disconnect();
}

function getAppliedThemeSnapshot(): "light" | "dark" {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function getServerAppliedThemeSnapshot(): "light" | "dark" {
  return "dark";
}

/**
 * Read the stored preference.
 *
 * `localStorage` is the primary store; the `theme` cookie is the fallback
 * for private browsing, where `localStorage` may throw.
 */
function readStoredTheme(): Theme {
  if (typeof window === "undefined") return "system";

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "light" || stored === "dark" || stored === "system") return stored;
  } catch {
    // Fall through to the cookie below.
  }

  const match = document.cookie.match(new RegExp(`(^|; )${STORAGE_KEY}=([^;]*)`));
  const fromCookie: string | null = match?.[2] ? decodeURIComponent(match[2]) : null;

  return fromCookie === "light" || fromCookie === "dark" || fromCookie === "system"
    ? fromCookie
    : "system";
}

function systemTheme(): "light" | "dark" {
  if (typeof window === "undefined") return "dark";
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

/**
 * Persist the theme choice.
 *
 * Two places are written on purpose:
 *  - `localStorage` — read by the bootstrap script on the next page load.
 *  - a cookie — so the theme survives a full navigation (the language
 *    switcher performs one) and is available to the server.
 */
function persistTheme(theme: Theme): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Private browsing mode — the cookie below is still written.
  }

  document.cookie = `${STORAGE_KEY}=${theme}; path=/; max-age=31536000; samesite=lax`;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  /**
   * The theme actually applied to the document.
   *
   * Read through `useSyncExternalStore` so the component always reflects
   * the DOM attribute — even when the bootstrap script changed it outside
   * of React's knowledge.
   */
  const resolvedTheme = useSyncExternalStore(
    subscribeToTheme,
    getAppliedThemeSnapshot,
    getServerAppliedThemeSnapshot,
  );

  // The user's stored preference.
  const [theme, setThemeState] = useState<Theme>(() => {
    if (typeof window === "undefined") return "system";
    return readStoredTheme();
  });

  // Enable colour transitions only after hydration, so the first paint never
  // animates (which would look like a flash).
  useEffect(() => {
    document.documentElement.classList.add("theme-ready");
    return () => document.documentElement.classList.remove("theme-ready");
  }, []);

  /**
   * Re-assert the theme after hydration.
   *
   * The bootstrap script runs in `<head>` and may be executed again when the
   * root layout remounts — a language switch, for instance. If it were to
   * apply the *system* default over the theme the visitor had chosen, the
   * interface would visibly flip to dark.
   *
   * This effect writes the stored preference back to the document. React's
   * state is not touched — it already holds the same value, and writing
   * state from an effect would trigger a cascading render.
   */
  useEffect(() => {
    const applied = theme === "system" ? systemTheme() : theme;
    if (document.documentElement.dataset.theme !== applied) {
      document.documentElement.dataset.theme = applied;
    }
  }, [theme]);

  // Follow the OS preference while the user has not chosen an explicit theme.
  useEffect(() => {
    if (theme !== "system") return;

    const media = window.matchMedia("(prefers-color-scheme: light)");
    const onChange = (): void => {
      document.documentElement.dataset.theme = systemTheme();
    };

    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [theme]);

  const setTheme = useCallback((next: Theme) => {
    const applied = next === "system" ? systemTheme() : next;

    document.documentElement.dataset.theme = applied;
    persistTheme(next);

    setThemeState(next);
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
