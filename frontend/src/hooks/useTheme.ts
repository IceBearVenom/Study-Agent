import { useEffect, useState } from "react";
import {
  applyTheme,
  getSavedTheme,
  type ThemeId,
  type ThemeMode,
} from "../utils/themes";

export const useTheme = () => {
  const [theme, setThemeState] = useState<ThemeId>(() => getSavedTheme().theme);
  const [mode, setModeState] = useState<ThemeMode>(() => getSavedTheme().mode);

  useEffect(() => {
    applyTheme(theme, mode);
  }, [theme, mode]);

  const setTheme = (nextTheme: ThemeId) => setThemeState(nextTheme);
  const setMode = (nextMode: ThemeMode) => setModeState(nextMode);
  const toggleMode = () =>
    setModeState((prev) => (prev === "light" ? "dark" : "light"));

  return { theme, mode, setTheme, setMode, toggleMode };
};
