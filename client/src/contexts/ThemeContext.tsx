import React, { createContext, useContext, useEffect, useState } from "react";

export type Theme = "light" | "dark" | "optimal";

interface ThemeContextType {
  theme: Theme;
  setTheme?: (theme: Theme) => void;
  toggleTheme?: () => void;
  switchable: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: React.ReactNode;
  defaultTheme?: Theme;
  switchable?: boolean;
}

export function ThemeProvider({
  children,
  defaultTheme = "light",
  switchable = false,
}: ThemeProviderProps) {
  const [theme, setTheme] = useState<Theme>(() => {
    if (switchable) {
      const stored = localStorage.getItem("pacin_theme") || localStorage.getItem("theme");
      return stored === "dark" || stored === "optimal" || stored === "light" ? stored : defaultTheme;
    }
    return defaultTheme;
  });

  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;
    root.classList.toggle("dark", theme === "dark");
    root.classList.toggle("optimal", theme === "optimal");
    root.dataset.theme = theme;
    // Keep the supplied standalone theme contract compatible with the React shell.
    body.classList.toggle("theme-dark", theme === "dark");
    body.classList.toggle("theme-white", theme === "light");
    body.classList.toggle("theme-optimal", theme === "optimal");
    body.dataset.theme = theme;

    if (switchable) {
      localStorage.setItem("pacin_theme", theme);
      localStorage.setItem("theme", theme);
    }
  }, [theme, switchable]);

  const setThemeMode = switchable ? (nextTheme: Theme) => setTheme(nextTheme) : undefined;
  const toggleTheme = switchable
    ? () => {
        setTheme(prev => (prev === "light" ? "dark" : prev === "dark" ? "optimal" : "light"));
      }
    : undefined;

  return (
    <ThemeContext.Provider value={{ theme, setTheme: setThemeMode, toggleTheme, switchable }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return context;
}
