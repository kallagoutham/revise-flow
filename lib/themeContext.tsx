"use client";

import { createContext, useContext, useEffect, useState } from "react";

type Theme = "day" | "night";

const ThemeContext = createContext<{
  theme: Theme;
  toggle: () => void;
}>({ theme: "day", toggle: () => {} });

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>("day");

  useEffect(() => {
    const saved = localStorage.getItem("rf_theme") as Theme | null;
    if (saved) setTheme(saved);
    else {
      // Default to night if user's system time is evening
      const hour = new Date().getHours();
      if (hour >= 19 || hour < 6) setTheme("night");
    }
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("rf_theme", theme);
  }, [theme]);

  const toggle = () => setTheme((t) => (t === "day" ? "night" : "day"));

  return (
    <ThemeContext.Provider value={{ theme, toggle }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
