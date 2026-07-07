import { useCallback, useEffect, useState } from "react";
import { THEME_KEY } from "../config";

// The `dark` class on <html> is set before first paint by an inline script in index.html.
// This hook keeps a React mirror of that, toggles it, and follows the OS when the user
// hasn't made an explicit choice.
export function useTheme() {
  const [dark, setDark] = useState(() =>
    document.documentElement.classList.contains("dark")
  );

  const toggle = useCallback(() => {
    const nowDark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem(THEME_KEY, nowDark ? "dark" : "light");
    } catch (e) {}
    setDark(nowDark);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e) => {
      if (!localStorage.getItem(THEME_KEY)) {
        document.documentElement.classList.toggle("dark", e.matches);
        setDark(e.matches);
      }
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return [dark, toggle];
}
