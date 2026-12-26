"use client";

import { createContext, useContext, useEffect, useState } from "react";

const STORAGE_KEY = "pixelmart-theme";

const ThemeContext = createContext({
  theme: "light",
  setTheme: () => {},
  toggleTheme: () => {},
});

function applyThemeClass(theme) {
  const root = document.documentElement;
  if (theme === "dark") {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState("light");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      const prefersDark =
        window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: dark)").matches;
      const initial =
        saved === "dark" || saved === "light"
          ? saved
          : prefersDark
            ? "dark"
            : "light";
      setThemeState(initial);
      applyThemeClass(initial);
    } catch {
      setThemeState("light");
      applyThemeClass("light");
    }
  }, []);

  function setTheme(nextTheme) {
    const normalized = nextTheme === "dark" ? "dark" : "light";
    setThemeState(normalized);
    applyThemeClass(normalized);
    try {
      window.localStorage.setItem(STORAGE_KEY, normalized);
    } catch {}
  }

  function toggleTheme() {
    setTheme(theme === "dark" ? "light" : "dark");
  }

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}